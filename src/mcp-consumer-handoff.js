import Ajv from 'ajv';
import addFormats from 'ajv-formats';
import path from 'node:path';
import { lstat } from 'node:fs/promises';
import { anonymousLimits, boundedSnapshot, metadataDigest, normalizeAnonymousEndpoint, savedJson } from './anonymous-metadata.js';
import { assertProjectPath, withCliWorkspace } from './config.js';
import { getLibraryInfo } from './machine-contract.js';
import { writeNewJsonBundle } from './mcp-bundle-write.js';
import { readControl } from './mcp-control.js';
import { mcpCaptureFreshness } from './mcp-discovery.js';
import { validateMcpServerDescriptor } from './mcp-server.js';
import { validateToolDescription } from './mcp-tools.js';
import { secretIssues } from './validation.js';

const object = (properties, required = Object.keys(properties)) =>
  ({ type: 'object', additionalProperties: false, properties, required });
const text = maxLength => ({ type: 'string', minLength: 1, maxLength });
const hash = { type: 'string', pattern: '^sha256:[a-f0-9]{64}$' };
const timestamp = { type: 'string', format: 'date-time' };
const uuid = { type: 'string', format: 'uuid', not: { const: '00000000-0000-0000-0000-000000000000' } };
const limitations = ['consumer-acceptance-unverified', 'auth-compatibility-unverified',
  'provenance-not-attested', 'metadata-untrusted'];

export const consumerHandoffInputSchema = object({
  schemaVersion: { const: 1 },
  source: object({ descriptorFile: text(2048), captureFile: text(2048) }),
  review: object({ metadataApprovedForExport: { const: true } }),
});
export const consumerHandoffSchema = object({
  schemaVersion: { const: 1 },
  kind: { const: 'mcp-consumer-handoff' },
  producer: object({ name: { const: 'copilot-mcp-toolkit' }, version: text(40), buildDigest: hash }),
  endpoint: object({ url: text(2048), transport: { const: 'streamable-http' },
    protocolVersion: { enum: ['2024-11-05', '2025-03-26', '2025-06-18'] } }),
  authentication: { oneOf: [object({ type: { const: 'anonymous' } }), object({
    type: { const: 'entra' }, tenantId: uuid, resourceClientId: uuid,
    resourceIdentifier: { type: 'string', maxLength: 2048, pattern: '^(api|https)://[^\\s<>"\'{}?#]+$' },
    scope: { type: 'string', pattern: '^[a-zA-Z][a-zA-Z0-9_.-]{0,119}$' },
    allowedClientIds: { type: 'array', minItems: 1, maxItems: 20, uniqueItems: true, items: uuid },
  })] },
  observation: object({
    capturedAt: timestamp, expiresAt: timestamp, captureDigest: hash, sourceDescriptorDigest: hash,
    toolsDigest: hash, provenance: { const: 'producer-asserted-observation-not-attestation' },
  }),
  tools: { type: 'array', minItems: 1, maxItems: anonymousLimits.tools, items: object({
    name: { type: 'string', pattern: '^[A-Za-z0-9_.-]{1,128}$' },
    title: text(1024), description: text(16384),
    inputSchema: { type: 'object' }, outputSchema: { type: 'object' },
    annotations: object({ title: text(1024), readOnlyHint: { type: 'boolean' },
      destructiveHint: { type: 'boolean' }, idempotentHint: { type: 'boolean' },
      openWorldHint: { type: 'boolean' } }, []),
  }, ['name', 'inputSchema']) },
  readiness: object({
    status: { const: 'consumer-unverified' }, executionReadiness: { const: false },
    proofReplayAuthorized: { const: false },
    limitations: { type: 'array', minItems: limitations.length, maxItems: limitations.length,
      uniqueItems: true, items: { enum: limitations } },
  }),
  integrity: object({ algorithm: { const: 'sha256' }, canonicalization: { const: 'bounded-snapshot-json-v1' },
    contentDigest: hash }),
});
const ajv = new Ajv(); addFormats(ajv);
const validInput = ajv.compile(consumerHandoffInputSchema);
const valid = ajv.compile(consumerHandoffSchema);
const digest = value => metadataDigest(boundedSnapshot(value));
function requireHandoff(ok, code, message) {
  if (!ok) throw Object.assign(new Error(message), { code: `MCP_CONSUMER_HANDOFF_${code}` });
}
export function validateConsumerHandoff(value, { now = Date.now() } = {}) {
  const handoff = boundedSnapshot(value, anonymousLimits.captureBytes);
  requireHandoff(valid(handoff), 'SCHEMA', 'Use the closed version-1 handoff contract; no credentials, sessions, approvals or execution authority.');
  requireHandoff(!secretIssues(savedJson(handoff)), 'SENSITIVE', 'Handoff metadata contains a prohibited secret pattern; review privately without exporting it.');
  requireHandoff(normalizeAnonymousEndpoint(handoff.endpoint.url) === handoff.endpoint.url,
    'ENDPOINT', 'Use a canonical public HTTPS endpoint without credentials, query or fragment.');
  const auth = handoff.authentication;
  if (auth.type === 'entra') {
    let resource;
    try { resource = new URL(auth.resourceIdentifier); }
    catch { requireHandoff(false, 'AUTH', 'Use a valid nonsecret resource identifier.'); }
    requireHandoff(resource.hostname && !resource.username && !resource.password && !resource.port
      && !/[\u0000-\u0020\u007f-\u009f]/.test(auth.resourceIdentifier)
      && !auth.resourceIdentifier.endsWith('/') && !auth.resourceIdentifier.includes('\\')
      && new Set(auth.allowedClientIds.map(id => id.toLowerCase())).size === auth.allowedClientIds.length,
    'AUTH', 'Use a nonsecret resource identifier and distinct explicitly allowed clients; consumer registration is unverified.');
  }
  validateToolDescription({ tools: handoff.tools });
  requireHandoff(metadataDigest(boundedSnapshot({ tools: handoff.tools })) === handoff.observation.toolsDigest,
    'TOOLS', 'Observed tool metadata differs from its digest; never silently drop schema or annotations.');
  const { integrity, ...body } = handoff;
  requireHandoff(metadataDigest(boundedSnapshot(body)) === integrity.contentDigest,
    'INTEGRITY', 'Handoff content differs from its digest. Integrity is not authenticity or execution authority.');
  const captured = Date.parse(handoff.observation.capturedAt), expires = Date.parse(handoff.observation.expiresAt);
  requireHandoff(Number.isFinite(now) && new Date(captured).toISOString() === handoff.observation.capturedAt
    && new Date(expires).toISOString() === handoff.observation.expiresAt
    && captured <= now && expires - captured === 86400000,
  'FRESHNESS', 'Observation must have a canonical nonfuture timestamp and the existing 24-hour metadata lifetime.');
  return { handoff, metadataFreshness: now <= expires ? 'valid' : 'stale',
    provenance: 'unverified-reference', executionReadiness: false, proofReplayAuthorized: false };
}

async function prepare(options) {
  const configFile = await assertProjectPath(path.resolve(options.config));
  const input = await readControl(configFile);
  requireHandoff(validInput(input) && !secretIssues(savedJson(input)), 'INPUT',
    'Use mcp-consumer-handoff-schema with private descriptor/capture paths and explicit metadata export review.');
  const outputPath = await assertProjectPath(path.resolve(options.output));
  requireHandoff(path.extname(outputPath).toLowerCase() === '.json' && (await lstat(path.dirname(outputPath))).isDirectory(),
    'OUTPUT', 'Select a new .json file in an existing private directory.');
  try { await lstat(outputPath); requireHandoff(false, 'OUTPUT_EXISTS', 'Choose a new handoff file; no overwrite is supported.'); }
  catch (error) { if (error.code !== 'ENOENT') throw error; }

  const descriptor = validateMcpServerDescriptor(await readControl(path.resolve(path.dirname(configFile), input.source.descriptorFile)));
  const auth = descriptor.inbound;
  requireHandoff(['anonymous', 'entra'].includes(auth.type), 'AUTH', 'Version 1 supports only anonymous or Entra endpoints.');
  const capture = await readControl(path.resolve(path.dirname(configFile), input.source.captureFile), anonymousLimits.captureBytes);
  const { capturedAt, expiresAt } = mcpCaptureFreshness(capture);
  requireHandoff(digest(capture.source) === digest(descriptor), 'CAPTURE_MISMATCH',
    'The observed tools capture must match the exact endpoint descriptor, not only its URL.');
  const producer = await getLibraryInfo();
  const body = {
    schemaVersion: 1, kind: 'mcp-consumer-handoff',
    producer: { name: producer.name, version: producer.version, buildDigest: producer.contentDigest },
    endpoint: { url: descriptor.endpoint, transport: descriptor.transport, protocolVersion: capture.protocolVersion },
    authentication: auth.type === 'anonymous' ? { type: 'anonymous' } : {
      type: 'entra', tenantId: auth.tenantId, resourceClientId: auth.clientId, resourceIdentifier: auth.applicationIdUri,
      scope: auth.scope, allowedClientIds: auth.allowedClientIds,
    },
    observation: { capturedAt, expiresAt, captureDigest: capture.receiptDigest, sourceDescriptorDigest: descriptor.descriptorDigest,
      toolsDigest: capture.toolsDigest, provenance: 'producer-asserted-observation-not-attestation' },
    tools: capture.tools.tools,
    readiness: { status: 'consumer-unverified', executionReadiness: false, proofReplayAuthorized: false, limitations },
  };
  const integrity = { algorithm: 'sha256', canonicalization: 'bounded-snapshot-json-v1', contentDigest: digest(body) };
  const { handoff, metadataFreshness } = validateConsumerHandoff({ ...body, integrity });
  const binding = { configFile, input, outputPath, contentDigest: integrity.contentDigest, metadataFreshness };
  return { action: 'mcp-consumer-handoff-bundle', status: 'planned-local-only', outputPath, metadataFreshness,
    bundle: handoff, approvalToken: `mcp-consumer-handoff/${digest(binding)}` };
}

function scoped(options, action) {
  requireHandoff(typeof options.workspaceRoot === 'string' && typeof options.config === 'string' && typeof options.output === 'string',
    'INPUT', 'Select an explicit private --workspace-root, --config and new --output JSON file.');
  return withCliWorkspace(options.workspaceRoot, action);
}
export const planConsumerHandoff = options => scoped(options, () => prepare(options));
export const writeConsumerHandoff = options => scoped(options, () => writeNewJsonBundle(options, prepare, requireHandoff));
