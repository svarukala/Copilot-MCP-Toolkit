# Proposed MCP Toolkit to WIQD handoff

Current status: [H3 local JSON export](consumer-handoff.md) is implemented.
Use `mcp-consumer-handoff-plan` and `mcp-consumer-handoff-bundle` with an
existing descriptor and observed capture. This is not a WIQD input command,
adapter or extension. The separate manual registration handoff targets the
WIQD plugin lifecycle with explicit offline source validation. Consumer
acceptance remains unverified. Follow the [synthetic WIQD walkthrough](wiqd-walkthrough.md)
for a connector-only example using existing authoring commands. The
[distribution decision](#distribution-decision) keeps that workflow for now.

## Installed WIQD compatibility

**2026-12-18, H2/H5 [#21](https://github.com/svarukala/Copilot-MCP-Toolkit/issues/21):
go for local connector authoring and ZIP inspection; no-go for live use.**
The installed CLI preserved the observed tool and explicit registration
reference. It also packaged an unrelated reference and a file containing
no tools. Neither a successful build nor a source pass establishes compatibility.

Tested on Windows with Node 24.19.0, public `@microsoft/wiqd@1.4.0` and its
bundled Core and Validate 1.4.0. Used an isolated profile, synthetic inputs,
no mock mode, telemetry and update checks off, and a Node network guard.
No sign-in, registration, provisioning, upload or provider response was used.
Check `wiqd --version` and command help against the pinned release before
repeating. See [installation prerequisites](https://microsoft.github.io/wiqd/getting-started/installation/).

### Which identifier goes where

For a standalone plugin, use [plugin add connector](https://microsoft.github.io/wiqd/cli/reference/#wiqd-plugin-add-connector)
with `--kind remote-mcp`. Inspect `agentConnectors[].toolSource.remoteMcpServer`.
Copy `endpoint.url` to `mcpServerUrl`. The handoff describes the API:
`authentication.resourceClientId` is its app ID and `resourceIdentifier`
is its Application ID URI. Neither is the SSO registration's `referenceId`,
which must come from a separate, reviewed registration. **Stop if its type
or binding is unclear.** The first two rows used the same synthetic ID.

| Manual input | WIQD 1.4.0 result | Decision for the Entra handoff |
| --- | --- | --- |
| `--auth-type oauth --auth-reference-id <id>` | `authorization.type = OAuthPluginVault`, `authorization.referenceId = <id>` | Use only with an independently verified existing SSO auth config ID. The type alone cannot distinguish SSO from custom OAuth. |
| Reference without `--auth-type` | `ConnectionVault` on 1.31; rejected on 1.29 | Stop. WIQD treats the value as an existing connector reference, not an SSO auth config ID. |
| `--auth-type api-key` with a reference | `ApiKeyPluginVault`; local ZIP built | Not a Cowork API-key solution. Keep the backend credential separate from caller SSO. |
| `none`, `dcr` or neither option, without a reference | No `authorization` block in each case | Not evidence of equivalent auth behavior. Never use these as Entra fallbacks. |
| `oauth` or `api-key` without a reference; `none` or `dcr` with one; `--auth-type entra-sso` | Rejected without changing the manifest | Stop and resolve the intended route. A blank OAuth reference also failed. |

An OpenAPI connector is different again: `--kind openapi` with the existing
connector ID wrote `openApiConnector.authorization` using `ConnectionVault`
on `devPreview`; 1.31 without `--dev-preview` was rejected. Do not migrate
a project's manifest or create a connector just to make a reference fit.

**Declarative-agent action, not a connector.** In a separate disposable
plugin with a saved agent, `wiqd agent add action` with `--mcp-server-url`,
`--mcp-auth-type entra-sso` and `--mcp-client-id` takes the Entra **resource
app client ID**. The CLI attempted a request to `mcp.example.com`.
The guard blocked it. Local files still contained a `RemoteMCPServer` runtime
with `auth.type = OAuthPluginVault` and an unresolved `auth.reference_id`
placeholder, not a root connector. This is partial output, not a successful
offline action or registration. **Do not run this as an offline substitute.**
For an existing API plugin, `wiqd agent add auth --help` separately advertises
`--plugin-manifest`, `--auth-type microsoft-entra` and `--oauth-client-id`;
that path was not executed.

### What the local checks actually cover

Start with the [walkthrough](wiqd-walkthrough.md) and two synthetic PNGs.
Repeat composition: `alreadyPresent` was true on the second call, with one
connector and no manifest change. For each variation use a fresh copy and a
new ZIP path. Inspect the actual archive, not just the command's exit status.

`wiqd plugin validate --mode source --path <project> --env local --json`
reported `PASSED` with **`data.source.files: []` and zero diagnostics** for
the original connector-only project and all 12 variations below. A separate
agent control listed `appPackage/declarativeAgent.json`. This is
[agent source coverage](https://microsoft.github.io/wiqd/cli/plugin-validate/),
not validation of the connector. Never omit `--mode source` here: default
`package` validation uploads a ZIP; `marketplace` also involves online checks.

| Connector-only case | `wiqd plugin package --offline` result |
| --- | --- |
| Baseline 1.31 and matching schema | ZIP contained only `manifest.json`, `records.json`, `color.png` and `outline.png` at the root. Manifest matched; `records.json` matched byte for byte and preserved the full `read_record` schema and hints. |
| OAuth `referenceId` missing, whitespace only, or an unresolved `${{...}}` macro | All three failed. Composition can accept a macro that packaging then rejects. |
| Referenced file absent, moved outside `appPackage`, or malformed JSON | All three failed. Naming a nonexistent file at composition also failed with `TOOL_DESCRIPTION_NOT_FOUND`. |
| Flip `destructiveHint` or replace the file with `{"notTools":[]}` | Both ZIPs built with the altered bytes. Only comparison with the original handoff exposed the mismatch. |
| Manifest 1.28 or 1.29 with its matching schema, or 1.31 with the 1.30 schema | All three failed. This is the offline packager's version boundary, not a platform-wide rejection. |
| `devPreview` and its matching schema | ZIP built with the tool file. |

Two further [offline packaging](https://microsoft.github.io/wiqd/cli/plugin-package/)
checks built ZIPs: a different nonblank OAuth reference survived unchanged,
and omitting `--tool-description` produced a URL-only connector with a warning
at composition and no tool file in the archive. Neither meets this handoff's
requirements. Check the intended reference, package-relative member name,
URL and complete tool data independently, including absent versus false hints.

**H5 ownership:** WIQD could surface zero-file source coverage and warn about
endpoint contact before agent-action authoring. A tool-file shape diagnostic
would catch the wrong JSON structure, not drift from the original capture.
The Toolkit supplies that comparison input; it should not duplicate WIQD's
packager or infer provider state. No upstream change or filing was made.

### H6 go/no-go checklist

All provider-dependent checks below are **unverified**. The historical
sample has no real registration and its caller list does not include the
documented token-store client. Do not use it for H6. Stop on any unresolved
item; local success is not permission to perform the checks.

- [ ] Agree on one new read-only purpose, operator, tenant, endpoint, app,
  permitted phases, cost/call limits, audience and cleanup. Get explicit
  approvals before each applicable external operation. Never replay a proof.
- [ ] Match the [existing SSO registration](https://learn.microsoft.com/en-us/plugins/plugin-authentication-entra-sso)
  to the endpoint/base URL, resource app, organization and intended consumer
  app restrictions. Verify its returned Application ID URI in `identifierUris`
  without dropping existing URIs. Check the consent redirect, exact delegated
  permission and consent. Compare [discovery and SSO scopes](consumer-handoff.md#output-contract)
  separately. For example, discovery might request
  `api://55555555-1111-4111-8111-111111111111/Records.Read`
  while the portal requires `api://auth.example.com/synthetic/Records.Read`.
  Verify both URIs on the same resource app. Neither full string replaces
  the short `Records.Read` permission in `scp`.
- [ ] Confirm preauthorization **and** the endpoint allowlist for the Microsoft
  Enterprise token-store caller `ab3be6b7-f5df-413d-ac2d-abf1e3fd9c0b`.
  A Toolkit discovery client is not that caller. Check the actual consumer's
  validated tenant/issuer, v2 `aud` (resource app GUID), `azp` and short
  delegated `scp`. The [SSO example](https://learn.microsoft.com/en-us/copilot/cowork/cowork-connect-lob-api)
  also discusses a URI audience. Reconcile it with [v2 claims](https://learn.microsoft.com/en-us/entra/identity-platform/access-token-claims-reference)
  and the [direct ACA verifier](../src/recipes/container-apps/runtime.js);
  do not silently broaden audiences or caller access.
- [ ] Compare a fresh, reviewed capture with the exact consumer reference,
  manifest and ZIP. Record discovery, proof, registration/settings, uploaded
  package validation and attributed Cowork execution separately. Keep raw
  evidence private; a failed or uncertain dispatch remains consumed.

### Proposed H6 pilot for review

Use one existing Entra-protected test endpoint, one connector, one operator
and two synthetic records. Reserve record A for a separately approved
Toolkit proof and record B for one personal Cowork lookup. Keep B's expected
value out of the prompt, tool metadata and package. Require evidence that
the intended connector invoked the tool for B **and** that the answer matches
the fixture. A plausible answer or an invocation receipt alone is insufficient.

Before approval, agree with the endpoint owner on how to enforce one backend
read per record, account for discovery and re-list requests, and stop on
uncertain dispatch. One prompt is not a call limit. Confirm with WIQD how
to identify the acquired connector and obtain invocation evidence for a
personal test. WIQD 1.4.0 lists `plugin validate --cowork-test-file` under
Marketplace only, not offline source validation. Do not expand the pilot to
Marketplace, upload, installation or sharing without separate approval.

## Distribution decision

**2026-12-19, DIST1 [#24](https://github.com/svarukala/Copilot-MCP-Toolkit/issues/24):
keep the manual handoff.** No extension, installer or release channel is
approved. If H7 justifies an adapter, start with a separately installed,
integrity-pinned CLI for a small pilot. The Toolkit must still work alone.

The [walkthrough (#22)](wiqd-walkthrough.md) composed the same connector twice
without duplicating it. The [WIQD 1.4.0 checks (#21)](#what-the-local-checks-actually-cover)
found that packaging accepted altered tools and a different nonblank auth
reference. **Automate comparison before creation, if anything.** A read-only
check of an existing handoff, project and ZIP need not launch the Toolkit.
Compare the URL, package-relative member, complete `tools` array (including
absent versus false hints) and the independently reviewed SSO reference.
The reference is **not** the resource client ID or a field in the handoff.
Report differences; never rewrite files or infer registration or readiness.
Zero-file validation, tool-file shape and warnings before endpoint contact
belong upstream in WIQD. WIQD and its operator retain registration, consent,
connector composition, validation, packaging and publication.

### How the CLI would reach an operator

| Choice | Delivery and ownership | Trade-off |
| --- | --- | --- |
| Manual (now) | Operator [freezes a reviewed Toolkit candidate](validation-readiness.md#freeze-the-candidate) and separately runs WIQD. Transfer only the [private v1 JSON](consumer-handoff.md). | No distribution dependency. The operator must compare the original inputs with both outputs. |
| Pinned package (pilot candidate) | Toolkit maintainers produce a reviewed `npm pack` tarball, locked consumer project and verified dependency cache. Operator explicitly installs offline into a new private, version-specific directory. | Reuses the packed test without publishing. Each update needs deliberate transfer and verification. |
| Approved versioned channel (later) | A release owner would publish the same immutable kit to an approved artifact feed with restricted publishers, retention and revocation. An authorized installer fetches one exact release before offline use. | Easier fleet updates, but requires feed access, support and rollback ownership. No such channel is assumed; the dependency mirror is not one. |

`package.json` sets `private: true`. A dry pack at `0efdedc` included the CLI and
inventory, **not** `package-lock.json` or bundled dependencies. Follow the
[packed-consumer test](../test/package.test.js): bind the local tarball in
the consumer lock, retain exact dependency URLs, versions and integrities,
seed only verified tarballs, then install from the locked project with
`npm ci --offline --cache <private-cache> --ignore-scripts --omit=dev --no-audit --fund=false`.
Compare installed assets and `toolkit.buildId` to the candidate.
Run the isolated CLI checks
with runtime networking and child processes denied. This tests packaging,
not publisher identity or WIQD compatibility.

For either future route, require an independently authenticated release record
from the Toolkit maintainer: source commit and successful CI, package name and
exact version, tarball SHA-512, consumer lock digest, expected **full** build
ID, platform, Node/npm versions and CLI entry path. Verify before installing
or executing; protect and recheck installed bytes and dependencies before use.
`buildId` covers [inventoried assets](../src/machine-contract.js), not the
dependency tree, publisher or Node executable. Never trust a self-reported
digest as the initial trust decision.

The CLI requires Node >=22; [offline CI](development.md) covers Windows and
Linux on Node 22/24. A first adapter candidate would target **Windows x64,
Node 24.19.0 and WIQD 1.4.0 with Core and Validate** only, matching the local
rehearsal. This is not an adapter support claim. The adapter owner must
qualify each exact pairing, including WIQD command options, separately.

Stage updates side by side. Switch only after explicit review and offline
qualification. Roll back by selecting the previous still-trusted kit, not
by overwriting an install. A retained run stays bound to its original build,
workspace and history. If unavailable or revoked, stop; never migrate grants,
recompute old approvals or replay work. Rollback does not undo cloud effects.

### Minimum handshake and failure behavior

These are proposed adapter decisions, not new Toolkit commands or error codes.

1. Use only the approved absolute Node and installed `bin/copilot-mcp.js`
   paths, with an argument array, not a shell. Missing, untrusted or mismatched
   files or runtime: **stop before launch**. No PATH search, checkout fallback,
   `npx`, automatic install, update or substitution.
2. Run `--version --json` and `capabilities --json` through that same pair.
   Require exit 0, one bounded JSON object each, `contractVersion: 1`,
   `toolkit.name: copilot-mcp-toolkit`, both versions equal to the pin and
   `toolkit.buildId` equal to the release record. Check `toolkit.node` against
   the actual runtime, `feedback.jsonStdout: true` and the absolute, existing,
   non-symlink `workspaceRoot` policy. Use a separate private workspace.
3. Require the requested commands in `commands` and their advertised family
   where present. For Entra export require all three `mcp-consumer-handoff-*`
   commands, `consumerHandoff.contractVersion: 1`, output `mcp-consumer-handoff`,
   `entra` in `authentication`, and `networkCalls`, `executionReadiness` and
   `proofReplayAuthorized` all false. Check `mcp-consumer-handoff-schema --json`
   for input `properties.schemaVersion.const: 1`. Do not substitute an FCC draft.
   Execution has no `execution.contractVersion` here: check the exact reviewed
   build, command names and `mcp-execution-schema --json` input version 1,
   **not** `validation.contractVersion`.

The examples below use local `0.1.0` JSON at `0efdedc` with one field changed
in memory per negative case. They illustrate the check after installation;
they do not certify an artifact or dispatch an operation.

| Input | Decision |
| --- | --- |
| Matching pin, capabilities and handoff input schema | Compatible: offer local plan review only. No write or execution authority. |
| Toolkit version `0.2.0`, top-level contract 2, or different build ID at `0.1.0` | Incompatible: stop and identify the expected release. |
| Missing bundle command, missing handoff family, `networkCalls: true`, or input schema 2 | Capability unavailable: disable the requested route and explain the missing guarantee. |

For [operation results](cli-contract.md#output-and-approvals), parse only
`--json` stdout. Keep summaries and progress on stderr; never log terminal
challenges, approvals or raw results. Exit 0 means inspect the command's
status and milestones (`authorized-not-executed` is not deployment). Exit 2
means surface the actual pause, decline or block and stop. For exit 1 preserve
the bounded `code` (e.g. `CLI_ERROR`), not a classification guessed from text.
Unknown status, invalid or oversized output, timeout or lost process: stop.
If an effect may have started, report unknown, preserve the journal and
inspect status. Failed, inconclusive or unknown dispatches remain consumed.

### What an adapter could delegate

Prefer supported direct REST or an existing MCP endpoint. These five intents
are not a new runner or a required sequence. A comparison-only adapter needs
no deployment rights. For any write or external action, show the actual
Toolkit plan and require its exact approval; never auto-approve from stdout.

| Intent | Existing CLI path and limit |
| --- | --- |
| Plan | `mcp-container-apps-plan` for local source **or** `mcp-execution-plan` for fresh execution. Review full inputs, effects and limits. Compact previews cannot authorize writes. |
| Create source | `mcp-container-apps-create` with the full source plan's exact `approvalToken` and new destination. Local only; not required for deployment. |
| Deploy | For fresh Container Apps, `mcp-execution-start` records the exact execution `approvalToken`; `mcp-execution-run` uses that grant, generates from the recipe and can include discovery and one proof. Preserve private identity, owner gates, related histories, expiry and budgets. |
| Verify | For an existing Entra reference, `mcp-session-plan` then `mcp-session` with exact `approvalDigest`, `--allow-network --interactive` and separate capture-bound proof approval in a real terminal. Never repeat the execution grant's proof. |
| Status | `mcp-execution-status` for a run or `mcp-status` for a reference. No sign-in, retry or refresh. Only an explicitly selected clean, unexpired pause may continue the same grant in `mcp-execution-run`; hand interactive sign-in to the operator's real terminal. |

When verification evidence already exists, do not call the endpoint again
to prepare a handoff. Use `mcp-consumer-handoff-plan` and, only with its
own exact `approvalToken`, `mcp-consumer-handoff-bundle` to a new private
file. Recheck freshness; stale is historical only.

**H7 remains deferred.** Reconsider only after [separate H6 qualification](#h6-gono-go-checklist)
records the actual consumer outcome, repeated manual comparisons show the
same costly error or omission, and WIQD guidance or an upstream fix would
not address it. Require named Toolkit release and adapter support owners,
an approved delivery path, compatibility and rollback evidence, and separate
implementation approval. Otherwise keep the walkthrough.

## Historical design and contract reviews

2026-11-17: H1 now has a [version-1 local design](consumer-handoff.md), internal
validator and synthetic contract fixtures. It has no export command, WIQD
adapter or public root API. Provenance stays unattested and freshness cannot
authorize execution. The H2 public-contract review below identifies a documented
secretless SSO route, not verified interoperability. H3 export and H6 real
consumer acceptance remain incomplete; synthetic checks do not qualify them.

## H2 public-contract review (2026-11-17)

**Result: documented compatibility is feasible; runtime compatibility remains
unverified.** Microsoft Learn now explicitly describes WIQD Entra SSO authoring
and mapping an SSO auth configuration to a Cowork remote MCP connector. The
absence of a `microsoftEntra` connector enum is not evidence that a client secret
is required. This review read public documentation and local source only. It
did not invoke WIQD, inspect credentials, obtain tokens, register anything,
upload a package or call a consumer.

| Boundary | Public contract | Toolkit mapping and remaining gate |
| --- | --- | --- |
| Entra SSO registration | An existing Entra resource application's client ID selects the SSO auth configuration. Registration returns an auth config ID and Application ID URI; resource setup must still be completed. | `mcp-auth-registration` already distinguishes resource client ID, registration ID, endpoint URI and returned registration URI. `mcp-auth-wiqd` is human-only guidance, not an executing adapter. Reuse an existing reference; never recreate a consumed registration to fill settings. |
| Declarative-agent MCP action | Learn documents `wiqd agent add action` with `--mcp-auth-type entra-sso` and `--mcp-client-id`, or `agent add auth` for an existing plugin. API-plugin runtime auth uses `OAuthPluginVault` and `reference_id`. | This establishes a documented secretless authoring route, not installed CLI behavior or bounded provisioning. Review the selected WIQD version and full project effects before any separately approved invocation. |
| Cowork standalone connector | Learn's LOB walkthrough maps the SSO auth config ID to `remoteMcpServer.authorization.referenceId`; WIQD's connector reference uses `OAuthPluginVault`. | Keep root `agentConnectors` fields separate from API-plugin runtime fields. The same vault enum can refer to SSO or custom OAuth: inspect the registration's actual mode, not the enum alone. No automatic adapter or format migration is implemented. |
| Resource and caller configuration | Retain existing `identifierUris`, add the returned URI, configure the consent redirect and preauthorize the Enterprise token-store client for the exact delegated permission. | Separately review the public token-store client `ab3be6b7-f5df-413d-ac2d-abf1e3fd9c0b` in the endpoint's explicit allowed-client set. A toolkit discovery-client success does not prove this caller is allowed. No automatic expansion of caller, tenant or app restrictions. |
| Token audience and scope | Entra's claims reference says v2 `aud` is the resource API client ID; v1 can use the resource URI. The SSO page also requires reviewing the returned URI as an API audience. | Direct ACA's `createTokenVerifier` deliberately requires v2, the resource GUID audience, tenant issuer, `azp` allowlist and short `scp`. Keep those checks. Use the actual registered URI when configuring the fully qualified requested scope; do not replace the GUID audience with a URI, accept v1 automatically or broaden audiences to reconcile documentation. The resource must issue v2 tokens; actual consumer issuance remains unverified. |
| Post-registration checkpoint | Scope, organization/app restrictions, resource registration, redirect, preauthorization and endpoint validation all matter after creation. | Version-3 `settingsReview` binds reference/URI/scope/endpoint/resource/tenant/app restrictions. Its operator attestation does **not** attest redirect URIs, Entra preauthorization, token version, endpoint caller configuration, consent or successful sign-in. These remain separate gates, not inferred completed settings. |
| Backend credentials | Cowork does not currently accept API-key connector auth; Learn documents Entra callers with an adapter holding the separate backend key. | The recommended direct-ACA path fits this separation: caller SSO, backend Key Vault reference. A shared backend key does not provide per-user data filtering. Do not present the key as a consumer credential or imply the golden path implements OBO. |
| DCR | WIQD documents no Entra RFC 7591 registration endpoint. Omitting connector authorization for a DCR server is not Entra SSO configuration. | Do not use DCR, anonymous fallback or a new client secret as a workaround for an SSO settings mismatch. |
| Tool descriptions and package version | WIQD documents numbered manifest 1.29 with optional tool-description schema fields, while Cowork still requires a tool-description file for verification. The existing toolkit starter is pinned to 1.28. | Preserve observed tools and include the referenced file; do not treat URL-only schema validity as acceptance. No silent upgrade of historical starters or conflation with API-plugin dynamic tool discovery. |
| Validation and offline packaging | WIQD source validation is offline but incomplete for connector/package contents. Default/package validation uploads a ZIP. New `plugin package --offline` is documented for a bounded DevPreview connector/skill-only subset. | Do not run package validation as an offline check. Offline packaging is a candidate for a separately scoped adapter, not proof it accepts the toolkit's numbered starter or that Cowork accepts the package. Existing `ConnectionVault` references are a distinct DevPreview path, not automatic SSO registration. |

### Recommended next implementation boundary

H3 should remain a local exporter, after consumer agreement on H1: read a bound
capture and descriptor, preserve their exact provenance/freshness and write a
new private bounded artifact. Keep consumer-specific auth config IDs and
returned registration settings in separately reviewed mapping inputs rather
than inserting credentials, registration authority or provider assumptions into
the consumer-neutral v1 contract.

An eventual WIQD mapping must distinguish declared endpoint requirements from
the actual consumer registration, report unresolved URI/scope/client/app
relationships explicitly, and never repair them by silently changing deployment
configuration. Two registered identifier URIs are not inherently incompatible;
their presence and scope relationship need resource-owner verification. The
current local settings attestation cannot supply that provider verification.

Before calling H2 operationally qualified, obtain agreement on the intended
consumer surface and pinned WIQD capability, then separately review resource
settings, auth configuration restrictions and consumer app identity. H6 needs a
fresh approved end-to-end attempt with independent registration, package and
consumer outcomes. No historical proof, publication or login authorization is
renewed by this review. A new exporter, adapter, credential workflow or live
journey was not implemented here.

### Sources and confidence

Public documentation retrieved on 2026-11-17:

- [Microsoft: Configure Microsoft Entra SSO authentication](https://learn.microsoft.com/plugins/plugin-authentication-entra-sso).
- [Microsoft: Build a Copilot Cowork plugin for a line-of-business API](https://learn.microsoft.com/copilot/cowork/cowork-connect-lob-api).
- [Microsoft: Access token claims reference](https://learn.microsoft.com/en-us/entra/identity-platform/access-token-claims-reference).
- [Microsoft: Set up custom federated connectors](https://learn.microsoft.com/microsoft-365/copilot/connectors/set-up-custom-federated-connectors).
- [WIQD plugin reference](https://microsoft.github.io/wiqd/getting-started/plugin-reference/).
- [WIQD plugin concepts and offline packaging](https://microsoft.github.io/wiqd/concepts/plugins/).

Local implementation comparison: `src/mcp-auth-registration.js`,
`src/mcp-sso-settings.js`, `src/mcp-auth-wiqd.js` and
`src/recipes/container-apps/runtime.js`. Documentation is contract evidence,
not observed provider behavior. The installed WIQD version and package
acceptance were not tested; the existing historical `guidanceVersion: 0.18.0`
was not rewritten from newer documentation.

## Earlier milestones

Annotation follow-up (#7/#8): observed proxy tool annotations, including explicit
false values and absence, are retained in FCC and plugin metadata under offline
regression coverage. Native APIM's reviewed public contract still has no
annotation setter. Do not infer hints from GET, rewrite historical tool files,
or advertise WIQD/consumer read-only classification as verified. Actual gateway
fidelity and consumer behavior remain separate qualification gates; this adds
no automated WIQD handoff.

Post-registration settings update (#6): the narrow shared-auth preparation now
includes a mandatory review checkpoint with exact portal scope and app-binding
expectations. Separate operator attestation can record completion, but no
provider update/readback, automatic WIQD adapter or consumer readiness is added.
The manual WIQD handoff surfaces pending/attested settings as remaining gates.
This does not close H1/H3 or qualify the historical consumer packages.

2026-11-10 consolidation: the tracker now preserves historical WeatherAPI
standalone v1.29 WIQD package/provisioning and earlier v1.28 starter reports.
They do not resolve the registration URI/resource or token-store allowed-client
gaps and do not establish consumer acceptance. The retained Windows spike's
narrow registration/cleanup report is separate from mainline qualification.
Mainline adds separately approved existing-sign-in verification and a
post-registration identity check within its existing `windows-user-managed`
contract; it does not adopt the spike's alternate session format or transfer
credentials. H1/H3 and the broader WIQD compatibility gates remain open.

2026-10-28 update: [consumer onboarding](consumer-onboarding.md) now provides
a narrow standalone v1.28 agentConnector starter, observed tool-description
file and HTML guide after shared guarded SSO registration/reuse. This is not a
WIQD project, full H1 contract, package, publication or qualified consumer.
WIQD still owns project composition and its downstream lifecycle.

2026-10-15 approved scope addition: [shared auth preparation](auth-registration.md)
now exports explicit SSO/OAuth settings and nonsecret FCC/plugin reference data.
This narrow implementation is not H1/H3's endpoint/tool contract and does not
invoke WIQD. A separate public ATK execution adapter initially implemented
reviewed SSO/OAuth registration and unverified result import. Real
Linux/provider qualification and package/runtime compatibility remain unverified.

2026-10-22 update: native Windows **ATK** secretless SSO execution is implemented
as an explicitly reviewed user-managed profile mode. Linux/WSL remains optional
for isolated SSO; custom OAuth execution remains on Linux. This is not a
project-isolated WIQD adapter or the H1 endpoint/tool handoff. The Windows spike
established owner-reported sign-in/no Teams disruption, not completed registration.
See [Windows execution](auth-registration.md#native-windows-sso-user-managed-profile)
for mode selection, shared-profile effects and remaining live qualification.

Subsequent Windows investigation: WIQD 0.18.0 Core offers an account picker and
browser-authentication switch without ATK's unconditional interactive logout.
Its fixed Credential Manager encryption-key namespace is not isolated by HOME
redirection. A supported project-private credential boundary and bounded
registration interface remain prerequisites for a native replacement; no WIQD
cache/token transfer is approved. See
[the investigation](auth-registration.md#native-windows-wiqd-investigation).
The toolkit's Linux fresh packed-consumer test now passes; this is package
portability evidence, not WIQD consumer or live-authentication compatibility.

The narrower user-managed Windows auth handoff is now implemented through
`mcp-auth-wiqd-schema/plan/bundle`. It emits registration review data and
operator-run WIQD command guidance, not the proposed H1 endpoint/tool contract.
It never runs WIQD, edits its project, adopts its credentials or claims
project-isolated authentication. Whole-app provisioning requires separate
operator review. Reference return uses the existing unverified preparation/FCC
path. This does not implement a native automatic registration adapter.

FCC-only clarification (2026-10-15): this optional app/plugin handoff is not a
prerequisite for custom FCC onboarding. Do not create a WIQD agent or app package
to satisfy the ATK action's app-ID requirement. The direct Teams Developer Portal
auth-registration flow remains an alternative to the separate, explicitly
opted-in tenant-only SSO ATK compatibility path. That executor can supply the
unused `AnyApp` validation argument without an agent or later restriction
switch; it does not change this WIQD handoff. FCC form entry stays manual; see
[FCC-only onboarding](federated-connectors.md#fcc-only-route-no-agent-project).

## Boundary

MCP Toolkit owns the MCP endpoint, APIM/Key Vault integration, supported explicit
Entra setup, and guarded discovery/proof/evidence. WIQD owns composing the
endpoint into a Cowork/M365 app package, mapping consumer credential references,
package validation, provisioning and distribution. Shared auth configuration
preparation and its separate execution module now belong here, retaining their
own provider identity, no-replay and phase-review boundary.

The integration should be a versioned data contract, not a dependency on a private
MCP module, a copied infrastructure engine, or a revival of Cowork Plugin Toolkit.
Keep the existing MCP CLI skill for infrastructure work and WIQD's existing
plugin-authoring skill for consumer work.

## Gaps and recommendations

| Gap | Recommended treatment | Acceptance boundary |
| --- | --- | --- |
| Endpoint/tool metadata transfer | MCP Toolkit exports a bounded consumer-neutral descriptor; WIQD maps it to its package | No fabricated tools, silent schema loss or raw recovery archive import |
| `mcpToolDescription` fidelity | The walkthrough explicitly includes the observed definitions even when WIQD allows a URL-only connector | Verify the package-relative file and its contents. This tests static transfer, not whether a particular runtime uses the file or discovers tools dynamically. |
| Entra and credential registration | Investigate current WIQD/platform support; keep MCP service setup separate from consumer OAuth registration | Verify audience/scopes/client relationships and secretless registration explicitly; preserve manual checkpoint if unsupported |
| Validation blind spots | Prefer fixes in upstream WIQD and its existing skill/validation hooks | Report checks skipped for skill-only/connector-only packages; do not imply static validation checks everything |
| Evidence/freshness interpretation | Export observations with timestamps, provenance and limitations, not executable authority | Expired/unverified/unknown/consumed evidence stays labeled and cannot authorize a retry |
| Real consumer compatibility | One separately approved end-to-end journey after offline work | Record MCP, registration, package and Cowork results independently |
| Repeatable import automation | Consider a thin WIQD adapter only after the manual contract is proven useful | Version/capability negotiation; safe writes and existing phase approvals; no duplicate cloud/auth logic |

## Candidate handoff contents

Finalize names and schema only after reviewing existing machine contracts. An MVP
could carry:

- Format version and producer package/build identity.
- Validated MCP endpoint and transport description.
- Explicit authentication requirements and nonsecret resource/scope metadata.
  Do not add default caller identities or silently select an OAuth method.
- Selected tool definitions from an actual observed capture, with bounded
  provenance and observation/expiry information. Treat descriptions/schemas as
  untrusted content, not agent instructions.
- Bounded, distinct evidence statuses and declared unsupported/unverified areas.

Only include metadata necessary for consumption. Nonsecret identifiers and tool
descriptions can still be sensitive: use a caller-selected private output,
review/redaction controls, and synthetic fixtures for committed examples.

The **evidence-recovery ZIP is not the handoff format**. It preserves historical
state and barriers for a different purpose and is explicitly private. Do not
make WIQD deserialize an entire project/history to configure a connector.

## Safety and compatibility gates

The proposed export should be local-only: no sign-in, token acquisition, discovery,
proof or retries. Reuse existing input/path/inventory checks where appropriate.
Use a reviewed output operation with no silent overwrite. Validate version,
inventory/size bounds and integrity; an integrity hash is not an authorization.

Define how stale or incomplete metadata is reported before implementation.
Historical export may be useful, but it must not advertise readiness or cause a
consumer to silently renew a capture. Unsupported schema features must produce
an explicit failure or declared limitation, never a lossy success.

Do not export tokens, secrets, authentication caches, raw tool-call results,
approval tokens or whole receipt histories. Do not transfer account/session state
between tools. Any additional login, OAuth registration, consent, cloud change,
provider call or package distribution needs its own applicable review/approval.

A consumed proof remains consumed even if the endpoint, handoff digest or consumer
changes. A live integration journey requires a genuinely new reviewed purpose;
existing Tavily ordinary/dedicated attempts cannot become convenience retries.

## Implementation sequence

This is the original design sequence. For current status and work order, see
the [integration tracker](progress-tracker.md#next-work-mcp-toolkit-to-wiqd).

1. **H1: contract review.** Inspect capabilities, discovery/configuration/history
   readers and public package boundaries. Agree the minimal schema and threat/
   privacy constraints. Add no new root API just for expedience.
2. **H2: auth compatibility investigation.** Reconcile WIQD's current connector
   registration guidance with Microsoft Learn's Entra SSO/token-store guidance.
   The lack of a particular manifest enum alone does not establish that every
   secretless OAuth registration path is unsupported. Do not introduce client
   secrets or DCR as an assumed fix.
3. **H3/H4: offline export and synthetic recipe.** Once implementation scope is
   approved, use the same existing CLI engine and document consumption via
   WIQD's supported commands and existing skills. Do not maintain a third skill
   orchestrator by default.
4. **H5: upstream fixes.** Confirm current WIQD behavior; propose focused metadata,
   diagnostics or validation fixes there. Filing issues/PRs is a separate action,
   not authorized by this design note.
5. **H6: bounded live acceptance.** After offline checks, request exact identity,
   resource, phase and cost approvals. Select one supported scenario and retain
   separate layer outcomes, including actual Cowork behavior.
6. **H7: extension decision.** Only add a WIQD extension if repeated usage needs
   deterministic import, compatibility checks or validation hooks. Prefer
   contributing broadly useful behavior upstream. A separate adapter should
   invoke supported public surfaces, remain optional, and own no deployment or
   credential logic.

Offline tests should cover unsupported versions, malformed/oversized input,
tampering, path traversal/overwrite, sensitive data exclusion, stale/unknown
evidence, tool schema fidelity and network/auth denial. WIQD-side checks should
cover tool-description packaging, unresolved credential references and truthful
validation-layer reporting.

## Documentation reviewed and remaining uncertainty

Reviewed on 2026-10-14:

- [WIQD plugin model](https://microsoft.github.io/wiqd/concepts/plugins/).
- [WIQD build-a-plugin workflow](https://microsoft.github.io/wiqd/getting-started/build-a-plugin/).
- [WIQD plugin reference](https://microsoft.github.io/wiqd/getting-started/plugin-reference/).
- Authoritative platform references to recheck during H2:
  [Cowork plugin development](https://learn.microsoft.com/en-us/microsoft-365/copilot/cowork/cowork-plugin-development),
  [plugin authentication](https://learn.microsoft.com/en-us/microsoft-365/copilot/extensibility/plugin-authentication),
  [Entra SSO](https://learn.microsoft.com/en-us/microsoft-365/copilot/extensibility/plugin-authentication-entra-sso).

WIQD documents skill-only/connector-only composition and guided Copilot CLI
authoring. Its reference warns that Cowork requires tool descriptions despite
URL-only schema support; static validation primarily covers the declarative-agent
surface. It also describes credential references rather than backend provisioning.
These observations justify the ownership split, not a claim of completed runtime
interoperability. Documentation and installed versions can diverge; recheck before
coding an adapter or executing a live journey.
