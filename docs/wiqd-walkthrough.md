# From a synthetic MCP handoff to a WIQD connector

The goal is **one** `agentConnectors` entry in a disposable WIQD plugin,
pointing at the same endpoint and tool definition as the
[sample handoff](../examples/mcp/consumer-handoff.json). The Toolkit supplies
data; WIQD owns the connector. There is no WIQD import command, FCC setup,
Toolkit plugin starter or live endpoint in this exercise.

**Evidence:** after the [original writer rehearsal](progress-tracker.md#synthetic-wiqd-handoff-2026-12-18),
the [installed WIQD 1.4.0 checks](wiqd-handoff.md#installed-wiqd-compatibility)
confirmed repeat composition and offline ZIP contents. They did **not**
verify the registration or consumer. Do not substitute `agent add action`:
that separate command attempted to contact the synthetic endpoint.

## 1. Check the inputs

Use a new PowerShell 7.4+ session in the Toolkit checkout, with dependencies
already present, Node 24.15+ and WIQD 1.4.0 with Core and Validate. WIQD
requires separate human acceptance of its terms before product commands.
Work offline with network access disabled. Stop on errors, license or sign-in
prompts or missing options; do not install, log in or substitute a networked command.

```powershell
$ErrorActionPreference = 'Stop'
$PSNativeCommandUseErrorActionPreference = $true
$env:WIQD_TELEMETRY = '0'
$env:WIQD_NO_UPDATE_NOTIFIER = '1'
wiqd --version
wiqd plugin add connector --help
wiqd plugin validate --help
wiqd plugin package --help
node --test .\test\mcp-consumer-handoff.test.js
```

Check for the manual `remote-mcp` options below, explicit source mode and,
for the optional ZIP step, `--offline`. The tests check the fixture's schema,
integrity, stale state and rejection of tampering. They do **not** test WIQD.

This example expired on **2026-01-02 UTC**. It is deliberately historical,
with invented source digests, not a discovery receipt. Only rehearse the
file mapping. Never edit timestamps, recompute a digest to excuse a change,
rediscover tools or replay a proof. A real [reviewed export](consumer-handoff.md)
starts from a matching descriptor and capture and writes the plan's `bundle`,
not the plan. Check freshness again at consumption; stale data is not a
current observation. Treat tool text and schemas as untrusted data.

## 2. Prepare a disposable plugin

Use a small hand-authored WIQD project, not `wiqd plugin create` (which can
require publisher identity). This fixture has no agent, credentials or
provisioning steps. The GUID identifies only the synthetic plugin. Icons are
needed only for the optional packaging step.

```powershell
$project = [IO.Directory]::CreateTempSubdirectory('wiqd-h4-').FullName
$app = Join-Path $project 'appPackage'
New-Item -ItemType Directory -Path $app | Out-Null
'version: v1.11' | Out-File "$project\m365agents.yml" -NoClobber
$manifest = Join-Path $app 'manifest.json'
@'
{
  "$schema": "https://developer.microsoft.com/en-us/json-schemas/teams/v1.31/MicrosoftTeams.schema.json",
  "manifestVersion": "1.31",
  "version": "1.0.0",
  "id": "11111111-1111-4111-8111-111111111111",
  "developer": {
    "name": "Fixture Lab", "websiteUrl": "https://example.com",
    "privacyUrl": "https://example.com/privacy", "termsOfUseUrl": "https://example.com/terms"
  },
  "name": { "short": "Records Lab", "full": "Synthetic Records Lab" },
  "description": { "short": "Offline sample", "full": "Local connector composition exercise." },
  "icons": { "color": "color.png", "outline": "outline.png" },
  "accentColor": "#225588",
  "validDomains": ["mcp.example.com"]
}
'@ | Out-File $manifest -NoClobber
Copy-Item $manifest "$project\before.json"

$sample = Get-Content -Raw .\examples\mcp\consumer-handoff.json | ConvertFrom-Json
@{ tools = $sample.tools } | ConvertTo-Json -Depth 64 | Out-File "$app\records.json" -NoClobber
```

Only `{ "tools": [...] }` belongs in `records.json`. Do not put the handoff,
authorization requirements, approval, or a JSON-RPC envelope in the package.
WIQD stores a file reference, not a translation of every handoff field.
Transport, protocol version, provenance, freshness and readiness remain
outside the connector. Stop and report unsupported fields rather than dropping
them or inferring absent annotation hints.

## 3. Compose twice, then inspect

The fixture's `authentication.resourceClientId` identifies the resource app,
not a credential reference. `resourceIdentifier` plus `/Mcp.Read` describes
the **discovery** scope. The fixture has no [consumer SSO registration](consumer-handoff.md#output-contract)
from which to determine the portal Scope, and `allowedClientIds` omits the
Microsoft Enterprise token-store caller.

Use an invented reference **only** to exercise the manifest shape. For real
use, stop if the existing SSO registration is absent or its tenant, resource,
URI, scope, caller, consent or app binding is unresolved or mismatched.
See the [auth review](wiqd-handoff.md#h2-public-contract-review-2026-11-17).
Explicit `oauth` selects `OAuthPluginVault`; it does not prove SSO. A reference
alone selects `ConnectionVault`, a different contract. Do not fall back to
anonymous, DCR or a backend key.

```powershell
$connector = @(
  'plugin', 'add', 'connector', '--folder', $project, '--kind', 'remote-mcp',
  '--name', 'Fixture Records', '--description', 'Read one synthetic record.',
  '--url', $sample.endpoint.url, '--tool-description', 'records.json',
  '--auth-type', 'oauth', '--auth-reference-id', 'synthetic-sso-reference', '--json'
)
wiqd @connector
$first = (Get-FileHash $manifest).Hash
wiqd @connector
if ((Get-FileHash $manifest).Hash -ne $first) { throw 'Repeat changed the manifest' }
```

The second call should report an existing connector. Verify the files rather
than relying on that message. Run from the same Toolkit checkout:

```powershell
@'
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
const root = process.argv[2];
const json = file => JSON.parse(readFileSync(file, 'utf8'));
const sample = json(join('examples', 'mcp', 'consumer-handoff.json'));
const app = join(root, 'appPackage');
const { agentConnectors, ...rest } = json(join(app, 'manifest.json'));
assert.deepEqual(rest, json(join(root, 'before.json')));
assert.equal(agentConnectors.length, 1);
const remote = agentConnectors[0].toolSource.remoteMcpServer;
assert.equal(remote.mcpServerUrl, sample.endpoint.url);
assert.deepEqual(remote.authorization, { type: 'OAuthPluginVault', referenceId: 'synthetic-sso-reference' });
assert.equal(remote.mcpToolDescription.file, 'records.json');
assert.deepEqual(json(join(app, 'records.json')), { tools: sample.tools });
console.log('One connector; original fields, endpoint, reference and tool definitions match.');
'@ | node --input-type=module - $project
```

Look for `https://mcp.example.com/mcp` and one `read_record` tool. Its input
requires a string `id` and disallows additional properties. `readOnlyHint`
is `true`; `destructiveHint` is explicitly `false`, not missing. These are
advisory hints, not proof of safe execution.

## 4. Keep the checks separate

| Check | What to record |
| --- | --- |
| Local comparison above | One connector after two calls, unchanged unrelated fields and exact tool-file contents. No service contacted. |
| `wiqd plugin validate --mode source --path $project --env local --json` | Checks saved declarative-agent source. On this fixture WIQD 1.4.0 returned `PASSED` with an empty `data.source.files`: zero connector coverage. **Never omit `--mode source`**: default package validation can upload a ZIP. |
| Optional `wiqd plugin package --offline --path $project --output "$project\records.zip" --json` | First supply your own synthetic `color.png` and `outline.png` in `appPackage`. Require a bundled matching schema (here 1.31; the supported subset also includes `devPreview` and supported later numbered versions). If unavailable, record not run; do not switch to online packaging. |
| Real registration, package acceptance and Cowork execution | Not tested. A local file, source result or ZIP cannot establish any of these. |

If a ZIP was built, inspect its **root** `manifest.json` and `records.json`.
The connector's `mcpToolDescription.file` must match the member name exactly,
without an `appPackage/` prefix. Compare the URL, authorization and tool JSON
again; the handoff and `before.json` must not be packaged.
An offline ZIP can contain incorrect but parseable tool JSON. Check it
against the original sample, not just the copy in the project.

For negative checks, use a new disposable copy for each case. Ask for
`missing.json` instead of `records.json`: composition should fail before a
write. Omit the reference while keeping `--auth-type oauth`: expect rejection.
A different nonblank reference may be accepted on the first call but should
fail the comparison. Changing it on a repeat should cause a conflict rather
than replacing the original. Flip `destructiveHint` only in the tool file: the comparison
must fail even if the manifest looks valid. Do not repair the sample or retry
an external action. Discard only the disposable project after inspection.
