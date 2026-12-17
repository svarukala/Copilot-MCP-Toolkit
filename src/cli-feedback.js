import { AsyncLocalStorage } from 'node:async_hooks';
import { secretIssues } from './validation.js';
import { consumerExports } from './help.js';

const context = new AsyncLocalStorage();
function backendSummary(backend) {
  if (!backend) return '';
  if (backend.auth === 'anonymous') return 'Backend: anonymous JSON; caller authorization remains required.\n';
  if (backend.auth === 'oauth-client-credentials-v1') return 'Backend: OAuth client credentials (oauth-client-credentials-v1); shared application access, not per-user access.\n';
  if (backend.auth === 'oauth-authorization-code-v1') return 'Backend: OAuth authorization code with PKCE (oauth-authorization-code-v1); per-user connection and consent required.\n';
  if (backend.auth === 'entra-obo-v1') return 'Backend: Entra on-behalf-of (entra-obo-v1); delegated user access and consent required.\n';
  const key = backend.apiKey;
  if (backend.auth !== 'api-key' || !key) return 'Backend: unknown authentication; stop and review the full plan.\n';
  return `Backend: API key in ${key.headerName ? 'header' : 'query'} ${safe(key.headerName ?? key.queryParameterName)}; shared entitlement, not per-user access\nKey Vault: ${safe(key.keyVaultResourceId)}\nSecret reference: ${safe(key.secretIdentifier)}\nSecret identity: ${safe(key.identityResourceId)}; tenant: ${safe(key.tenantId)}\nNo secret resolution or role grants; unresolved credentials prevent startup. Review platform diagnostics and rotation separately.\n`;
}
const commands = ['mcp-account-switch', 'mcp-host-account-switch', 'mcp-reconcile', 'mcp-discover', 'mcp-proof', 'mcp-qualification', 'mcp-resume', 'mcp-validation-run', 'mcp-execution-run'];
const plans = ['mcp-account-plan', 'mcp-reconcile-plan', 'mcp-discovery-plan', 'mcp-proof-plan', 'mcp-qualification-plan', 'mcp-resume',
  'mcp-export-plan', 'mcp-restore-plan', 'mcp-server-plan', 'mcp-fcc-plan', 'mcp-auth-registration-plan', 'mcp-auth-execution-plan', 'mcp-auth-wiqd-plan', 'mcp-container-apps-plan',
  'mcp-recipe-release-plan', 'mcp-recipe-reference-plan', 'mcp-hosting-plan', 'mcp-handover-plan',
  'mcp-bootstrap-plan', 'mcp-operator-plan', 'mcp-recipe-review-plan', 'mcp-host-plan', 'mcp-host-account-plan', 'mcp-session-plan',
  'mcp-validation-plan', 'mcp-validation-next', 'mcp-execution-plan', 'mcp-verified-image-plan', 'mcp-build-recovery-plan', 'mcp-recovered-image-plan'];
const stages = {
  review: ['working', 'Checking local inputs, history and approval'],
  'azure-login': ['external-wait', 'Azure login starting; waiting for a sign-in challenge'],
  'azure-browser': ['external-wait', 'Azure browser login starting; waiting for authentication (browser opening unconfirmed)'],
  'azure-user': ['waiting-for-user', 'Complete the separately displayed Azure sign-in'],
  'azure-select': ['external-wait', 'Selecting and verifying the exact Azure account'],
  'azure-inspection': ['working', 'Read-only Azure inspection'],
  'azure-read': ['external-wait', 'Waiting for a logical Azure read (including bounded retries)'],
  'azure-retry': ['external-wait', 'Recognized Azure read transport failure; bounded retry wait'],
  'mcp-auth': ['external-wait', 'Requesting MCP public-client authentication'],
  'mcp-user': ['waiting-for-user', 'Complete the separately displayed MCP sign-in'],
  'mcp-initialize': ['external-wait', 'MCP initialize request'],
  'mcp-notify': ['external-wait', 'MCP initialized notification'],
  'mcp-list': ['external-wait', 'MCP tools/list metadata request'],
  'dispatch-prepared': ['working', 'Tool-call dispatch journal prepared; not confirmed sent'],
  'mcp-call': ['external-wait', 'Tool-call transport boundary entered; server execution unconfirmed'],
  publication: ['working', 'Checking guards and publishing local evidence'],
};

// Scoped to one CLI invocation; observers never enter plans, journals or public options.
export async function withCliFeedback(work) {
  const state = { closed: false, progress: false, summary: false, started: performance.now(), last: -Infinity, seen: new Set() };
  return context.run(state, async () => {
    try {
      const code = await work();
      emit(state, `CLI ${code === 0 ? 'finished' : 'stopped'}; consult the JSON outcome. No retry is implied.`, true);
      if (state.outputFailed) {
        writeFeedback(state, 'CLI feedback could not be displayed. Consult stdout and retained history; do not retry the operation to repair display.\n');
        return code || 1;
      }
      return code;
    } catch (error) {
      emit(state, 'CLI failed; consult the JSON outcome. No retry is implied.', true);
      throw error;
    } finally {
      clearInterval(state.timer);
      state.closed = true;
    }
  });
}
function writeFeedback(state, text) {
  try { process.stderr.write(text); }
  catch {
    // Display failure must not interrupt an owned process or a write-ahead journal.
    state.outputFailed = true;
    state.progress = false;
    clearInterval(state.timer);
  }
}
function emit(state, message, force = false) {
  if (state.closed || !state.progress) return;
  const now = performance.now();
  if (!force && now - state.last < 1000) return;
  state.last = now;
  const remaining = deadline => Math.max(0, Math.ceil((deadline - now) / 1000));
  const bounds = `${state.overall ? `; inspection remaining ${remaining(state.overall)}s` : ''}`
    + `${state.deadline ? `; stage remaining ${remaining(state.deadline)}s` : ''}`;
  writeFeedback(state, `[progress ${Math.floor((now - state.started) / 1000)}s${bounds}] ${message}\n`);
}
export function configureCliFeedback(command, { progress, summary }) {
  if (progress !== undefined && !commands.includes(command)) throw new Error('--progress is supported only for standalone account-switch, reconcile, discover, proof and qualification.');
  if (summary !== undefined && !plans.includes(command) && !consumerExports.get(command)?.flags.includes('summary')) {
    throw new Error('--summary is supported only for designated plans, validation next and resume.');
  }
  const state = context.getStore();
  if (!state) return;
  state.progress = progress === true;
  state.summary = summary === true;
  state.command = command;
  if (state.progress) {
    cliStage('review');
    if (!state.outputFailed) {
      state.timer = setInterval(() => emit(state, state.message), 10000);
      state.timer.unref();
    }
  }
}
export function cliStage(stage, timeoutMs) {
  const state = context.getStore();
  if (!state?.progress || state.closed || !Object.hasOwn(stages, stage)) return;
  const [kind, label] = stages[stage];
  state.message = `${kind}: ${label}${stage === 'azure-read' && state.inspectionLabel ? ` - ${state.inspectionLabel}` : ''}`;
  if (['azure-login', 'azure-browser', 'azure-user'].includes(stage)) state.message += '; no login deadline configured';
  if (timeoutMs !== undefined && Number.isFinite(timeoutMs) && timeoutMs > 0 && timeoutMs <= 900000) {
    state.deadline = performance.now() + timeoutMs;
    if (stage === 'azure-inspection') state.overall = state.deadline;
  } else if (!['azure-retry', 'mcp-user'].includes(stage)) state.deadline = undefined;
  const first = !state.seen.has(stage);
  state.seen.add(stage);
  emit(state, state.message, first);
}
export function cliInspectionStep(id) {
  const state = context.getStore();
  if (!state?.progress || state.closed) return;
  const labels = { 'check-account': 'account identity', 'check-service': 'APIM service',
    'check-vault': 'vault metadata', 'check-diagnostics': 'diagnostics safety',
    'check-api-collisions': 'API ownership and mapping', 'check-proxy-backends': 'owned backend mapping',
    'check-proxy-grant': 'existing secret-scoped grant', 'snapshot-unrelated-policies': 'original preservation baseline',
    'verify-owned-apis': 'exact owned API readback', 'verify-preservation': 'unrelated-resource preservation',
    'check-shared-policy': 'shared policy safety', 'check-named-value-collisions': 'named-value ownership' };
  state.inspectionLabel = Object.hasOwn(labels, id) ? labels[id] : 'planned safety checks';
}
const safe = value => typeof value === 'string' && value.length <= 2048
  && !/[\u0000-\u001f\u007f-\u009f\u2028\u2029\u202a-\u202e\u2066-\u2069]/.test(value)
  && !secretIssues(value) ? value : '[see reviewed JSON]';
const date = value => typeof value === 'string' && /^\d{4}-\d\d-\d\dT[\d:.]+Z$/.test(value) ? value : undefined;
export function cliPlanSummary(plan) {
  const state = context.getStore();
  if (!state?.summary || state.closed || !plan || typeof plan !== 'object') return;
  const scanPolicy = plan.hostReview?.scanPolicy ?? plan.scope?.scanPolicy
    ?? plan.bundle?.result?.policy ?? plan.review?.imageQualification?.policy;
  if (scanPolicy?.enabled === false || scanPolicy?.scanGate === false) {
    const acknowledgement = plan.review?.unscannedRiskAcknowledgement ?? scanPolicy.unscannedRiskAcknowledgement;
    writeFeedback(state, `[unscanned deployment risk]\nScanning/SBOM: not-run, not clean; vulnerable components may be deployed.\nAcknowledgement: ${safe(acknowledgement ?? 'absent in historical evidence')}\nImage integrity, nonroot smoke and no-replay guards still apply.\n`);
  }
  const settings = plan.bundle?.settingsReview ?? plan.bundle?.preparation?.settingsReview ?? plan.manifest?.onboarding?.settingsReview;
  if (settings) writeFeedback(state, `[SSO settings checkpoint]\nSettings: ${safe(settings.status)}; provider readback: not performed.\nPortal scope: ${safe(settings.expected.portalScope ?? 'missing')}\nReview the existing registration and app binding in Developer Portal. Pending settings permit only an explicitly unverified local draft; operator attestation is not consumer readiness.\n`);
  if (state.command === 'mcp-build-recovery-plan' && plan.scope?.kind === 'mcp-build-recovery-plan') {
    const scope = plan.scope;
    writeFeedback(state, `[build-only recovery review]\nParent evidence only: ${safe(scope.config.oldHostApproval)}\nNew output: ${safe(scope.output)}\nLocal image: ${safe(plan.localImage)}\nDocker socket: ${safe(scope.dockerSocket)}\nExpires: ${safe(scope.config.expiresAt)}\n${scope.effects.map(safe).join('\n')}\nEXACT approvalToken: ${safe(plan.approvalToken)}\nReview full evidence bindings, downloads and bounds on stdout. Owner must confirm the old build stopped; no cloud or deployment authority.\n`);
    return;
  }
  if (state.command === 'mcp-verified-image-plan' && plan.scope?.kind === 'mcp-verified-image-deployment-plan') {
    const scope = plan.scope;
    writeFeedback(state, `[verified-image deployment review]\nNew output: ${safe(scope.output)}\nParent evidence only: ${safe(scope.config.oldHostApproval)}\nImage: ${safe(scope.config.containerImage)}\nTarget: ${safe(scope.targets.app)}\nPrivate account: ${safe(scope.config.accountName)}\nExpires: ${safe(scope.config.expiresAt)}\n${scope.effects.map(safe).join('\n')}\nEXACT approvalToken: ${safe(plan.approvalToken)}\nReview full target, template, runtime configuration, evidence bindings and bounds on stdout. No Docker, upload, proof or old-run replay authority.\n`);
    return;
  }
  if (state.command === 'mcp-recovered-image-plan' && plan.scope?.kind === 'mcp-recovered-image-plan') {
    const scope = plan.scope;
    writeFeedback(state, `[recovered-image qualification/deployment review]\nRecovered build: ${safe(scope.config.recoveryApproval)}\nImage ID: ${safe(scope.image.imageId)}\nNew output: ${safe(scope.output)}\nTarget: ${safe(scope.targets.app)}\nPrivate account: ${safe(scope.config.accountName)}\nExpires: ${safe(scope.config.expiresAt)}\n${scope.effects.map(safe).join('\n')}\nEXACT approvalToken: ${safe(plan.approvalToken)}\nReview full lineage, scanner downloads, identity, templates and ceilings on stdout. Separate local/network/cloud approval required; no rebuild or provider proof.\n`);
    return;
  }
  if (state.command === 'mcp-server-plan' && plan.evidence === 'local-generation-review') {
    if (plan.descriptor.kind === 'native-apim-mcp' && plan.descriptor.inbound.type === 'anonymous') {
      const rate = plan.descriptor.inbound.rateLimit;
      writeFeedback(state, `[public exposure]\nMCP and backing REST routes: anyone can call without a token or subscription key.\nDeclared public data and read-only GETs; not independently verified.\nAggregate limit per API per gateway/region: ${safe(String(rate.calls))} requests / ${safe(String(rate.renewalPeriod))} seconds; approximate, not a cost ceiling.\nNo Entra resource app or discovery client; Azure management identity and separate deployment approval remain required.\n`);
    }
    writeFeedback(state, `[generation summary]\nOperation: local standalone bundle creation only\nEndpoint: ${safe(plan.descriptor.endpoint)}\nStatus: ${safe(plan.descriptor.status)}\nCalls: zero; no login, deployment or provider readiness implied.\nEXACT reviewDigest: ${safe(plan.reviewDigest)}\nUse mcp-server-create with a NEW --output and this --approve. Full review remains on stdout.\n`);
    return;
  }
  if (!plan.action) return;
  if (plan.action === 'mcp-execution-start') {
    writeFeedback(state, `[bounded execution review]\nScenario: ${safe(plan.creation.scenario)}\nNew run: ${safe(plan.outputPath)}\nExpires: ${safe(plan.input.expiresAt)}\nGranted phases: ${plan.grants.map(safe).join(', ')}\nLimits: ${safe(JSON.stringify(plan.input.limits))}\nExact proof: ${safe(plan.creation.proof.toolName)}; arguments ${safe(JSON.stringify(plan.creation.proof.arguments))}\nAzure resources: ${safe(JSON.stringify(plan.targets.azure))}\n${plan.effects.map(safe).join('\n')}\nEXACT approvalToken: ${safe(plan.approvalToken)}\nThis new contract grants the displayed phases, not arbitrary operations. Review the complete identities, sources, host downloads and limits on stdout before start.\n`);
    return;
  }
  if (['mcp-validation-start', 'mcp-validation-next'].includes(plan.action)) {
    writeFeedback(state, `[validation summary]\nPhase: ${safe(plan.phase ?? plan.status ?? 'start')}\nRun: ${safe(plan.runDirectory ?? plan.outputPath ?? plan.report?.runDirectory)}\nRequired effect flags: ${(plan.requiredFlags ?? []).map(safe).join(' ') || 'none'}\n${(plan.effects ?? [plan.reason]).map(safe).join('\n')}\n${plan.approvalToken ? `EXACT approvalToken: ${safe(plan.approvalToken)}` : 'Paused; no operation is authorized.'}\nReview the full child plan on stdout. This approval covers only the displayed phase, never later deployment or renewed proof authority.\n`);
    return;
  }
  if (plan.action === 'mcp-handover-bundle') {
    writeFeedback(state, `[handover summary]\nOperation: local private handover files only\nNew destination: ${safe(plan.outputPath)}\nRecipe: ${safe(plan.manifest.summary.recipe)}\nSnapshot: ${safe(plan.manifest.snapshotAt)}\n${plan.effects.map(safe).join('\n')}\nEXACT approvalToken: ${safe(plan.approvalToken)}\nReview the manifest and artifact hashes on stdout. This approval does not authorize any displayed command.\n`);
    return;
  }
  if (['mcp-host-run', 'mcp-session'].includes(plan.action)) {
    writeFeedback(state, `[separate operation review]\nOperation: ${safe(plan.action)} / ${safe(plan.input?.kind ?? 'discovery-then-separate-proof')}\nProject: ${safe(plan.projectDir)}\n${plan.effects.map(safe).join('\n')}\nEXACT approvalDigest: ${safe(plan.approvalDigest)}\nReview all targets, effects and bounds on stdout. This plan does not execute anything.\n`);
    return;
  }
  if (['mcp-recipe-release-bundle', 'mcp-recipe-reference-create'].includes(plan.action)) {
    if (plan.review?.npmRegistryUrl) writeFeedback(state, `Npm registry: ${safe(plan.review.npmRegistryUrl)}; separate install/build approval required.\n`);
    const detail = plan.origin ? `Endpoint: ${safe(plan.origin.endpoint)}\n`
      : `Tenant: ${safe(plan.review.target.tenantId)}\nSubscription: ${safe(plan.review.target.subscriptionId)}\nResource group: ${safe(plan.review.target.resourceGroup)}\nAccount: ${safe(plan.review.accountName)}\nArtifact: ${safe(plan.review.artifact.image ?? plan.sourceArchiveSha256)}\n${plan.review.gatewayBackendOrigin ? `Gateway backend: ${safe(plan.review.gatewayBackendOrigin)}\n` : ''}`;
    writeFeedback(state, `[recipe artifact summary]\nOperation: ${safe(plan.action)}; local files only\nNew destination: ${safe(plan.outputPath)}\n${detail}${backendSummary(plan.review?.backend)}No Azure operation, image build/push, discovery, tool call or registration.\nSource/endpoint assertions are not live evidence. Existing consumed proofs remain consumed.\nEXACT approvalToken: ${safe(plan.approvalToken)}\n`);
    return;
  }
  if (['mcp-bootstrap-bundle', 'mcp-operator-record', 'mcp-recipe-review-bundle'].includes(plan.action)) {
    const detail = plan.event?.action ?? plan.bundle?.input?.kind ?? 'prerequisite-template-review';
    writeFeedback(state, `[operator review summary]\nOperation: ${safe(plan.action)} / ${safe(detail)}\nDestination: ${safe(plan.outputPath ?? plan.journal)}\nLocal record/review only: no sign-in, cloud mutation, build, secret resolution or provider call.\nImported metadata is operator-declared, not service attestation. Review all inputs and effects on stdout.\nEXACT approvalToken: ${safe(plan.approvalToken)}\n`);
    return;
  }
  if (['mcp-container-apps-create', 'mcp-hosting-create'].includes(plan.action)) {
    const gateway = plan.review.target.gateway;
    let host = gateway ? `APIM: ${safe(gateway.serviceName)}; resource group: ${safe(gateway.resourceGroup)}; path: ${safe(gateway.path)}\nGateway principal: ${safe(gateway.principalId)}; audience: ${safe(gateway.audience)}; role: ${safe(gateway.role)}\n`
      : plan.review.recipe === 'functions-sdk-v1' ? 'Functions PUBLIC PREVIEW: Linux FC1, managed-identity storage, source-only release.\n' : '';
    host += `Npm registry: ${safe(plan.review.npmRegistryUrl)}; credential-free downloads only, separate install/build approval required.\nImage inputs: ${safe(plan.review.imageBuild?.status)}; no build or scan is performed.\nScaling: ${safe(plan.review.scaling?.profile ?? 'host-specific')}; cost and cold starts need separate review.\n`;
    const review = plan.status === 'preview' ? safe(plan.next)
      : `EXACT approvalToken: ${safe(plan.approvalToken)}\nReview all generated files on stdout before creating the project.`;
    writeFeedback(state, `[SDK hosting recipe summary]\nRecipe: ${safe(plan.review.recipe)}\nOperation: save local source and deployment review files only\nNew destination: ${safe(plan.outputPath)}\nApp: ${safe(plan.review.target.appName)}\nTenant: ${safe(plan.review.target.tenantId)}\nSubscription: ${safe(plan.review.target.subscriptionId)}\nResource group: ${safe(plan.review.target.resourceGroup)}\n${host}Access: Entra sign-in required${gateway ? '; independent signed gateway token also required' : '; no APIM'}\n${backendSummary(plan.review.backend)}Tools: ${plan.review.toolDefinitions.length} owner-reviewed fixed GETs; annotations are not observed evidence.\nNo install, image build/push, cloud operation or endpoint call.\n${review}\n`);
    return;
  }
  if (plan.action === 'mcp-consumer-bundle') {
    writeFeedback(state, `[consumer draft summary]\nConsumer: ${safe(plan.manifest.consumer)}; gaps: ${plan.manifest.gaps.length}\nNew destination: ${safe(plan.outputPath)}\n${plan.effects.map(safe).join('\n')}\nEXACT approvalToken: ${safe(plan.approvalToken)}\nReview all exported metadata on stdout. This draft does not establish consumer readiness.\n`);
    return;
  }
  if (plan.action === 'mcp-consumer-handoff-bundle') {
    const b = plan.bundle;
    writeFeedback(state, `[consumer handoff summary]\nNew private JSON: ${safe(plan.outputPath)}\nEndpoint: ${safe(b.endpoint.url)}; authentication: ${safe(b.authentication.type)}\nObserved tools: ${b.tools.length}; metadata: ${safe(plan.metadataFreshness)}; expires: ${safe(b.observation.expiresAt)}\nReview untrusted metadata on stdout before export. No calls, registration, consumer verification or proof replay.\nEXACT approvalToken: ${safe(plan.approvalToken)}\n`);
    return;
  }
  if (plan.action === 'mcp-auth-execution') {
    writeFeedback(state, `[auth execution summary]\nPhase: ${safe(plan.phase)}\nSession: ${safe(plan.project)}\nStatus: ${safe(plan.status)}\n${plan.operator ? `Expected account: ${safe(plan.operator.accountName)}\nTenant: ${safe(plan.operator.tenantId)}\nEndpoint: ${safe(plan.endpoint)}\n` : ''}${plan.resourceClientId ? `Entra resource client ID: ${safe(plan.resourceClientId)}\n` : ''}${plan.effects.map(safe).join('\n')}\nEXACT approvalToken: ${safe(plan.approvalToken)}\nReview the full plan; this approval authorizes only this phase.\n`);
    return;
  }
  if (plan.action === 'mcp-auth-wiqd-handoff-write') {
    writeFeedback(state, `[WIQD handoff summary]\nOperation: local private JSON only; no WIQD invocation or project edits\nNew destination: ${safe(plan.outputPath)}\nWIQD project: ${safe(plan.bundle.target.project)}\nEnvironment: ${safe(plan.bundle.target.environment)}\nExpected operator: ${safe(plan.operator.accountName)}\nTenant: ${safe(plan.bundle.preparation.request.tenantId)}\nAuthentication belongs to the user-managed WIQD profile, not a toolkit-isolated session.\nProvisioning requires separate review of the ENTIRE WIQD lifecycle. No credential transfer or automatic retry.\nEXACT approvalToken: ${safe(plan.approvalToken)}\nThis approval writes only the handoff; it authorizes none of its provider commands.\n`);
    return;
  }
  if (plan.action === 'mcp-auth-registration-preparation-write') {
    const request = plan.bundle.request;
    writeFeedback(state, `[auth registration summary]\nOperation: local private preparation JSON only\nNew destination: ${safe(plan.outputPath)}\nEndpoint: ${safe(plan.bundle.endpoint.url)}\nExpected operator: ${safe(plan.operator.accountName)}\nTenant: ${safe(request.tenantId)}\nRestrictions: ${safe(request.registration.targetAudience)} / ${safe(request.registration.applicableToApps)}\nReadiness: blocked; provider authentication and registration are NOT executed.\nCalls: zero; no secret resolution, ATK invocation or consent.\nEXACT approvalToken: ${safe(plan.approvalToken)}\nReview full metadata on stdout before mcp-auth-registration-bundle.\n`);
    return;
  }
  if (plan.action === 'mcp-fcc-onboarding-write') {
    const discovery = plan.bundle.evidence.discovery;
    writeFeedback(state, `[FCC summary]\nOperation: local private onboarding JSON only\nNew destination: ${safe(plan.outputPath)}\nEndpoint: ${safe(plan.bundle.endpoint.url)}\nReadiness: ${safe(plan.bundle.readiness.status)}; gaps: ${plan.bundle.readiness.gaps.length}\nLegal policies: ${safe(plan.bundle.evidence.legalPolicies.status)} (caller declaration, not verified)\nDiscovery: ${safe(discovery.status)}${discovery.expiresAt ? `; expires: ${safe(discovery.expiresAt)}` : ''}\nNext: resolve gaps and complete human legal/audience/submission checkpoints; zero gaps is NOT execution readiness.\nCalls: zero; no login, registration, deployment or proof replay.\nEXACT approvalToken: ${safe(plan.approvalToken)}\nReview all exported metadata on stdout before mcp-fcc-bundle.\n`);
    return;
  }
  if (['standalone-mcp-evidence-export', 'standalone-mcp-evidence-restore'].includes(plan.action)) {
    writeFeedback(state, `[evidence summary]\nOperation: ${safe(plan.action)}\nNew destination: ${safe(plan.destination.path)}\nArchive SHA256: ${safe(plan.archiveSha256)}\nPersistence: ${safe(plan.persistence.status)}; same-filesystem checkpoint is NOT a cross-device backup.\nCalls: zero; identity: none. Evidence expiry and historical bindings are not renewed.\nEXACT approvalToken: ${safe(plan.approvalToken)}\nFull file hashes, exclusions, lock presence and limitations remain on stdout.\n`);
    return;
  }
  if (plan.action === 'standalone-mcp-resume') {
    const lines = Object.entries(plan.layers).map(([name, layer]) => `${safe(name)}: ${safe(layer.status)}`);
    if (plan.layers.configuration.expiresAt) lines.push(`Configuration expires: ${safe(plan.layers.configuration.expiresAt)}`);
    if (plan.freshness) {
      lines.push(`Freshness admission: ${safe(plan.freshness.status)}; known budget: ${safe(String(plan.freshness.requiredKnownMs))}ms (local overhead not bounded)`);
      for (const deadline of plan.freshness.deadlines) lines.push(`${safe(deadline.kind)} expires: ${safe(deadline.expiresAt)}; remaining ${safe(String(deadline.remainingMs))}ms`);
    }
    const operation = plan.next.plan?.operation;
    if (operation) lines.push(`MCP target: ${safe(operation.source.endpoint)}`,
      operation.tool ? 'Calls: bounded metadata re-list plus at most one approved tools/call; provider charges may apply.'
        : 'Calls: bounded metadata only; no tools/call.',
      operation.source.inbound.type === 'entra' ? 'Identity: separate MCP public-client user, not Azure CLI login.' : 'Identity: declared anonymous MCP caller.');
    if (operation?.qualification) lines.push('Additional Tavily singleton: basic search normally costs 1 credit, not a billing guarantee.');
    if (operation?.acceptanceProfile) lines.push(`First-call acceptance: ${safe(operation.acceptanceProfile.kind)} in the SAME ordinary call; no additional qualification. Basic search normally costs 1 credit, not a billing guarantee.`);
    if (operation?.resultAssertion) lines.push(`Same-call result assertion: ${safe(operation.resultAssertion.kind)}; field ${safe(operation.resultAssertion.field)}, max items ${operation.resultAssertion.maxItems}, max string length ${operation.resultAssertion.maxStringLength}. No raw result retention or replay.`);
    lines.push(`Next: ${safe(plan.next.command ?? plan.next.status)}`, safe(plan.next.reason),
      ...(plan.next.approval ? [`EXACT next.approval: ${safe(plan.next.approval)}`] : []),
      `Required effect flags: ${(plan.next.requiredFlags ?? []).map(safe).join(' ') || 'none'}`,
      'Full existing phase plan remains in next.plan on stdout. Resume does not approve or repeat any phase.');
    writeFeedback(state, `[resume summary]\n${lines.join('\n')}\n`);
    return;
  }
  const token = plan.approvalToken ?? plan.approvalDigest;
  const validToken = typeof token === 'string' && /^(?:azure-login\/[a-f0-9]{64}|mcp-reconcile\/sha256:[a-f0-9]{64}|sha256:[a-f0-9]{64})$/.test(token);
  const operation = plan.operation;
  const target = plan.target ?? plan.inspection?.azureIdentity?.target;
  const lines = [`Review: ${state.command}`, `Operation: ${safe(plan.action)}`];
  if (plan.projectDir) lines.push(`Project: ${safe(plan.projectDir)}`);
  if (target) {
    lines.push(`Azure target: tenant ${safe(target.tenantId)}; subscription ${safe(target.subscriptionId)}`,
      `Identity role: isolated Azure CLI user (${safe(target.accountName)}); not MCP caller credentials`);
  }
  if (operation?.source) {
    lines.push(`MCP target: ${safe(operation.source.endpoint)}`,
      `Identity role: ${operation.source.inbound?.type === 'entra' ? 'separate MCP public-client user; not Azure CLI login or backend credentials' : 'declared anonymous MCP caller'}`);
    const auth = (operation.discoveryPlan ?? operation).auth;
    if (auth) lines.push(`MCP client: ${safe(auth.discoveryClientId)}; expected user object: ${safe(auth.expectedUserId)}`);
  }
  if (state.command === 'mcp-account-plan') lines.push(`Login mode: ${plan.loginMode === 'device-code' ? 'device code' : 'browser'}; no resource or MCP calls authorized`);
  if (state.command === 'mcp-reconcile-plan') {
    lines.push('Calls: reviewed read-only Azure requests only; no redeployment or tool calls');
    const service = plan.inspection?.steps?.find(step => step.id === 'check-service');
    if (Array.isArray(service?.args)) {
      const argument = flag => {
        const index = service.args.indexOf(flag);
        return index >= 0 ? safe(service.args[index + 1]) : '[see reviewed JSON]';
      };
      lines.push(`APIM: ${argument('--name')}; resource group: ${argument('--resource-group')}`);
    }
    const budget = plan.inspection?.inspectionBudget;
    if (budget) lines.push(`Inspection limits: ${budget.commandTimeoutMs / 1000}s/logical read; ${budget.overallTimeoutMs / 1000}s overall`);
    if (plan.maximumAgeMs) lines.push(`New evidence window: ${plan.maximumAgeMs / 60000} minutes after successful inspection; not a runtime proof`);
  }
  if (operation) {
    const call = state.command !== 'mcp-discovery-plan';
    lines.push(call ? 'Calls: metadata re-list plus at most one approved tools/call; provider charges may apply'
      : 'Calls: MCP initialize and bounded tools/list; no tools/call');
    if (operation.tool?.name) lines.push(`Tool: ${safe(operation.tool.name)}`);
    if (operation.acceptanceProfile) lines.push(`First-call acceptance: ${safe(operation.acceptanceProfile.kind)} in the SAME ordinary call; failed/inconclusive/unknown outcomes remain consumed. Basic search normally costs 1 credit, not a billing guarantee.`);
    if (operation.resultAssertion) lines.push(`Same-call result assertion: ${safe(operation.resultAssertion.kind)}; field ${safe(operation.resultAssertion.field)}, max items ${operation.resultAssertion.maxItems}, max string length ${operation.resultAssertion.maxStringLength}. No extra provider call.`);
    if (state.command === 'mcp-qualification-plan') lines.push('Additional singleton qualification: Tavily basic search normally costs 1 credit; not a billing guarantee. Prior call approval is consumed.');
    const expiry = date(plan.readiness?.experimental?.configuration?.expiresAt);
    if (expiry) lines.push(`Configuration expires: ${expiry}; expiration requires separately approved read-only inspection`);
    const capturedAt = date(operation.capture?.capturedAt);
    if (capturedAt && Number.isFinite(Date.parse(capturedAt))) lines.push(`Capture expires: ${new Date(Date.parse(capturedAt) + 86400000).toISOString()} (24-hour selection limit); no renewal implied`);
    if (plan.proofHistory) lines.push('History and no-replay checks still apply; a plan is not permission to repeat a consumed or unknown call');
  }
  lines.push(validToken ? `TOP-LEVEL --approve ${token}` : 'No usable top-level approval; resolve the JSON prerequisites first.',
    'Full machine-readable plan remains on stdout. Review it; this summary does not replace its constraints.');
  writeFeedback(state, `[approval summary]\n${lines.join('\n')}\n`);
}
