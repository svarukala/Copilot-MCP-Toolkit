# Shared authentication registration

[Consumer onboarding](consumer-onboarding.md) now drives these same exact
execution phases for FCC and plugin, reuses existing references, imports bound
results and exports a local HTML guide. It adds no provider, cache strategy or
registration retry and does not broaden the phase approvals below.

The toolkit prepares **secretless Entra SSO** and **custom OAuth** registration
metadata for FCC and plugin consumers. The preparation/handoff commands remain
local-only: no network, provider CLI, secret resolution or account changes.
Separate execution commands implement approval-bound ATK sign-in and registration.
**Native Windows secretless Entra SSO** is available through an explicit
user-managed profile mode; Linux/WSL is optional for isolated SSO and remains
required for custom OAuth execution. Windows is not a private-cache fallback:
its shared-profile effects require review. Offline checks use synthetic providers;
the complete native Windows registration flow remains **live-unqualified**.
macOS execution is unsupported.

This is not the universal H1 endpoint/tool export or a WIQD integration. WIQD
still owns plugin composition, packaging, validation and distribution. Custom
FCC submission remains a human operation in the Microsoft 365 admin center.

## FCC without an agent

For an FCC-only request, use the direct manual SSO/OAuth registration portal and
the FCC copy/paste handoff. No WIQD project, declarative agent or app package is
required. Do not scaffold an agent to obtain a consumer app ID.

The existing Entra resource application's client ID is distinct from a
Teams/M365 consumer app ID and from the opaque SSO registration ID. The
[documented SSO portal](https://learn.microsoft.com/en-us/microsoft-365/copilot/extensibility/plugin-authentication-entra-sso#use-the-teams-developer-portal)
supports `Any Teams app` without a final Teams app ID, subject to explicit review
of the broader app restriction. This is not permission to broaden an existing
registration or create a new one without approval.

The reviewed ATK action still requires an app ID. Its `APP_ID_MISSING` gap and
the version-1 preparation content remain unchanged for compatibility; they
describe that action, not the direct portal/FCC prerequisites. A direct
`mcp-fcc-plan` can use the actual SSO reference and Application ID URI without a
shared preparation bundle, WIQD project or consumer app ID.

The separate ATK executor now offers the explicit, bounded compatibility option
below for tenant-only SSO with `AnyApp`. It does not change the historical
preparation format, create an app, or require a later portal restriction change.

## Local workflow

New preparations include `handoffVersion: 3`: a distinct post-registration
`settingsReview` checkpoint in addition to route-specific guidance and a
**Portal OAuth scope (fully qualified)** field shared with FCC preparation.
For a short permission `access_as_user`, use the supplied registered Application
ID URI followed by `/access_as_user` in the portal. Keep the runtime's short
`scp` check unchanged. The registration reference URI takes precedence over
the descriptor URI; a missing registration URI now leaves the portal field
missing rather than substituting the descriptor URI. Neither is independently
verified by local preparation. Missing or malformed values are not guessed.
Previously written version-1 and version-2 preparations still verify against
their original rendering and digest.

If `AADSTS650053` says the custom permission was requested on Microsoft Graph,
check the portal Scope resource first. A scope-only correction does not require
Graph permissions, another app, an image rebuild or another provider proof.
Other `invalid_client` errors require their own diagnosis. Never provide tokens,
authorization codes, secrets or a full callback URL for troubleshooting.

### Post-registration settings completion

ATK creation can return a reference while the portal Scope is incomplete.
The reviewed MicrosoftEntra creation action omits scopes; another creation
`scope` argument is not a fix. The toolkit has no supported settings update or
readback adapter. Use the existing registration in Teams Developer Portal,
with separate approval for any changes. Do not register again, change app/tenant
restrictions or replay a consumed creation attempt.

The plan's `settingsReview.expected` lists the exact reference, actual registered
Application ID URI, fully qualified portal scope, endpoint/base URL, resource
client ID, tenant, target audience, applicable apps and app ID. Permission casing
is preserved: `Weather.Read` in a runtime `scp` claim is different from the portal
scope `api://auth-synthetic/22222222-2222-4222-8222-222222222222/Weather.Read`.
When importing `source.registrationResultFile`, the actual result URI takes
precedence over the descriptor URI; a different endpoint audience remains its
own configuration gate.

Settings remain `pending` until an owner explicitly reports a matching review.
To record that report, create a **new private** attestation file. Its schema is
available at `$defs.settingsAttestation` in `mcp-auth-registration-schema`.
This synthetic example is a shape, not evidence to copy or submit:

```json
{
  "schemaVersion": 1,
  "kind": "mcp-sso-settings-attestation",
  "evidence": "operator-attestation",
  "reviewedAt": "2026-01-02T03:04:05Z",
  "settings": {
    "registrationId": "+synthetic/reference==",
    "applicationIdUri": "api://auth-synthetic/22222222-2222-4222-8222-222222222222",
    "portalScope": "api://auth-synthetic/22222222-2222-4222-8222-222222222222/Weather.Read",
    "endpoint": "https://synthetic.example.com/mcp",
    "resourceClientId": "22222222-2222-4222-8222-222222222222",
    "tenantId": "11111111-1111-4111-8111-111111111111",
    "targetAudience": "HomeTenant",
    "applicableToApps": "SpecificApp",
    "appId": "33333333-3333-4333-8333-333333333333"
  }
}
```

In a new copy of the registration config, add
`source.settingsAttestationFile: "settings-attestation.json"` alongside the
descriptor and either the original result file or the existing explicit
reference. Paths are relative to that config. Review `mcp-auth-registration-plan`
and write a **new** bundle using its exact approval. Missing/contradictory fields,
short scopes, changed casing or restrictions fail explicitly. `appId: null` is
allowed only when the expected AnyApp registration has no app binding. Do not
infer attestation from generated expected values or an earlier creation approval.

The new bundle reports `operator-attested`, **not provider-verified**:
`providerReadback` remains `not-performed`. Attestation timestamps describe
operator-reported history, not current platform validity. Changing the evidence
invalidates the export approval. Original registration results and earlier
preparations are never rewritten: `created-unverified`, `provided-unverified`
and `evidence.settings: "not-verified"` retain their original meaning.

FCC, consumer HTML/JSON and the manual WIQD handoff surface this checkpoint.
Without an attestation, local drafts remain possible but explicitly unverified.
The terminal wizard offers stop or draft-only export, never a consumer-ready
success. To add evidence after pausing, preserve that session and use explicit
plan/bundle commands with new inputs/outputs; changing its saved inputs is rejected.
Consent, endpoint compatibility, static package validation and actual consumer
acceptance remain separate even after attestation. An app/auth-configuration
lookup 404 (`M365AppNotFoundError`) is a separate finding from an incomplete
Scope; no causal connection or successful post-correction consumer test is implied.

### Prepare and export

Use an existing private workspace containing a toolkit-generated or referenced
`server/mcp-server.json` descriptor. No installed-code directory, credentials,
authentication cache or recovery archive belongs in that workspace's handoff.
All paths below are examples; use your actual private paths.

```powershell
copilot-mcp mcp-auth-registration-schema --json
copilot-mcp mcp-auth-registration-plan --workspace-root C:\private\demo --config C:\private\demo\registration.json --output C:\private\demo\auth-prepared.json --json --summary
```

Review the complete plan and exact operator, tenant, endpoint, scopes,
restrictions, client ID, credential mode and any existing reference. Then use
the returned top-level `approvalToken`:

```powershell
copilot-mcp mcp-auth-registration-bundle --workspace-root C:\private\demo --config C:\private\demo\registration.json --output C:\private\demo\auth-prepared.json --approve "EXACT_CURRENT_PLAN_TOKEN" --json
```

This approval permits only a **new local JSON file**. It binds the full input
(including the expected operator), descriptor, package build and destination.
Changes require a fresh plan. Publication is exclusive, with readback and no
overwrite. The expected operator account is excluded from the saved bundle; the
declared registration tenant is included. Neither is authenticated by preparation.

`examples/auth-registration/sso.json` pairs with
`examples/fcc/existing-literature-entra.json`. The OAuth example pairs with an
`existing-mcp` definition whose inbound type is `oauth`. Both examples omit
`appId` deliberately: only an actual intended M365 app ID should be supplied.
These are synthetic examples, never live identity choices.

Values must be literal reviewed metadata. ATK environment-variable expressions
are rejected rather than exported for later ambient interpolation.

## Explicit authentication inputs

| Input | Entra SSO | Custom OAuth |
| --- | --- | --- |
| Resource/provider client | Read from exact Entra descriptor | Required `clientId`; never inferred from endpoint |
| Tenant/operator | Explicit expected M365 registration tenant/account; SSO tenant must match descriptor | Explicit expected M365 registration tenant/account, not a guessed external issuer tenant |
| Restrictions | Required `HomeTenant`/`AnyTenant` and `SpecificApp`/`AnyApp` | Same; never silently broadened |
| M365 app ID | Optional for draft; required by reviewed ATK action, even for `AnyApp` | Same |
| Scopes | Retained from descriptor for separate resource/preauthorization review | Required unique scope array; exact order preserved, comma/whitespace inside a scope rejected |
| Provider endpoints | Not discovered or inferred | Explicit HTTPS authorization/token and optional refresh URLs without credentials, query or fragment |
| Credential | No client secret | `credential: {"type":"none"}` requires PKCE, or a versioned Key Vault reference |
| Existing reference | `reference.registrationId` plus generated `reference.applicationIdUri` | `reference.registrationId` |

For a confidential OAuth client, the only admitted credential shape is:

```json
{
  "type": "key-vault-reference",
  "secretIdentifier": "https://synthetic-vault.vault.azure.net/secrets/oauth-client/0123456789abcdef0123456789abcdef"
}
```

The version pins the selected secret metadata for separately reviewed execution.
The preparation module **does not fetch it** and emits no runnable action for that
case. Do not paste the reference into a portal's client-secret field. An
authorized owner must supply any actual secret through an approved secure
provider/portal UI. APIM's existing versionless backend-key contract is unchanged.

## Output and consumer handoff

- `manualSetup.fields` contains labeled portal values, including redirect,
  client IDs, restrictions, scopes and opaque registration references. Missing
  values are `null`, not invented placeholders.
- `providerPreparation.action` describes the reviewed public ATK
  `oauth/register` action for SSO or secretless PKCE OAuth when an app ID is
  supplied. It is review data, not a lifecycle to execute automatically.
  It is `null` when an app ID is missing, a secret needs resolution, or an
  existing reference was supplied. Never create again merely to import a reference.
- `consumers.fcc.authentication` and `consumers.plugin.authentication` carry the
  same nonsecret method/reference. The plugin view is **mapping-required**, not
  a WIQD command input or Microsoft manifest.
- `registrationReference.status` is `missing` or `provided-unverified`.
  No `created`, settings-verified or consumer-ready result is fabricated.
  `readiness.status` remains `blocked`; preparation does not establish execution
  or consumer readiness.

Version-1 preparation artifacts retain their historical
`REGISTRATION_EXECUTION_UNIMPLEMENTED`, `PROVIDER_ISOLATION_UNQUALIFIED` and
`SECRET_RESOLUTION_UNIMPLEMENTED` gap identifiers/wording to preserve canonical
content and previously saved hashes. They describe that preparer's limits, not
the capabilities of the separate executor. Read
`capabilities.authRegistrationExecution` and an execution plan for those.

After manual registration, copy the actual ID unchanged into the private input's
`registration.reference`; include the generated Application ID URI for SSO.
Review a new output at a new destination. Opaque IDs preserve `+`, `/`, `=`
padding and other admitted punctuation; an ID is not an app ID or a secret.

FCC input can select this saved artifact:

```json
{
  "source": {
    "descriptorFile": "server/mcp-server.json",
    "authenticationBundleFile": "auth-prepared-with-reference.json"
  },
  "authentication": { "type": "entra-sso" }
}
```

This fragment belongs in a complete `mcp-fcc-schema` input. The FCC planner
validates the preparation's version, complete content, digest and **exact source
descriptor**, rejects conflicting explicit references, and binds the imported
file/digest into its approval. `manualSetup.sharedRegistration` retains the
additional form fields and unverified status. Import is not authentication,
settings verification or consent. The ordinary FCC discovery, audience and
token-store client checks still apply. OAuth discovery/capture import remains
unsupported; a registration reference cannot remove that gap.

## Separate execution workflow

### Native Windows SSO: user-managed profile

Select this mode when the operator accepts normal Windows ATK authentication,
rather than requiring project-isolated credentials. The initial 2026-10-22 spike
established owner-reported account selection and continued Teams operation.
It did not complete an SSO registration or establish private Credential Manager/
broker storage. Later historical reports are preserved below with their scope;
the implementation below is separate from that initial sign-in experiment.

Use Node.js 22+, an existing reviewed ATK **1.1.17** installation, a real Windows
terminal and a private workspace with appropriate Windows ACLs. No WSL, Docker,
provider installation or shared Azure CLI change is required. Supply the normal
Windows ATK package directory, not its `.cmd` shim:

```json
{
  "schemaVersion": 1,
  "registrationConfig": "registration.json",
  "providerRoot": "C:\\tools\\atk\\node_modules\\@microsoft\\m365agentstoolkit-cli",
  "authenticationMode": "windows-user-managed",
  "sharedProfileReviewed": true
}
```

[The example](../examples/auth-registration/windows-sso-execution.json) is
synthetic; the provider must already exist. `registration.json` is the existing
preparation input with the explicit operator/tenant, matching Entra MCP
descriptor, restrictions and intended app ID (or the separately reviewed AnyApp
compatibility option below). Existing references never authorize recreation.
This mode supports **secretless Entra SSO only**; PKCE/custom OAuth, secret
references and Azure secret-identity projects are not admitted on Windows.

`sharedProfileReviewed: true` is an explicit review of these effects, not a
toolkit attestation:

- ATK uses the normal Windows user profile, Credential Manager and potentially
  its native broker. Folder redirection does not isolate them.
- The provider's login may replace its previous ATK sign-in. The operator chooses
  the account and organization in the real sign-in UI; the toolkit does not
  automate that selection or promise no effect on other applications.
- Provider-owned caches/logs may persist in the normal profile. The toolkit
  never reads token-cache contents, copies credentials, clears Credential Manager,
  runs an extra logout, or removes shared caches/logs during close.
- Toolkit job files are disk-backed inside the selected session, inherit the
  workspace ACLs and are not a tmpfs or credential-isolation boundary.

The mode, profile metadata, provider entry hashes, expected identity and all
registration choices are approval-bound. Explicit `linux-isolated`, or omission
of `authenticationMode`, preserves the historical Linux path. No automatic
platform fallback or conversion of an existing session occurs.

```powershell
copilot-mcp mcp-auth-execution-plan --workspace-root C:\private\demo --project C:\private\demo\windows-sso --config C:\private\demo\execution.json --phase initialize --json --summary
copilot-mcp mcp-auth-execute --workspace-root C:\private\demo --project C:\private\demo\windows-sso --config C:\private\demo\execution.json --phase initialize --approve "EXACT_CURRENT_PHASE_TOKEN" --allow-provider --json
```

Use the phase/effect-flag table below, each with a new plan and separate approval.
After `initialize`, choose either `login` or Windows-only `verify`; neither
automatically falls back to the other. `verify` inspects an existing sign-in
without explicitly invoking login/logout, but account inspection can refresh
credentials, access the network or require reauthentication. It requires both
`--allow-provider` and `--allow-network`, not `--interactive`. Stop on unexpected
account, tenant, consent or device-enrollment UI; never automate that choice.
`login` uses the normal Windows browser/broker and
requires a real terminal. The account check reads public `atk auth list m365`
output and only `.fx/account/tenantId.cache.appStudio` selected-tenant metadata;
it does not attest the token issuer. Registration requires `--confirm-identity`
after human review, rechecks the same account/tenant before and after dispatch,
and reserves the same
cross-mode target before one dispatch. Switching OS/mode, output, session or
app-validation options cannot reopen a consumed registration.

Both identity choices share the historical `login-attempt.json`/`login.json`
one-shot gate and 15-minute review window. A verification attempt additionally
records `phase: verify`, surfaced as `identityPhase: verify` in local status.
A failed/unknown verification reports `verification-unknown`; it never silently
logs in or retries. Existing login journals keep their original shape. If the
post-registration identity changes or cannot be checked, no success receipt is
written and the dispatched target remains `registration-unknown-consumed`.
Reconcile service state rather than attempting registration again.

Windows process invocation uses the selected Node executable and public CLI
entry directly, without a `.cmd` shell, POSIX signals or detached process group.
Cancellation targets only the owned CLI PID/tree through Windows `taskkill`.
Both termination completion and the CLI close event must be confirmed. On an
unconfirmed outcome, retain the project lock, runtime and per-user profile lock
until the owned process tree has been reconciled; never retry registration.
Normal exit does not kill a possibly reused PID.

A per-user coordination file at
`%LOCALAPPDATA%\CopilotMcpToolkit\atk-windows-operation.lock` prevents concurrent
toolkit login/verify/register phases using the same profile. It contains only ownership/
process metadata, not credentials. It is released after confirmed completion,
but stale/unconfirmed locks are not automatically removed. External ATK commands
are outside this lock: do not run them concurrently. Closing a session removes
only that session's owned job directory and retains evidence/reservations;
**it does not sign the user out or reset shared authentication**.

#### Historical Windows spike and residual review

The retained Windows spike reports a separately approved 2026-10-22
verify/register/close journey using an alternate executor: existing-account
verification, one HomeTenant/AnyApp SSO registration, matching post-dispatch
identity, a `created-unverified` receipt, repeat-plan refusal and owned-job cleanup.
The owner reported continued Teams use without another sign-in. Service-side
restrictions, endpoint configuration, other applications, restart behavior and
consumer execution were not verified. These are historical source-worktree
reports, **not revalidated during the 2026-11-10 consolidation** and not live
qualification of the current integrated executor.

The spike's initial verification stopped before provider dispatch because its
nested owner metadata comparison was key-order-sensitive. Its report records
a structural-comparison correction and fresh approval before proceeding, not
a registration retry. The alternate `executionMode: windows-user` session
format is not the mainline contract: do not rewrite old receipts or adopt their
credentials into a new session. Mainline retains `authenticationMode:
windows-user-managed`, `sharedProfileReviewed`, its original session kind,
per-user lock and confirmed process-tree termination rules.

The source investigation used ATK 1.1.17 package metadata and source-map code,
not credential-store contents. Its reusable findings and unresolved questions:

| Shipped source-map location | Historical source observation | Remaining qualification |
| --- | --- | --- |
| `src/commands/models/accountLoginM365.ts:24-27` | Login calls `M365TokenProvider.signout()` first | Effects on other existing sessions |
| `src/commonlib/codeFlowLogin.ts:392-413` | Broker/nonbroker signout paths clear ATK account/cache selection | Cross-client broker propagation |
| `src/commonlib/m365Login.ts:56-66` | Windows attempts `NativeBrokerPlugin` configuration | Whether a particular login actually uses the broker |
| `src/commonlib/cacheAccess.ts:20-21,79-99` | Fixed Credential Manager service `Microsoft 365 Agents Toolkit` | Folder redirection is not a private namespace |
| `src/commonlib/common/constant.ts:55` | M365 cache name `appStudio` | Sharing with a specific extension/version |

For any separately approved disruption study, record before/immediately-after/
ordinary-restart observations for ATK/its extension, VS Code Microsoft sign-in,
Azure CLI cached selection, and browser M365/Teams/Office read-only operations.
Missing baselines or untested surfaces remain unknown. Cached Azure selection
does not attest working tokens; an Azure access check needs its own review.
Do not use `atk auth list` as a passive baseline, force sign-outs, clear caches,
or copy credentials as experimental cleanup. Account replacement is an effect,
not by itself credential corruption. Report "no disruption observed in the tested
surfaces," never universal safety or isolation. Real identities, raw logs,
challenges and private receipts stay outside this repository.

### User-managed WIQD Windows handoff

This optional route is for a separately requested existing WIQD app/plugin
workflow, not FCC-only onboarding. MCP Toolkit prepares nonsecret
registration data; the operator runs WIQD's normal sign-in and provisioning
workflow, then returns only the registration reference. WIQD owns its normal
user-profile credentials. The toolkit neither reads those credentials nor claims
to isolate WIQD's profile. No WSL, Linux, copied cache or new authentication
system is needed for this handoff.

Create a private configuration matching `mcp-auth-wiqd-schema`:

```json
{
  "schemaVersion": 1,
  "registrationConfig": "registration.json",
  "wiqdProject": "existing-wiqd-project",
  "environment": "dev"
}
```

The registration input is the existing `mcp-auth-registration-schema` contract.
The WIQD directory must already exist in the selected private workspace. The
toolkit does not create a dummy app, inspect the project's contents, or infer its
app ID. The handoff output must be outside that WIQD project to avoid adding or
changing its files. `examples/auth-registration/wiqd-handoff.json` is synthetic guidance.

```powershell
copilot-mcp mcp-auth-wiqd-plan --workspace-root C:\private\demo --config C:\private\demo\wiqd-handoff.json --output C:\private\demo\wiqd-review.json --json --summary
copilot-mcp mcp-auth-wiqd-bundle --workspace-root C:\private\demo --config C:\private\demo\wiqd-handoff.json --output C:\private\demo\wiqd-review.json --approve "EXACT_CURRENT_PLAN_TOKEN" --json
```

That approval writes **one new JSON handoff only**, binding the selected
registration inputs, operator, target project/environment, build and destination.
It does not approve any provider command. The handoff contains argument arrays
and quoted PowerShell commands for version, capability checks, interactive login, validation and
provisioning, plus the exact `oauth/register` action and return-field mapping.
The JSON handoff is not itself a WIQD input file or a provisioning lifecycle.

The operator must merge the action through WIQD's supported authoring workflow
into both lifecycle files, preserving existing actions/references. Verify the
actual app ID and restrictions; never silently change `SpecificApp` to `AnyApp`.
The guidance targets WIQD 1.4.0, not an inspected installation. Check plugin
help first. Stop if the required capabilities are unavailable. Run
`wiqd plugin validate --mode source` for the selected project/environment;
omitting the mode can upload a package. Source validation is not package validation.
Run sign-in from a real terminal and verify the actual account/tenant. Then
**review every effect in the whole
provisioning lifecycle** before `wiqd plugin provision`. This may create/update/publish app
resources beyond the registration: the toolkit does not certify or authorize
those effects, bypass EULA/consent gates or orchestrate execution.

SSO and secretless OAuth PKCE receive review actions when a real app ID is
provided. Missing app IDs, confidential-client secret resolution, or an existing
reference suppress all provider commands. Existing references must not trigger
recreation. Failed/unknown attempts require provider reconciliation, not reruns.

After successful operator-run registration, copy only `MCP_AUTH_REGISTRATION_ID`
and, for SSO, `MCP_AUTH_APPLICATION_ID_URI` into `registration.reference` in a
new registration-input file. Use the existing preparation plan/bundle commands
with a fresh output, then import that preparation into FCC through
`source.authenticationBundleFile`. Opaque punctuation/padding is preserved.
Do not import the WIQD handoff directly as an authentication bundle, and do not
copy whole environment files, tokens or raw logs.

References remain `provided-unverified`; settings, consent and actual consumer
execution remain separate. Historical version-1 preparation content is unchanged.
The Linux executor below remains an independent, separately approved option.

### Windows-first isolation check

On 2026-10-15, the user requested a Windows-first attempt before Linux fallback.
A non-authenticating child-process probe redirected HOME, USERPROFILE, APPDATA
and LOCALAPPDATA. Node reported the redirected home, but the child's Windows
security principal was unchanged. No credential store, token cache, account list
or sign-in was accessed by this probe.

Inspection of installed ATK 1.1.17 confirmed:

- `m365Login.ts` configures `NativeBrokerPlugin` on Windows. Its installed module
  resolved successfully; this is not a claim that a live broker was exercised.
- `cacheAccess.ts` uses the fixed Credential Manager service
  `Microsoft 365 Agents Toolkit` with the cache name as its key account. The
  installed keytar module resolved successfully. Redirected folders do not
  establish a separate Windows credential-store boundary.
- `accountLoginM365.ts` signs out before login and exposes a tenant selector,
  not an isolation selector. No supported control to isolate both broker and
  credential-store access was found in the inspected implementation.

**The same-Windows-user folder-redirection approach did not pass the isolation
precheck.** ATK login was deliberately not attempted to discover its impact on
real credentials. This does not prove Windows isolation is impossible: a
separate Windows VM/Sandbox or OS identity is a different approach that needs
its own qualification. Windows Sandbox was not available in the inspected
environment; no Windows feature, account or VM was created.

The fallback check used an existing WSL 2 Ubuntu environment and a private,
checksum-verified official Node.js 22.23.3 binary, without changing system Node
or loading a user shell profile. Seven focused offline provider checks passed,
including actual Linux tmpfs creation, permission rejection and cleanup.
The other checks used synthetic subprocesses/account output, not real ATK login.
This is not full Linux packed-consumer or live provider qualification.

Node, ATK and a Linux browser were not found on the initial clean system paths;
that does not enumerate user-managed installations. Public npm metadata
retrieval for the pinned ATK version failed TLS negotiation in both PowerShell
and Node. Certificate validation was not disabled, and no alternate provider
version was installed. The temporary Node tooling was removed after the check.
The following continuation resolved the package-access/setup issue without
weakening TLS verification.

### WSL fallback continuation

Public registry access succeeded from the selected WSL environment. Official
Node 22.23.3 (checksum verified) and ATK 1.1.17 were installed in a separate
private session tooling directory. Installation used fresh npm configuration
paths, a private cache, the public registry and `--ignore-scripts`; no global
Node/npm configuration, shared authentication cache or provider source was
changed. These tools are local session prerequisites, not repository dependencies.

The real installed ATK `--help` entry point completed under the adapter's private
tmpfs/environment with networking denied by the probe. The probe admitted only
ATK's inspected read-only machine-ID shell command; it did not stub provider
results or allow other subprocess commands. No account cache was created, and
the owned tmpfs runtime was removed and its absence checked.

That probe also identified a nonessential startup request:
`GET https://default.exp-tas.com/vscode/ab`. ATK initializes its experimentation
service even with `--telemetry false`; the service supplies a machine-derived
client identifier and CLI metadata. The request was blocked before network
dispatch in the probe. A zero-request expectation was therefore incorrect:
successful offline startup here means the CLI operated with that known request
blocked, **not** that unmodified ATK never attempts networking. Login/register
plans and their stderr summaries now disclose this additional provider effect.
No supported opt-out was found in the inspected experimentation initializer.
The test's network guard is not a production egress firewall.

A separate synthetic Linux loopback server was reachable from Windows at
`127.0.0.1`; the unique response marker matched and the server then exited.
This checks WSL localhost forwarding, not Microsoft sign-in or browser policy.
It allows a Windows browser to be considered for the callback rather than
requiring a second browser installation inside Linux. Recheck the route on the
actual host before use; never assume all WSL/network modes support it.

The inspected ATK `open` dependency has a WSL-specific browser-launch path
through Windows PowerShell. `BROWSER=/bin/true` does **not** guarantee suppression
of that path. Login approval now explicitly discloses that ATK may open the
Windows default browser. Private ATK token/cache storage does not isolate browser
cookies, browser history or OS logging. The toolkit itself neither records the
authentication URL nor selects a browser account; the operator must review the
actual account/organization before registration. No browser was launched by the
startup or loopback probes.

Private Node/ATK tooling is retained for subsequent separately approved work;
temporary download and probe runtime files are cleaned up. Live browser sign-in,
tenant/account verification and registration remain unperformed and require
their original independent reviews.

At that stage the toolkit retained its Windows execution guard and explicit
Linux fallback. The later native Windows mode above admits explicitly reviewed
normal-profile authentication, not the failed folder-isolation approach.
Neither mode silently starts WSL, installs tooling, copies credentials or retries
a registration on another platform.

### Native Windows WIQD investigation

The installed WIQD 0.18.0 Core backend demonstrates a Windows alternative to
ATK's sign-in behavior: interactive sign-in requests `select_account` and does
not begin with ATK's unconditional sign-out. Its supported
`disableBrokeredAuth` setting selects browser authentication instead of the
native broker. This is evidence for a simpler native Windows user experience,
not evidence that our ATK executor can reuse a WIQD session.

Read-only inspection of the installed Core implementation also found that
tokens live under the provider's home-relative `.wiqd/account` directory, but
the encryption key is retrieved or created through the fixed Credential Manager
service `wiqd`, account `appStudio`. Redirecting HOME and disabling the broker
does not independently scope that key lookup/write. The inspected key-storage
failure path can fall back to unencrypted cache content. No configurable
credential-key namespace was found in that implementation. No credential store
was accessed to make these observations.

Consequently, neither an account picker nor the browser setting alone qualifies
a project-isolated WIQD execution adapter. Do not change the user's shared WIQD
settings, invoke its aggregate login/status/logout, extract its refresh token,
or copy its cache to ATK as a workaround. WIQD status can silently acquire and
persist tokens; it is not an offline isolation probe.

Further inspection identified a distinct, cache-free CI backend using a
caller-supplied delegated refresh token and explicit tenant. It does not use
the interactive backend's shared encryption key, but is not a replacement for
interactive login: WIQD rejects interactive overrides in that mode. Its public
credential-bootstrap command requires a real terminal and deliberate human
confirmation before revealing a new credential. Do not capture that disclosure,
reuse an existing session's token, or manufacture CI credentials to bypass
these requirements. A separately reviewed fresh-credential bootstrap and secure
delivery design would be necessary before using this backend in our executor.

The project-isolated WIQD adapter remains unimplemented pending a supported private credential
boundary and a reviewed registration-only interface covering both MicrosoftEntra
SSO and Custom OAuth. An independent browser/MSAL implementation is another
possible approach, but it still needs supported registration integration; a
successful login alone would not close that gap. This source inspection does
not qualify a WIQD execution adapter. The separate native Windows ATK mode above
retains phase approvals and explicitly does not promise project isolation.

### Linux execution prerequisites and phases

Use a trusted Linux host with Node.js 22+, an existing ATK **1.1.17** installation,
`/dev/shm` backed by tmpfs, and a browser able to reach the Linux loopback callback.
Under WSL, keep an interactive Linux terminal open from initialization through
registration and cleanup. Separate short-lived `wsl --exec` commands do not
keep the distribution running between approval checkpoints: a stopped
distribution loses the tmpfs runtime even though its durable session metadata
still says initialized. Do not restore credentials or reuse a lost runtime.
Retain the old journals and review a fresh session; any dispatched registration
remains consumed regardless of a WSL restart.
The browser can be on Linux or on Windows through separately verified WSL
localhost forwarding. This is not support for arbitrary remote callbacks.
No installation, Docker startup, browser automation or cache transfer
is performed by the toolkit. Select a real intended M365 app ID unless using
the explicit tenant-only SSO compatibility option below. `SpecificApp` always
requires a real intended app ID; the toolkit never creates a dummy app.

Keep the session workspace private and durable, separate from installed code.
`examples/auth-registration/execution.json` shows the additional configuration:

```json
{
  "schemaVersion": 1,
  "registrationConfig": "registration.json",
  "providerRoot": "/opt/atk/node_modules/@microsoft/m365agentstoolkit-cli"
}
```

The provider path is an example, not an installation instruction. Config-relative
`registrationConfig` selects the complete local preparation input without an
existing reference/result. Confidential OAuth also needs `secretIdentityProject`
pointing to an **already selected private toolkit Azure identity** in the same
workspace, matching the explicit tenant/account and subscription selection.
This executor neither signs into Azure nor changes its selected account.

#### Optional tenant-only SSO AnyApp compatibility

Set `allowAnyAppValidationPlaceholder: true` in the execution configuration
only after explicitly selecting `registration.type: "entra-sso"`,
`targetAudience: "HomeTenant"` and `applicableToApps: "AnyApp"` in the registration
input. Omit `registration.appId`. The option defaults to disabled; without it,
the previous missing-app-ID gate remains. It is rejected for `SpecificApp`,
`AnyTenant`, custom OAuth or any supplied app ID.

For pinned ATK 1.1.17 only, the executor passes the reserved UUID
`00000000-0000-4000-8000-000000000000` solely to satisfy the provider's local
validation. The source-reviewed `AnyApp` mapping sends an empty `m365AppId` to
the registration service. This value is **not an app identity or an app
restriction**. It is never inserted into the user's registration input and must
not be supplied as a real app ID. There is no initial `SpecificApp` registration,
new Teams app, WIQD project or later manual switch to `AnyApp`.

Initialize, login and register plans and stderr summaries disclose the
restriction and placeholder. Close remains a separately approved cleanup phase.
The opt-in is bound to the configuration, session and exact phase approval.
Attempts/results retain `providerCompatibility` separately from the unmodified
registration request. The no-replay target deliberately ignores an `AnyApp`
app ID, as before: switching to a supplied ID or disabling the option cannot
reopen a consumed target. Missing or changed receipt disclosure is rejected.

This compatibility check alone does not enable native Windows execution, qualify
live ATK/token-store behavior, or approve login/registration. Source inspection
establishes the intended omission; synthetic tests are not an observed provider
request. The selected mode's review, identity checks and separate phase approvals
remain mandatory. Version-1 preparation and WIQD handoff behavior are unchanged.

On that Linux host, use the following plan pattern, replacing the private paths
and phase. `--project` is a new private session directory, not the MCP server.

```sh
copilot-mcp mcp-auth-execution-schema --json
copilot-mcp mcp-auth-execution-plan --workspace-root /private/demo --project /private/demo/auth-session --config /private/demo/execution.json --phase initialize --json --summary
copilot-mcp mcp-auth-execute --workspace-root /private/demo --project /private/demo/auth-session --config /private/demo/execution.json --phase initialize --approve "EXACT_CURRENT_PHASE_TOKEN" --allow-provider --json
```

Plan and review **each phase independently**, then execute that phase with its
own returned `approvalToken`. Exit 0 on a plan is not permission to proceed:
its `status` must be `planned`, not `blocked`.

| Phase | Required effect flags, in addition to exact `--approve` | Effect |
| --- | --- | --- |
| `initialize` | `--allow-provider` | Create an owner-only tmpfs runtime and durable nonsecret session metadata; no login |
| `login` | `--allow-provider --allow-network --interactive` | Public ATK sign-in to the explicit tenant; may launch the Windows default browser under WSL, or the operator can open its displayed URL with verified access to the Linux callback |
| Windows-only `verify` | `--allow-provider --allow-network` | Inspect an existing normal-profile sign-in instead of `login`; may refresh credentials; no explicit login/logout or automatic fallback |
| `register` | `--allow-provider --allow-network --confirm-identity` | Recheck identity, durably reserve the target, invoke one public `oauth/register` action |
| Confidential `register` | All registration flags plus `--allow-cloud` | Use the selected private Azure identity to retrieve the exact versioned Key Vault secret |
| `close` | `--allow-provider` | Remove only the owned runtime; retain durable receipts, attempts and reservations; config is unnecessary |

The toolkit's login `--interactive` flag requires a human terminal and remains
mandatory. It is different from ATK's guided-command option: the adapter passes
`atk auth login m365 --tenant TENANT --interactive false` while retaining
interactive process I/O. In pinned ATK 1.1.17, guided mode (`true`) removes
non-reserved command options, including `tenant`, before the login handler.
Argument-driven mode (`false`) preserves the explicit tenant and still uses
browser authentication when no account/password environment variables are set.
The adapter excludes those variables and does not switch to password or CI auth.

This distinction was found after ATK printed a successful browser sign-in but
left tenant selection empty. The toolkit correctly refused verification.
The corrected invocation retains the strict selected-tenant check; identity
failures now report the failed account/tenant verification without raw provider
errors. Previous failed login journals stay consumed and cannot be promoted to
success by editing a cache or receipt. A fresh reviewed session is necessary;
the correction alone is not live sign-in or registration qualification.

After login (or Windows verification), review the displayed account and organization against the selected
tenant. The public account output and ATK tenant-selection file are **not token
issuer attestation**. `--confirm-identity` is the operator's separate confirmation,
not an automatically inferred flag. Login review expires after 15 minutes; an
expired/failed login requires a newly reviewed private session, never adoption
of the old cache. An attempted registration cannot be retried in a new session.

The Linux adapter constructs a fresh environment, uses a unique owner-only
tmpfs HOME/job area, makes D-Bus keyring endpoints unreachable, and admits no
Windows broker or ambient provider overrides. It invokes the public CLI, not
private Microsoft drivers or hidden token-store HTTP endpoints. Provider entry
assets and Node version are approval-bound; this is **not a full dependency-tree
or supply-chain attestation**. The host, installed provider and same OS user must
be trusted. Tmpfs is not an OS sandbox or a guarantee against swap/crash dumps;
use appropriate host swap/dump controls for credentials.

For confidential OAuth, a bounded private Azure CLI access-token read is followed
by one bounded HTTPS read of the exact Key Vault secret version. Redirects,
alternate endpoints and automatic retries are refused. The secret response does
not pass through Azure CLI output/logging. The value is passed to ATK only through
its child environment; it is never a toolkit config, argument, result or durable
receipt. Provider job files/logs stay on tmpfs. No physical memory-erasure
guarantee is claimed.

## Results, cleanup and no replay

```sh
copilot-mcp mcp-auth-execution-status --workspace-root /private/demo --project /private/demo/auth-session --json
copilot-mcp mcp-auth-execution-plan --workspace-root /private/demo --project /private/demo/auth-session --phase close --json --summary
```

Status reads local retained metadata only; it does not contact ATK or establish
that the tmpfs runtime survived a restart. Execute the close plan with its exact
token and `--allow-provider` to remove credentials/transient files. Close does
not delete cloud registrations or authorize a retry.

Session journals and workspace `.auth-registration-attempts` reservations are
exclusive and retained. Reservation occurs **before** registration dispatch;
failed, cancelled, malformed-output and unknown attempts remain consumed, even
after renaming a session or registration. Do not discard/move to a fresh
workspace to bypass a reservation. A crash after reservation may require manual
provider reconciliation, not replay. If subprocess termination is unconfirmed,
the operation lock retains its owned process-group PID; preserve both lock and
runtime until that process has been reconciled. No automatic lock recovery or
registration retry exists.

A successful dispatch with strictly parsed output writes `result.json` with
`status: created-unverified`, the opaque registration reference and, for SSO,
the Application ID URI. It does not verify settings, consent, endpoint audience,
FCC readiness or plugin operation. To import it, create a new preparation input
with the same exact registration request/descriptor and this source fragment:

```json
{
  "source": {
    "descriptorFile": "server/mcp-server.json",
    "registrationResultFile": "auth-session/result.json"
  }
}
```

Do not also set `registration.reference`. Plan/write a new preparation output,
then import that through FCC's `source.authenticationBundleFile`. Result digest,
request and descriptor must match; import does not upgrade readiness. Keep
provider session/results private and export only reviewed consumer metadata.

## Provider review and remaining qualification

### Confirmed AnyApp schema/runtime mismatch

On 2026-10-15, read-only inspection confirmed an ATK limitation relevant to
FCC-only registration. The shipped `oauth/register` YAML schema requires only
`name` and `flow` inside `with`, and describes `appId` as effective only for
`SpecificApp`. However, the actual ATK 1.1.17 bundled driver unconditionally
rejects a missing or empty `appId`. Its `AnyApp` request mapping later sends an
empty `m365AppId`; that does not avoid the earlier validation.

The latest public npm release at that check, **1.1.18**, has the same runtime
validation. Its published archive was fetched with normal TLS, verified against
the registry's SHA-512 integrity value, and its source map inspected in memory.
It was not installed or executed. The inspected public upstream source also
retained the unconditional validation. This is not a live provider qualification
or an upgrade of the executor's 1.1.17 pin.

Without the explicit compatibility option above, sign-in alone cannot unblock
ATK registration without a real intended M365/Teams app ID. Do not pass the
resource client ID or a fabricated app identity, patch the provider, invoke its
private driver directly, or create a dummy agent. The approved compatibility
path labels its unused validation argument explicitly and never uses it as a
`SpecificApp` binding. The direct portal route remains available.

Reviewed the public CLI implementation installed as
`@microsoft/m365agentstoolkit-cli` **1.1.17**, including its shipped sourcemap.
This identifies a reviewed contract version, not a verified provider installation
on the eventual execution host. No private provider driver is imported.

The installed implementation requires an `appId` even with `AnyApp`.
`MicrosoftEntra` maps no scopes into registration; separate scope and token-store
preauthorization review is still necessary. `Custom` supports explicit
authorization/token/refresh URLs, comma-separated scopes, PKCE and either
`BasicAuthorizationHeader` or `PostRequestBody`. Explicit `baseUrl` preserves the
selected endpoint without discovering an OpenAPI document.

Provider login signs out the previous ATK account. Its cache implementation uses
a fixed OS credential-store key, and its Windows login may configure a native
broker. Changing HOME/USERPROFILE alone has **not** established isolated
authentication on Windows. The separate Linux adapter addresses those cache
routes without changing Microsoft's code, but actual host/browser/provider
qualification remains outstanding. No Docker startup, VM provisioning or shared
profile sign-in was attempted.

Remaining live gates: qualify the Linux runtime, actual ATK account/output
format and callback; supply the real app and selected identity; review each
effect phase; separately verify registration settings, consent and consumer
behavior. Generic OAuth registration does not implement provider MCP discovery,
token exchange or proof. WIQD mapping, package validation and consumer acceptance
remain separate.

Do not bypass these gates with ambient credentials, hidden token-store REST
calls, monkey-patched Microsoft code or a copied cache.

References:

- [Microsoft Entra SSO](https://learn.microsoft.com/en-us/microsoft-365/copilot/extensibility/plugin-authentication-entra-sso)
- [OAuth authentication](https://learn.microsoft.com/en-us/microsoft-365/copilot/extensibility/plugin-authentication-oauth)
- [ATK oauth/register action](https://aka.ms/teamsfx-actions/oauth-register)
- [Frozen Cowork guarded SSO adapter](https://github.com/svarukala/Cowork-Plugin-Toolkit/blob/b51d6a8645539591bd87f39354883e1bc6a2a7a8/src/sso-registration.js)
