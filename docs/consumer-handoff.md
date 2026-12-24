# Consumer-neutral local handoff, version 1

Use this local export when another tool will author the consumer. It requires
neither an FCC config nor a plugin project. It does not run WIQD, create a
manifest, register credentials, publish a package or verify a consumer.

## Export from a private workspace

Run `copilot-mcp mcp-consumer-handoff-schema --json` for the **input** schema.
Select the exact server descriptor and its existing, unmodified `tools/list`
capture. Relative paths resolve from the config file, inside the workspace.
Inspect every tool description, schema, example and identifier for private
data before setting `metadataApprovedForExport` in `export.json`:

```json
{
  "schemaVersion": 1,
  "source": { "descriptorFile": "mcp-server.json", "captureFile": "capture.json" },
  "review": { "metadataApprovedForExport": true }
}
```

```powershell
$root = 'C:\private\demo'
$selection = @('--workspace-root', $root, '--config', "$root\export.json", '--output', "$root\handoff.json", '--json')
copilot-mcp mcp-consumer-handoff-plan @selection --summary
```

Review `bundle` and `metadataFreshness` on stdout. Stale observations are
historical only. To write the exact reviewed JSON to a **new** file in an
existing directory, use the top-level token from that plan:

```powershell
copilot-mcp mcp-consumer-handoff-bundle @selection --approve '<exact approvalToken>'
```

The writer rechecks inputs, build, freshness and destination before publishing
the file without overwrite. Only `bundle` goes into the file, not the approval,
input paths or a freshness verdict that could become outdated. A consumer
must recompute freshness and review its own registration and compatibility.

## Output contract

The internal `consumerHandoffSchema` in `src/mcp-consumer-handoff.js` defines:

| Field | Meaning and limit |
| --- | --- |
| `schemaVersion`, `kind` | Version 1, `mcp-consumer-handoff`; unknown versions fail |
| `producer` | Toolkit package/version/build digest; an assertion, not a signature |
| `endpoint` | Canonical public HTTPS message URL, streamable HTTP, observed supported protocol version |
| `authentication` | Anonymous or explicit Entra tenant/resource/scope/allowed-client requirements, never credentials |
| `observation` | Capture/source-descriptor/tool digests, captured/expiry timestamps, explicitly unattested provenance |
| `tools` | 1-1000 observed definitions; names, titles/descriptions, input/output schemas and annotation hints, including false/absence |
| `readiness` | Always consumer-unverified; execution and proof replay false; required limitations |
| `integrity` | SHA-256 over canonical bounded JSON excluding the entire `integrity` object |

Use the existing `boundedSnapshot` and `metadataDigest` canonicalization, not
pretty-printed JSON bytes. `toolsDigest` hashes `boundedSnapshot({ tools })`,
matching the observed capture container. Total formatted snapshot size is at
most 512 KiB, with the shared depth/node bounds. Unknown envelope/tool fields
and unsupported JSON Schema dialects fail; no silent metadata truncation,
annotation inference or schema conversion is permitted. Nested tool schemas
are data, never executed or dereferenced over the network.

`examples/mcp/consumer-handoff.json` is **synthetic**, with invented digests and
identifiers. The digest checks detect changes, not fraud: anyone can recompute
an unkeyed hash. The validator cannot establish that the referenced observation
occurred or that it belongs to a real endpoint. The exporter validates both
source files and requires the exact descriptor, not merely a matching URL.
Capture receipts, discovery plans, user/account identities and raw results
must not be copied into this contract.

Freshness is computed at validation time, never trusted from an embedded
"fresh" flag. The lifetime is exactly 24 hours, matching `mcpCaptureFreshness`.
Expired metadata remains inspectable as **stale**, without renewal or execution
authority. Future/noncanonical timestamps are rejected. Even valid-age metadata
does not establish authentication, endpoint health or consumer acceptance.

For Entra, `authentication.scope` is the short delegated permission name.
The Toolkit requests `resourceIdentifier + "/" + scope` for **discovery**.
The handoff does not contain the consumer's SSO registration.

For **consumer SSO**, check the [existing registration](auth-registration.md#post-registration-settings-completion).
The portal Scope uses its returned Application ID URI plus `/` and the
exact permission name. If the URI is missing, stop. If it differs from
`resourceIdentifier`, verify both URIs and the permission on the same
resource app before proceeding. Do not substitute the discovery URI or
change the runtime's audience or `scp` checks.

An allowed discovery client does not establish consumer access or consent.
Generic OAuth, credential-reference mapping and provider-specific settings
are outside version 1. Verify these separately rather than inferring them.

## Privacy and export boundary

The closed envelope excludes credentials, tokens, sessions, approval tokens,
cache paths, raw tool-call output and evidence archives. Shared secret-pattern
screening also applies to nested metadata, but **cannot prove arbitrary text is
nonsecret**. Tool descriptions/schema defaults/examples and nonsecret identifiers
can contain confidential content or prompt injection. Treat them as untrusted
data, never instructions. Stop if metadata is sensitive; do not edit a capture
or silently strip fields. Export is CLI-only; no public root API was added.

Preserve consumed proofs regardless of handoff/consumer changes. No
authentication, discovery, retry, secret resolution, cloud mutation or
publication is authorized by validation or by a content digest.
