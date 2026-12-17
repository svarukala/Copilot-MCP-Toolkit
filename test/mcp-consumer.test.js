import test from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { mkdir, mkdtemp, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import { spawnSync } from 'node:child_process';
import { TOOLKIT_ROOT, withCliWorkspace } from '../src/config.js';
import { prepareMcpServer } from '../src/mcp-server.js';
import { planMcpDiscovery } from '../src/mcp-discovery.js';
import { boundedSnapshot, metadataDigest, savedJson } from '../src/anonymous-metadata.js';
import { planConsumerBundle, writeConsumerBundle, readConsumerBundle, consumerNextSteps } from '../src/mcp-consumer.js';
import { guidedOnboarding, continueConsumerSelection } from '../src/guided-onboarding.js';
import { planAuthRegistrationBundle, writeAuthRegistrationBundle } from '../src/mcp-auth-registration.js';
import { planConsumerHandoff, writeConsumerHandoff, validateConsumerHandoff } from '../src/mcp-consumer-handoff.js';
import { main } from '../bin/copilot-mcp.js';

const tenant = '11111111-1111-4111-8111-111111111111';
const client = '22222222-2222-4222-8222-222222222222';
const user = '33333333-3333-4333-8333-333333333333';
const appId = '44444444-4444-4444-8444-444444444444';
const discoveryClient = '55555555-5555-4555-8555-555555555555';
const reference = { registrationId: '+opaque/synthetic==', applicationIdUri: 'api://synthetic.example.com/token-store' };
const tool = { name: 'get_forecast', description: 'Synthetic forecast <script>never execute</script>',
  inputSchema: { type: 'object', properties: { q: { type: 'string', enum: ['Seattle'] },
    days: { type: 'integer', minimum: 1, maximum: 3 } }, required: ['q', 'days'], additionalProperties: false },
  annotations: { readOnlyHint: true } };
const digest = value => metadataDigest(boundedSnapshot(value));
async function fixture(t, { fresh = false, capture = true } = {}) {
  await mkdir(path.join(TOOLKIT_ROOT, '.test-output'), { recursive: true });
  const root = await mkdtemp(path.join(TOOLKIT_ROOT, '.test-output', 'consumer-'));
  t.after(() => rm(root, { recursive: true, force: true }));
  const descriptor = (await prepareMcpServer({ schemaVersion: 1, kind: 'existing-mcp',
    server: { id: tenant, name: 'Synthetic forecast' }, endpoint: 'https://synthetic.example.com/mcp',
    inbound: { type: 'entra', tenantId: tenant, clientId: client, applicationIdUri: reference.applicationIdUri,
      scope: 'access_as_user', allowedClientIds: [discoveryClient, 'ab3be6b7-f5df-413d-ac2d-abf1e3fd9c0b'] } })).descriptor;
  const registration = { schemaVersion: 1, source: { descriptorFile: 'descriptor.json' },
    operator: { tenantId: tenant, accountName: 'operator@example.com' },
    registration: { type: 'entra-sso', name: 'Synthetic forecast', targetAudience: 'HomeTenant',
      applicableToApps: 'SpecificApp', appId, ...(!fresh ? { reference } : {}) },
    review: { metadataApprovedForExport: true } };
  const fcc = { schemaVersion: 1, connector: { displayName: 'Synthetic forecast', description: 'Synthetic weather review' },
    source: { descriptorFile: 'descriptor.json', ...(capture ? { captureFile: 'capture.json' } : {}) },
    authentication: { type: 'entra-sso', ...(!fresh ? reference : {}) },
    review: { metadataApprovedForExport: true, dataAccess: 'public-data', dataAccessReason: 'Synthetic public data',
      tools: [{ name: tool.name, readOnly: true, reason: 'Synthetic retrieval only' }] } };
  const execution = { schemaVersion: 1, registrationConfig: 'registration.json', providerRoot: path.join(root, 'provider') };
  const onboarding = { schemaVersion: 1, fccConfig: 'fcc.json', registrationConfig: 'registration.json',
    authExecutionConfig: 'execution.json', authProject: 'auth-session', pluginAppId: appId };
  const consumer = { schemaVersion: 1, consumer: 'fcc', fccConfig: 'fcc.json' };
  const save = async () => {
    for (const [name, value] of Object.entries({ descriptor, registration, fcc, execution, onboarding, consumer })) {
      await writeFile(path.join(root, `${name}.json`), savedJson(value));
    }
  };
  await save();
  if (capture) {
    const body = { schemaVersion: 1, kind: 'standalone-mcp-tools-capture', source: descriptor,
      discoveryPlan: planMcpDiscovery(descriptor, { discoveryClientId: discoveryClient, expectedUserId: user }),
      capturedAt: new Date(Date.now() - 1000).toISOString(), tools: { tools: [tool] }, toolsDigest: digest({ tools: [tool] }),
      evidence: 'observed-authenticated-discovery', protocolVersion: '2025-03-26' };
    await writeFile(path.join(root, 'capture.json'), savedJson({ ...body, receiptDigest: digest(body) }));
  }
  const calls = [];
  const identity = operator => ({ ...operator, tenantDisplayName: 'Synthetic organization',
    evidence: 'provider-account-and-selected-tenant-not-token-attestation' });
  const provider = {
    platform: () => 'linux',
    inspect: async () => ({ root: execution.providerRoot, name: '@microsoft/m365agentstoolkit-cli', version: '1.1.17', files: { code: 'synthetic' } }),
    path: owner => path.join(owner.project, 'runtime'),
    async open(owner) { calls.push('initialize'); await mkdir(this.path(owner)); return this.path(owner); },
    async validate(runtime) { await readdir(runtime); },
    async login(p, runtime, owner, operator) { calls.push('login'); return identity(operator); },
    async account(p, runtime, owner, operator) { calls.push('account'); return identity(operator); },
    async register() { calls.push('register'); return reference; },
    async close(runtime) { calls.push('close'); await rm(runtime, { recursive: true }); },
  };
  return { root, fcc, registration, onboarding, consumer, execution, save, provider, calls,
    options: { workspaceRoot: root, config: path.join(root, 'consumer.json'), output: path.join(root, 'export') },
    guided: { workspaceRoot: root, config: path.join(root, 'onboarding.json'), output: path.join(root, 'onboarding') } };
}
test('consumer plans separate approval summaries from JSON and export only bound observed metadata', async t => {
  const f = await fixture(t);
  t.mock.method(globalThis, 'fetch', () => assert.fail('Consumer export must stay offline'));
  const stdout = [], stderr = [];
  t.mock.method(process.stdout, 'write', value => { stdout.push(String(value)); return true; });
  t.mock.method(process.stderr, 'write', value => { stderr.push(String(value)); return true; });
  const run = async (command, options, status, ...flags) => {
    assert.equal(await main([command, '--workspace-root', f.root, '--config', options.config,
      '--output', options.output, '--json', ...flags]), status, stdout.join(''));
    return { result: JSON.parse(stdout.splice(0).join('')), summary: stderr.splice(0).join('') };
  };
  const draft = await run('mcp-consumer-plan', f.options, 0, '--summary');
  assert.ok(draft.summary.includes(draft.result.approvalToken));
  assert.match(draft.summary, /Consumer: fcc/);
  const options = { config: path.join(f.root, 'export.json'), output: path.join(f.root, 'handoff.json') };
  await writeFile(options.config, 'not-json-private-value');
  const invalid = await run('mcp-consumer-handoff-plan', options, 1);
  assert.equal(invalid.result.code, 'INVALID_JSON');
  assert.doesNotMatch(invalid.result.error, /private-value/);
  await writeFile(options.config, savedJson({ schemaVersion: 1, source: f.fcc.source, review: { metadataApprovedForExport: true } }));
  const { result: plan, summary } = await run('mcp-consumer-handoff-plan', options, 0, '--summary');
  assert.ok(summary.includes(plan.approvalToken));
  assert.equal(plan.metadataFreshness, 'valid');
  const capture = JSON.parse(await readFile(path.join(f.root, 'capture.json')));
  assert.equal(plan.bundle.observation.captureDigest, capture.receiptDigest);
  assert.equal(plan.bundle.observation.sourceDescriptorDigest, capture.source.descriptorDigest);
  assert.equal(plan.bundle.authentication.resourceClientId, client);
  assert.deepEqual(plan.bundle.tools, [tool]);
  assert.ok(!savedJson(plan.bundle).includes(user));
  assert.doesNotMatch(savedJson(plan.bundle), /discoveryPlan|registrationId|approvalToken|operator@example/);
  const failed = await run('mcp-consumer-handoff-bundle', options, 1, '--approve', 'wrong');
  assert.equal(failed.result.code, 'MCP_CONSUMER_HANDOFF_APPROVAL_REQUIRED');
  const written = await run('mcp-consumer-handoff-bundle', options, 0, '--approve', plan.approvalToken);
  assert.equal(written.result.contentDigest, plan.bundle.integrity.contentDigest);
  const exported = JSON.parse(await readFile(options.output));
  assert.deepEqual(validateConsumerHandoff(exported).handoff, plan.bundle);
  assert.equal(exported.readiness.proofReplayAuthorized, false);
  const repeat = await run('mcp-consumer-handoff-bundle', options, 1, '--approve', plan.approvalToken);
  assert.equal(repeat.result.code, 'MCP_CONSUMER_HANDOFF_OUTPUT_EXISTS');
});

test('neutral handoff keeps stale anonymous observations historical and binds approval to source and destination', async t => {
  const f = await fixture(t, { capture: false });
  const config = { schemaVersion: 1, source: { descriptorFile: 'descriptor.json', captureFile: 'capture.json' },
    review: { metadataApprovedForExport: true } };
  const options = { ...f.options, output: path.join(f.root, 'handoff.json') };
  await writeFile(options.config, savedJson(config));
  const definition = { schemaVersion: 1, kind: 'existing-mcp', server: { id: tenant, name: 'Synthetic public' },
    endpoint: 'https://synthetic.example.com/mcp', inbound: { type: 'anonymous' } };
  const { descriptor } = await prepareMcpServer(definition);
  const descriptorPath = path.join(f.root, 'descriptor.json'), capturePath = path.join(f.root, 'capture.json');
  const tools = { tools: [{ ...tool, annotations: { readOnlyHint: false } }] };
  const body = { schemaVersion: 1, kind: 'standalone-mcp-tools-capture', source: descriptor, discoveryPlan: planMcpDiscovery(descriptor),
    capturedAt: '2025-01-01T00:00:00.000Z', tools, toolsDigest: digest(tools), evidence: 'observed-discovery', protocolVersion: '2025-03-26' };
  await writeFile(capturePath, savedJson({ ...body, receiptDigest: digest(body) }));
  await assert.rejects(planConsumerHandoff(options), { code: 'MCP_CONSUMER_HANDOFF_CAPTURE_MISMATCH' });
  await writeFile(descriptorPath, savedJson(descriptor));
  const plan = await planConsumerHandoff(options);
  assert.equal(plan.metadataFreshness, 'stale');
  assert.equal(plan.bundle.observation.expiresAt, '2025-01-02T00:00:00.000Z');
  assert.deepEqual(plan.bundle.authentication, { type: 'anonymous' });
  assert.deepEqual(plan.bundle.tools, tools.tools);
  const approved = { ...options, approval: plan.approvalToken };
  await assert.rejects(writeConsumerHandoff({ ...approved, output: path.join(f.root, 'other.json') }),
    { code: 'MCP_CONSUMER_HANDOFF_APPROVAL_REQUIRED' });
  body.capturedAt = new Date(Date.now() - 1000).toISOString();
  await writeFile(capturePath, savedJson({ ...body, receiptDigest: digest(body) }));
  await assert.rejects(writeConsumerHandoff(approved), { code: 'MCP_CONSUMER_HANDOFF_APPROVAL_REQUIRED' });
  await writeFile(capturePath, savedJson({ ...body, receiptDigest: digest(body), tools: { tools: [tool] } }));
  await assert.rejects(planConsumerHandoff(options), { code: 'METADATA_MISMATCH' });
  await assert.rejects(planConsumerHandoff({ ...options, output: path.resolve(f.root, '..', 'escape.json') }), /workspace-root/);
  config.review.metadataApprovedForExport = false;
  await writeFile(options.config, savedJson(config));
  await assert.rejects(planConsumerHandoff(options), { code: 'MCP_CONSUMER_HANDOFF_INPUT' });
});

function prompt(consumer, stopAt) {
  let output = '', reviews = 0;
  return { output: { write: value => { output += value; } }, get text() { return output; },
    ask: async () => assert.fail('Prepared inputs need no path questions'),
    choose: async (question, choices) => {
      const value = question.startsWith('What would') ? consumer : question.startsWith('Portal settings')
        ? 'draft' : ++reviews === stopAt ? 'stop' : 'approve';
      assert.ok(choices.some(choice => choice.value === value)); return value;
    } };
}
for (const consumer of ['fcc', 'plugin']) test(`${consumer} writes safe private HTML and faithful observed metadata`, async t => {
  const f = await fixture(t); f.consumer.consumer = consumer; await f.save();
  const plan = await planConsumerBundle(f.options);
  assert.equal(plan.manifest.states.consumerTest, 'not-verified');
  assert.equal(plan.manifest.states.registration, 'reference-provided-settings-unverified');
  assert.equal(plan.manifest.states.settings, 'pending');
  assert.ok(plan.manifest.gaps.some(g => g.code === 'SSO_SETTINGS_PENDING'));
  const result = await writeConsumerBundle({ ...f.options, approval: plan.approvalToken });
  const manifest = await withCliWorkspace(f.root, () => readConsumerBundle(result.outputPath));
  assert.equal(manifest.contentDigest, result.contentDigest);
  const html = await readFile(result.entryFile, 'utf8');
  assert.match(html, /--cp-bg/); assert.match(html, /data-copy=/);
  assert.match(html, /connect-src &#39;none&#39;/);
  assert.doesNotMatch(html, /<script>never execute/);
  assert.match(html, /&lt;script&gt;never execute/);
  assert.ok(html.includes(reference.registrationId));
  assert.match(html, /STOP before consumer rollout/);
  assert.ok(!savedJson(manifest).includes(user)); assert.ok(!html.includes('operator@example.com'));
  assert.ok(!html.includes('discoveryPlan'));
  if (consumer === 'plugin') {
    const plugin = JSON.parse(await readFile(path.join(result.outputPath, 'plugin', 'manifest.template.json')));
    const remote = plugin.agentConnectors[0].toolSource.remoteMcpServer;
    assert.equal(plugin.manifestVersion, '1.28');
    assert.equal(remote.authorization.type, 'OAuthPluginVault');
    assert.equal(remote.authorization.referenceId, reference.registrationId);
    assert.equal(remote.mcpToolDescription.file, './tools/mcp-tools.json');
    const tools = JSON.parse(await readFile(path.join(result.outputPath, 'plugin', 'tools', 'mcp-tools.json')));
    assert.deepEqual(tools.tools, [tool]);
    assert.equal(plugin.id, 'REPLACE_WITH_REAL_TEAMS_APP_ID');
  }
  await assert.rejects(writeConsumerBundle({ ...f.options, approval: plan.approvalToken }), { code: 'MCP_CONSUMER_OUTPUT_EXISTS' });
  await writeFile(result.entryFile, 'changed');
  await assert.rejects(withCliWorkspace(f.root, () => readConsumerBundle(result.outputPath)), { code: 'MCP_CONSUMER_INTEGRITY' });
});
test('operator-attested settings remain distinct in plugin HTML and app-binding mismatch still fails', async t => {
  const f = await fixture(t);
  const options = { workspaceRoot: f.root, config: path.join(f.root, 'registration.json'), output: path.join(f.root, 'authentication.json') };
  const initial = await planAuthRegistrationBundle(options);
  f.registration.source.settingsAttestationFile = 'attestation.json';
  await writeFile(path.join(f.root, 'attestation.json'), savedJson({
    schemaVersion: 1, kind: 'mcp-sso-settings-attestation', evidence: 'operator-attestation',
    reviewedAt: '2026-01-02T03:04:05Z', settings: initial.bundle.settingsReview.expected,
  }));
  f.fcc.source.authenticationBundleFile = 'authentication.json';
  f.consumer.consumer = 'plugin'; f.consumer.pluginAppId = appId;
  await f.save();
  const authPlan = await planAuthRegistrationBundle(options);
  await writeAuthRegistrationBundle({ ...options, approval: authPlan.approvalToken });
  const plan = await planConsumerBundle(f.options);
  assert.equal(plan.manifest.states.settings, 'operator-attested');
  assert.equal(plan.manifest.states.consumerTest, 'not-verified');
  const result = await writeConsumerBundle({ ...f.options, approval: plan.approvalToken });
  assert.match(await readFile(result.entryFile, 'utf8'), /Operator-attested only; no provider readback/);
  f.consumer.pluginAppId = tenant; await f.save();
  await assert.rejects(planConsumerBundle({ ...f.options, output: path.join(f.root, 'different') }), { code: 'MCP_CONSUMER_APP_RESTRICTION' });
});
test('settings checkpoint stops before packaging and resume can explicitly select only an unverified draft', async t => {
  const f = await fixture(t, { fresh: true });
  const p = prompt('plugin'), select = p.choose;
  p.choose = (question, choices) => question.startsWith('Portal settings') ? 'stop' : select(question, choices);
  const stopped = await guidedOnboarding(p, f.guided, { provider: f.provider });
  assert.equal(stopped.status, 'onboarding-paused');
  assert.match(stopped.reason, /scope and app-binding review is pending/);
  assert.ok(!(await readdir(f.guided.output)).includes('handover'));
  const receiptFile = path.join(f.root, 'auth-session', 'result.json');
  const before = await readFile(receiptFile, 'utf8');
  const resumed = await guidedOnboarding(prompt('plugin'), { workspaceRoot: f.root, project: f.guided.output }, { provider: f.provider });
  assert.equal(resumed.states.settings, 'pending');
  assert.equal(resumed.executionReadiness, false);
  assert.equal(f.calls.filter(call => call === 'register').length, 1);
  assert.equal(await readFile(receiptFile, 'utf8'), before);
});
test('missing authentication/capture blocks plugin manifest without fabricating fields', async t => {
  const f = await fixture(t, { fresh: true, capture: false }); f.consumer.consumer = 'plugin'; await f.save();
  const plan = await planConsumerBundle(f.options);
  assert.equal(plan.manifest.states.registration, 'missing');
  assert.ok(plan.manifest.gaps.some(g => g.code === 'PLUGIN_AUTH_OR_TOOLS_MISSING'));
  assert.deepEqual(plan.manifest.onboarding.tools, []);
  assert.ok(!Object.keys(plan.manifest.artifacts).some(name => name.includes('manifest.template')));
});
test('exact export approval binds metadata changes', async t => {
  const f = await fixture(t), plan = await planConsumerBundle(f.options);
  f.fcc.connector.displayName = 'Changed forecast'; await f.save();
  await assert.rejects(writeConsumerBundle({ ...f.options, approval: plan.approvalToken }), { code: 'MCP_CONSUMER_APPROVAL' });
  assert.ok(!(await readdir(f.root)).includes('export'));
});
test('plugin preserves long metadata with blockers and never truncates an oversized auth reference', async t => {
  const f = await fixture(t); f.consumer.consumer = 'plugin';
  f.fcc.connector.displayName = 'A synthetic plugin display name exceeding thirty characters';
  f.fcc.authentication.registrationId = 's'.repeat(129);
  await f.save();
  const plan = await planConsumerBundle(f.options);
  assert.ok(plan.manifest.gaps.some(g => g.code === 'PLUGIN_REFERENCE_TOO_LONG'));
  assert.ok(plan.manifest.gaps.some(g => g.code === 'PLUGIN_SHORT_METADATA_TOO_LONG'));
  assert.equal(plan.manifest.onboarding.authentication.registrationId.length, 129);
  assert.ok(!Object.keys(plan.manifest.artifacts).some(name => name.includes('manifest.template')));
  f.fcc.connector.displayName = 's'.repeat(30);
  f.fcc.connector.description = 'd'.repeat(80);
  f.fcc.authentication.registrationId = 'r'.repeat(128);
  await f.save();
  const boundary = await planConsumerBundle(f.options);
  assert.ok(!boundary.manifest.gaps.some(g => ['PLUGIN_REFERENCE_TOO_LONG', 'PLUGIN_SHORT_METADATA_TOO_LONG'].includes(g.code)));
  assert.ok(Object.keys(boundary.manifest.artifacts).some(name => name.includes('manifest.template')));
});
test('consumer keeps stale captures historical rather than renewing them', async t => {
  const f = await fixture(t);
  const captured = JSON.parse(await readFile(path.join(f.root, 'capture.json')));
  captured.capturedAt = new Date(Date.now() - 86400000).toISOString();
  const { receiptDigest, ...body } = captured;
  await writeFile(path.join(f.root, 'capture.json'), savedJson({ ...body, receiptDigest: digest(body) }));
  const plan = await planConsumerBundle(f.options);
  assert.equal(plan.manifest.onboarding.evidence.discovery.status, 'stale');
  assert.equal(plan.manifest.proofReplayAuthorized, false);
});
test('declined session creation leaves no state or provider effect', async t => {
  const f = await fixture(t);
  const result = await guidedOnboarding(prompt('fcc', 1), f.guided, { provider: f.provider });
  assert.equal(result.writes, false);
  assert.ok(!(await readdir(f.root)).includes('onboarding'));
  assert.deepEqual(f.calls, []);
});
test('changed inputs on resume stop before any registration attempt', async t => {
  const f = await fixture(t, { fresh: true });
  const first = await guidedOnboarding(prompt('fcc', 2), f.guided, { provider: f.provider });
  assert.equal(first.status, 'onboarding-paused');
  f.fcc.connector.description = 'Changed metadata'; await f.save();
  await assert.rejects(guidedOnboarding(prompt('fcc'), { workspaceRoot: f.root, project: f.guided.output },
    { provider: f.provider }), { code: 'MCP_ONBOARD_CHANGED' });
  assert.deepEqual(f.calls, []);
});
test('None exits before inputs, registration, writes or any provider inspection', async t => {
  const f = await fixture(t), result = await guidedOnboarding(prompt('none'), f.guided, { provider: f.provider });
  assert.equal(result.status, 'onboarding-deferred'); assert.equal(result.writes, false);
  assert.deepEqual(f.calls, []); assert.ok(!(await readdir(f.root)).includes('onboarding'));
});
for (const consumer of ['fcc', 'plugin']) test(`${consumer} reuses registration and resumes completed output without provider calls`, async t => {
  const f = await fixture(t), p = prompt(consumer);
  const result = await guidedOnboarding(p, f.guided, { provider: f.provider });
  assert.equal(result.status, 'consumer-draft-written-not-published');
  assert.deepEqual(f.calls, []);
  assert.match(p.text, /exact next operation/i);
  const resumed = await guidedOnboarding(prompt(consumer), { workspaceRoot: f.root, project: f.guided.output }, { provider: f.provider });
  assert.deepEqual(resumed, result); assert.deepEqual(f.calls, []);
});
for (const consumer of ['fcc', 'plugin']) test(`${consumer} creates one shared registration through the existing executor`, async t => {
  const f = await fixture(t, { fresh: true });
  const result = await guidedOnboarding(prompt(consumer), f.guided, { provider: f.provider });
  assert.equal(result.status, 'consumer-draft-written-not-published');
  assert.deepEqual(f.calls, ['initialize', 'login', 'account', 'register', 'close']);
  const html = await readFile(result.entryFile, 'utf8');
  assert.ok(html.includes(reference.registrationId)); assert.ok(html.includes(reference.applicationIdUri));
  assert.ok(!JSON.parse(await readFile(path.join(f.root, 'registration.json'))).registration.reference);
  await guidedOnboarding(prompt(consumer), { workspaceRoot: f.root, project: f.guided.output }, { provider: f.provider });
  assert.equal(f.calls.filter(value => value === 'register').length, 1);
});
for (const choice of ['verify', 'login', 'pause']) test(`Windows onboarding explicitly selects ${choice} without automatic login fallback`, async t => {
  const f = await fixture(t, { fresh: true });
  Object.assign(f.execution, { authenticationMode: 'windows-user-managed', sharedProfileReviewed: true });
  f.provider.platform = () => 'win32';
  f.provider.acquireProfileLease = async () => {
    f.calls.push('profile-lock');
    return async () => { f.calls.push('profile-release'); };
  };
  await f.save();
  const p = prompt('plugin'), select = p.choose;
  p.choose = (question, choices) => question.startsWith('How should the reviewed Windows')
    ? choice : select(question, choices);
  const result = await guidedOnboarding(p, f.guided, { provider: f.provider });
  if (choice === 'pause') {
    assert.equal(result.status, 'onboarding-paused');
    assert.deepEqual(f.calls, ['initialize']);
    return;
  }
  assert.equal(result.status, 'consumer-draft-written-not-published');
  assert.deepEqual(f.calls, ['initialize', 'profile-lock', choice === 'verify' ? 'account' : 'login',
    'profile-release', 'profile-lock', 'account', 'register', 'account', 'profile-release', 'close']);
  if (choice === 'verify') assert.match(p.text, /without explicitly invoking login or logout/);
  await guidedOnboarding(prompt('plugin'), { workspaceRoot: f.root, project: f.guided.output }, { provider: f.provider });
  assert.equal(f.calls.filter(value => value === 'register').length, 1);
});

test('stopping after registration resumes its receipt, never dispatching twice', async t => {
  const f = await fixture(t, { fresh: true });
  const first = await guidedOnboarding(prompt('fcc', 5), f.guided, { provider: f.provider });
  assert.equal(first.status, 'onboarding-paused');
  assert.equal(f.calls.filter(value => value === 'register').length, 1);
  assert.equal(f.calls.includes('close'), false);
  const second = await guidedOnboarding(prompt('fcc'), { workspaceRoot: f.root, project: f.guided.output }, { provider: f.provider });
  assert.equal(second.status, 'consumer-draft-written-not-published');
  assert.equal(f.calls.filter(value => value === 'register').length, 1);
});
test('unknown registration stays consumed and resuming does not retry', async t => {
  const f = await fixture(t, { fresh: true });
  f.provider.register = async () => { f.calls.push('register'); throw new Error('synthetic disconnected dispatch'); };
  await assert.rejects(guidedOnboarding(prompt('fcc'), f.guided, { provider: f.provider }));
  const next = await guidedOnboarding(prompt('fcc'), { workspaceRoot: f.root, project: f.guided.output }, { provider: f.provider });
  assert.equal(next.status, 'onboarding-paused');
  assert.match(next.reason, /registration-unknown-consumed/);
  assert.equal(f.calls.filter(value => value === 'register').length, 1);
});
test('plugin cannot reuse a different SpecificApp identity', async t => {
  const f = await fixture(t); f.onboarding.pluginAppId = tenant; await f.save();
  await assert.rejects(guidedOnboarding(prompt('plugin'), f.guided, { provider: f.provider }), { code: 'MCP_ONBOARD_APP_RESTRICTION' });
  assert.deepEqual(f.calls, []);
});
test('machine next steps and CLI never implicitly enter a terminal workflow', () => {
  const next = consumerNextSteps('private-workspace');
  assert.deepEqual(next.choices.map(choice => choice.value), ['fcc', 'plugin', 'none']);
  assert.equal(next.commandRequiresTerminal, true);
  assert.equal(next.appContinuation.selectionIsExecutionApproval, false);
  assert.match(next.afterSelection.plugin, /Do not stop at selection/);
  assert.match(next.afterSelection.fcc, /Do not stop at selection/);
  assert.deepEqual(next.appContinuation.registration,
    ['mcp-auth-execution-status', 'mcp-auth-execution-plan', 'mcp-auth-execute']);
  assert.deepEqual(next.appContinuation.consumerExport, ['mcp-consumer-plan', 'mcp-consumer-bundle']);
  for (const [command, expected] of [['mcp-consumer-schema', 0], ['mcp-onboard-schema', 0], ['mcp-onboard', 1]]) {
    const result = spawnSync(process.execPath, [path.join(TOOLKIT_ROOT, 'bin', 'copilot-mcp.js'), command, '--json'],
      { encoding: 'utf8', timeout: 30000 });
    assert.equal(result.status, expected, result.stderr);
    assert.equal(typeof JSON.parse(result.stdout), 'object'); assert.equal(result.stderr, '');
  }
});
test('execution menu Plugin selection continues through reviewed registration and actual starter export', async t => {
  const f = await fixture(t, { fresh: true }), p = prompt('plugin');
  const questions = [], choose = p.choose;
  p.choose = async (...args) => { questions.push(args[0]); return choose(...args); };
  p.ask = async question => question.startsWith('Prepared') ? f.guided.config : f.guided.output;
  const next = await continueConsumerSelection(p, { workspaceRoot: f.root }, { provider: f.provider });
  assert.equal(next.selected, 'plugin');
  assert.equal(next.status, 'consumer-draft-written-not-published');
  assert.equal(next.incomplete, false); assert.equal(next.command, null);
  assert.equal(questions.filter(value => value.startsWith('What would')).length, 1);
  assert.equal(questions.filter(value => value.startsWith('Approve')).length, 7);
  assert.deepEqual(f.calls, ['initialize', 'login', 'account', 'register', 'close']);
  const manifest = JSON.parse(await readFile(path.join(next.result.outputPath, 'plugin', 'manifest.template.json')));
  assert.equal(manifest.agentConnectors[0].toolSource.remoteMcpServer.authorization.referenceId, reference.registrationId);
  assert.ok(next.artifacts.includes('plugin/tools/mcp-tools.json'));
});
test('execution menu respects None and declined FCC review without provider effects', async t => {
  const f = await fixture(t, { fresh: true });
  const none = await continueConsumerSelection(prompt('none'), { workspaceRoot: f.root }, { provider: f.provider });
  assert.equal(none.selected, 'none'); assert.equal(none.incomplete, false);
  assert.equal(none.result.writes, false);
  const declined = await continueConsumerSelection(prompt('fcc', 1), f.guided, { provider: f.provider });
  assert.equal(declined.incomplete, true); assert.equal(declined.result.writes, false);
  assert.deepEqual(f.calls, []);
  assert.ok(!(await readdir(f.root)).includes('onboarding'));
});
test('execution menu reports a missing plugin manifest as blocked, not completed onboarding', async t => {
  const f = await fixture(t, { capture: false });
  const result = await continueConsumerSelection(prompt('plugin'), f.guided, { provider: f.provider });
  assert.equal(result.status, 'consumer-starter-blocked'); assert.equal(result.incomplete, true);
  assert.ok(result.gaps.some(g => g.code === 'PLUGIN_AUTH_OR_TOOLS_MISSING'));
  assert.ok(!result.artifacts.includes('plugin/manifest.template.json'));
  assert.deepEqual(f.calls, []);
});
