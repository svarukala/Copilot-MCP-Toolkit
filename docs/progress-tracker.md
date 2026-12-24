# Progress and scenario tracker

Last updated: 2026-12-24.

This is the single progress index for the independent toolkit. Update statuses
with concrete commits/checks as work lands. "Implemented/offline verified" does
not mean deployed, authenticated, provider-compatible or verified in Cowork.
Historical observations are not fresh approvals or independent-runtime evidence.

**Offline queue complete.** Review the [H6 prerequisites](wiqd-handoff.md#h6-gono-go-checklist)
with WIQD before seeking separate approval for a new live scenario. H7 remains deferred.

## H6 offline preparation (2026-12-24)

**Not cleared for live use.** On `9d7b887`, two synthetic Entra configurations
differed only in whether they listed the token-store caller alongside the
discovery client. Both produced a fresh handoff and passed the structural
assertion on one simulated tool call. Neither established consumer access.
The simulated registration URI also differed from the descriptor URI:
the [portal Scope](auth-registration.md#post-registration-settings-completion)
used the registration URI, not the discovery URI.

WIQD 1.4.0 help distinguishes offline source checks, package upload and
Marketplace diagnostics. The [proposed pilot](wiqd-handoff.md#proposed-h6-pilot-for-review)
still needs a confirmed personal-test evidence path and enforceable call
limits. No sign-in, provider call, registration, upload or change to WIQD.

## Orchestration review (2026-12-19)

[ORCH1 #25](https://github.com/svarukala/Copilot-MCP-Toolkit/issues/25):
keep the [existing runners](reusable-validation.md#choose-the-entry-point).
They answer different questions about what the operator authorized.

| Component | Responsibility and boundary |
| --- | --- |
| `mcp-validation.js` (v1) | Check an existing Container Apps deployment's source and reference, record owner checkpoints and report matched receipts. No generation. Each next operation needs its own approval. |
| `mcp-validation-journey.js` (v2/v3) | Plan generation and subsequent phases, check prerequisites, record checkpoints, dispatch the approved child operation and match evidence to the run. Starting the journal alone grants no later phase. |
| `mcp-execution.js` | Drive the v2 journey under one bounded grant. Check the child journal and reserve budgets before dispatch. A clean sign-in pause can resume under the same unexpired grant; a sent proof cannot be replayed. |
| `mcp-interactive-session.js` and `mcp-execution-session.js` | Keep sign-in in memory. Interactive discovery requires a separate terminal decision for proof. Bounded execution instead rechecks the exact proof against its preapproved selection for a single use. |
| `mcp-resume.js` | Inspect project history, freshness and remaining time locally. Bind one continuation to the current phase plan and history, not a new grant or renewed capture. |

Both validators and the CLI now share one decision at seven call sites:
`proofPassed` requires protocol success and, if present, a passing backend
assertion. Callers still distinguish declined, unknown and failed outcomes.
Protocol-only evidence stays separate from assertion and consumer results.

All 33 focused synthetic checks passed on Windows, Node 24.19.0, both before
and after extraction. They covered fresh execution, sign-in pause and resume,
expired or changed approvals, and failed assertions, tool errors and unknown
dispatches with no second call. Against `20de94d`, the synthetic existing-MCP
creation and execution start plans differed only by build ID and derived token.
Each build reproduced the other's token given that build's exact plan body.
No run format, budget, CLI surface or WIQD change. No live operations.

## WIQD distribution decision (2026-12-19)

[DIST1 #24](https://github.com/svarukala/Copilot-MCP-Toolkit/issues/24):
[keep the manual workflow](wiqd-handoff.md#distribution-decision). If H7
justifies an adapter, first consider read-only handoff/project/ZIP comparison
and a separately installed pinned CLI. No extension or distribution approved.

At `0efdedc` on Windows x64, Node 24.19.0, an offline dry pack confirmed
the CLI ships without its dependency tree or lockfile. Local CLI responses
and seven in-memory variations distinguished compatible, incompatible and
missing-capability cases. Ten focused offline checks passed. The [prior
packed-consumer matrix](https://github.com/svarukala/Copilot-MCP-Toolkit/actions/runs/50523883988)
tested the same shipped assets, not an installer or adapter. No WIQD changes,
publication, registration or live qualification.

## CLI feedback and previews (2026-12-19)

[CLI1 #23](https://github.com/svarukala/Copilot-MCP-Toolkit/issues/23)
uses the same command lists for help and validation of `--summary`,
`--progress` and `--compact`. A one-time comparison against `94f74da`
checked all seven nonempty flag sets across 120 commands: the same 46
passed the flag check and 794 failed before workspace access. Feedback
stays on stderr; [compact previews cannot authorize creation](cli-contract.md#output-and-approvals).

All 16 focused offline tests passed on Windows, Node 24.19.0. The separate
packed-consumer test timed out first at the overall limit and then during
offline runtime installation. An isolated diagnostic run passed in 321 seconds
with unchanged deadlines. The cause of the timing variation is unresolved.
No live operations or WIQD changes.

## Choosing an entry point (2026-12-18)

[UX1 #20](https://github.com/svarukala/Copilot-MCP-Toolkit/issues/20)
aligns the [recommended path](../README.md#recommended-path), terminal help,
skill and [runner guide](reusable-validation.md#choose-the-entry-point).
Use a supported REST action or existing endpoint before creating a server.
Fresh Container Apps execution generates its own source; local generation
is optional. WIQD can use the private JSON for manual mapping without an
FCC or plugin starter. No new command, execution behavior or approval change.
All 23 focused guided CLI and skill checks and the separate packed-consumer
test passed offline on Windows, Node 24.19.0. No live operations.

## Installed WIQD offline review (2026-12-18)

[H2/H5 #21](https://github.com/svarukala/Copilot-MCP-Toolkit/issues/21)
followed the original H4 writer check with the public WIQD 1.4.0 CLI on
Windows, Node 24.19.0. The synthetic connector and ZIP preserved the tool
file and explicit OAuth reference. Source validation checked zero files for
the connector-only fixture and all 12 variants; packaging rejected missing
files and unresolved macros but accepted altered tool data and a different
nonblank reference. A separate agent-action attempt reached the network
guard and was blocked; it left partial files. Fourteen focused offline
Toolkit checks passed. See the [compatibility matrix](wiqd-handoff.md#installed-wiqd-compatibility).
No real registration, package upload or consumer qualification.

## Synthetic WIQD handoff (2026-12-18)

[H4 #22](https://github.com/svarukala/Copilot-MCP-Toolkit/issues/22) exercised
the WIQD 1.4.0 manual connector operation directly on a disposable project
with Node 24.19.0 and network calls denied. The sample's URL, explicit
`OAuthPluginVault` reference and `records.json` path matched. The tool file
matched the entire `read_record` definition, including the required `id`
and explicit `destructiveHint: false`. Existing manifest fields survived;
repeating the operation left one connector and byte-identical manifest.
Missing tool file, absent OAuth reference and conflicting reference were
rejected without changing the manifest.

Five focused Toolkit handoff/export checks passed, including tampering and
stale metadata. The installed WIQD CLI was unavailable during #22. Command
dispatch, source validation and ZIP creation were checked separately in
[#21](#installed-wiqd-offline-review-2026-12-18). Neither exercise tested
a live endpoint, registration, package upload or Cowork execution.

## Consumer handoff and CLI review (2026-12-17)

H3 now exports reviewed private JSON without FCC, a plugin manifest or provider
execution. Focused offline checks cover matching and changed captures, stale
metadata, destination/approval binding, consumer summaries, WIQD plugin source
validation guidance, OAuth/OBO labels and compact hosting previews. This is
not installed WIQD, authentication, packaging or consumer qualification.

## CI runtime budget review (2026-11-19)

Scope: offline measurement and CI/test-runner diagnostics only. Scanning policy,
production timeouts, MCP deadlines, source/evidence checks, approval gates and
no-replay behavior are unchanged. No registry access, cloud/provider/Microsoft
365 operation, login, package upload or publication is authorized or performed.

| Phase | Goal / evidence | Status |
| --- | --- | --- |
| Diagnose | Measure the unchanged full suite, static checks and slow files; profile representative synthetic cases | Complete; current Windows Node 26.13.0 full baseline passed 1,318/1,318 in 3,388.475 seconds wall time |
| Smallest safe change | Keep every test and all four matrix entries on every PR; increase only the job budget to 90 minutes and report phase elapsed time/exit status on stderr | Implemented; focused regression passed; complete post-change gate failed as detailed below |
| Validate | Static checks, scheduler failure-path regression, slow files and complete intended gate; no silent retry | Full command completed with one Windows atomic-rename failure; reliability qualification blocked. Revised Node 22/24 matrix not run in this offline task |

### Measurements and cause

The local host reported 12 available processors and about 4.14 GiB free memory
at the start. Neither that snapshot nor Node 26 timing explains hosted-runner
performance on its own. The baseline uses the unchanged four-process cap and
isolated packed consumer.

| Baseline measurement | Elapsed seconds | Result |
| --- | ---: | --- |
| `npm run check:assets` | 2.080 | Exit 0 |
| `npm run check` | 10.240 | Exit 0 |
| `npm run test:types` | 3.190 | Exit 0 |
| Ordinary phase, 58 test files | 3,156.371 | 1,317 passed; 0 failed/cancelled/skipped |
| Isolated packed-consumer phase | 231.000 | 1 passed; 0 failed/cancelled/skipped |
| Entire `npm test` including runner/npm overhead | 3,388.475 | Exit 0; 1,318 passed |

| Slow ordinary file | In-process elapsed seconds | Tests passed |
| --- | ---: | ---: |
| `apim-modes.test.js` | 2,759.740 | 120 |
| `mcp-native-proof.test.js` | 2,104.830 | 276 |
| `mcp-build-recovery.test.js` | 1,109.592 | 49 |
| `mcp-execution.test.js` | 849.310 | 28 |
| `mcp-execution-host.test.js` | 487.413 | 67 |
| `mcp-validation-journey.test.js` | 483.127 | 25 |
| `mcp-validation.test.js` | 424.092 | 21 |

Concurrent file durations overlap; do not sum them as wall time. Static checks
are negligible relative to the ordinary phase. The packed consumer is only
3.85 minutes and already isolated; eliminating its setup could not make the
52.6-minute ordinary phase fit 45 minutes, even if removing coverage were allowed.
The longest file is already scheduled first and exceeds 45 minutes on this host.
Holding measured file costs constant, merely reordering files still has a
lower bound of about 49.8 minutes including packaging. This is a scheduling
bound for those observations, not a prediction under changed contention.

A focused, serial synthetic experiment ran the first-call Tavily passed case
and controlled-delegated literal-quote rejection case: **16/16 passed** including
subtests, 0 failed/cancelled/skipped, 188.875 seconds wall time (Node reported
188.588). Read-only filesystem instrumentation recorded 130,365 / 423,523
`lstat` calls, 28,329 / 97,493 `realpath` calls and 6,064 / 23,534 `readFile`
calls respectively. Their process lifetimes were 42.778 / 145.582 seconds;
instrumentation has overhead and these are not an uninstrumented speedup claim.

Source tracing confirms `preflightMcpProof` replans and verifies the current
project in its guard; `verifyNativeGetMapping` invokes the guard around each
synthetic identity/read operation. Project readers inspect current files,
ancestor paths and retained evidence. Negative policy matrices intentionally
repeat these checks. This identifies repeated filesystem validation as a major
measured cost, not a network wait or one repeated package assembly. The study
does not identify the host-level filesystem slowdown or prove every historical
timeout had this cause.

No small safe test-only optimization was demonstrated to remove enough work:
reusing consumed fixtures, caching integrity decisions, skipping negative cases
or increasing contention would compromise the established test boundary.
The full suite is intentionally retained for **every PR, main push and manual
workflow run**, on Windows/Linux with Node 22/24. Therefore the smallest scoped
fix raises only `jobs.validate.timeout-minutes` from 45 to 90, allowing restore,
static checks and variability beyond the observed 56.5-minute current and
60.4-minute earlier local gates. Individual test/subprocess and production
deadlines are unchanged. There are no retries, allowed failures, new
dependencies, coverage changes or reduced matrix entries.

Historical CI is different evidence: the prior PR #17 run
[44325072929](https://github.com/svarukala/Copilot-MCP-Toolkit/actions/runs/44325072929),
observed before this task, passed Ubuntu Node 22/24 in 10:23 / 12:46 and Windows
Node 22/24 in 23:02 / 22:47. The 45-minute budget did not fail that matrix.
The older product notes below describe their pre-CI checkpoint, not a current
claim that PR #17 never ran. This task performs no GitHub/network operation.
A fresh run of the revised matrix remains pending; neither the longer timeout
nor local success establishes indefinite reliability.

### Commands and final verification

Baseline diagnostic command:

```powershell
npm test -- --test-reporter=tap --test-reporter=./.test-output/ci-timing-reporter.mjs --test-reporter-destination=stdout --test-reporter-destination=stderr
```

The temporary reporter emits Node `test:summary` records only; it does not alter
test selection or production code. The focused measurement command was:

```powershell
node --import=./.test-output/ci-fs-profile.mjs --test --test-concurrency=1 --test-reporter=tap --test-name-pattern='^first-call Tavily profile binds and consumes passed|^controlled delegated literal-quote compatibility' test\apim-modes.test.js test\mcp-native-proof.test.js
```

The temporary profiler counts and times existing filesystem calls without
changing their arguments, results or checks. Both helpers were removed after
measurement; raw synthetic diagnostic logs remain ignored/local, not published
assets or runtime dependencies.

| Post-change command | Result |
| --- | --- |
| `node scripts\update-assets.mjs` | Passed; existing 175-entry inventory remains current (no shipped file added/removed) |
| `npm run check:assets` | Exit 0; 1.839 seconds wall |
| `npm run check` | Exit 0; 11.720 seconds wall |
| `npm run test:types` | Exit 0; 2.995 seconds wall |
| `node --test test\development.test.js` | 3/3 passed, 0 failed/cancelled/skipped; 5.312 seconds Node / 5.413 wall. Covers phase cleanup ordering, accurate stderr-only timing/exit reporting, ordinary failure with packaging still run, and packed-only failure propagation |
| `git -c core.safecrlf=false diff --check` | Passed |
| `npm run validate` | **Exit 1**; 3,404.634 seconds wall (56.744 minutes). Assets/syntax/types passed; ordinary 1,316 passed / 1 failed, 3,156.790 seconds phase wall; packed consumer 1/1 passed, 234.660 seconds phase wall. Total 1,317 passed / 1 failed / 0 cancelled / 0 skipped |
| `node --test test\mcp-lifecycle.test.js` | Diagnostic isolation only: 7/7 passed, 0 failed/cancelled/skipped; 7.892 seconds Node / 7.982 wall. Does not replace or clear the failed full gate |

The static-check measurement wrapper initially stopped before the focused test
because it mixed npm output strings with result objects in its exit-code filter.
All three actual commands returned 0; the focused command was then run directly
and passed. This was an invocation/reporting error, not a hidden suite failure.

### Remaining reliability blocker

The final full gate failed in `test/mcp-lifecycle.test.js:77`, "standalone
artifact and definition drift fail closed before execution, without regenerating
reviewed files". Windows returned `EPERM` replacing a synthetic fixture's
`.azure-identity.json` with its unique `.pending` file. The stack reaches
`persist` (`src/azure-identity.js:54`) from the selected-state write in
`switchAzureAccount` (`src/azure-identity.js:115`), during mock identity setup.
This is not a timeout, network call, or evidence that 90 minutes is insufficient.

The inspected path awaits the temporary file write, sync and close before
rename. The fixture has a unique workspace, awaited mock identity selection
and test-scoped cleanup; no unawaited file handle or shared fixture collision
was established. Production identity code is unchanged by this task.
An isolated run of the entire seven-test lifecycle file passed, but that is
diagnostic evidence only, not a fix or replacement acceptance run. The failed
full run remains failed; there was no full-suite retry, suppression, persistence
retry or relaxed check. The runner correctly continued to the successful packed
phase and returned failure overall.

The OS-level cause of the intermittent rename denial is unresolved; attributing
it to antivirus, permissions, a competing handle or Node 26 without further
evidence would be speculation. The next investigation needs a controlled
reproduction with file-lock/permission tracing on a supported Windows Node
22/24 environment. Do not change host security policy or production persistence
semantics to hide it. Fresh Windows/Linux Node 22/24 CI remains pending and
**the matrix is not qualified as reliable**. The timeout-budget change addresses
measured runtime headroom only, not this newly observed failure.

Retained ignored logs: `.test-output\ci-baseline-20261119.log`,
`.test-output\ci-focused-profile-20261119.log`,
`.test-output\ci-final-validation-20261119.log` and
`.test-output\ci-lifecycle-diagnostic-20261119.log`. No external network,
cloud/provider/Microsoft 365, login, deployment, registration, publication or
package-upload operation was performed during this investigation. Nothing was
committed or pushed during that measurement/implementation checkpoint.

### Integration review

The user subsequently requested review and merge on 2026-11-19, authorizing
GitHub integration operations separately from the offline investigation.
Direct review of the six-file diff found no blocking defect in the scoped
change: test selection, phase ordering, nonzero exit propagation, all four CI
entries and all production code remain unchanged. The elapsed/exit messages
are stderr-only and exercised by success and both failure-path regressions.
The unexplained local `EPERM` remains disclosed, not fixed or suppressed.
Integration requires a fresh passing complete Windows/Linux Node 22/24 PR
matrix; consult the integration PR for its subsequent results and merge status.
No cloud/provider/Microsoft 365 deployment or publication is authorized.

## Product improvement sequence (2026-11-17)

Approved scope: local/offline improvements only. `scanGate` remains **false by
default**, as explicitly reaffirmed by the user. No login, deployment, registry
access, consumer action or publication is authorized by this work.

**Final local gate (2026-11-18): 1,318/1,318 passed**, comprising 1,317 ordinary
tests and one isolated packed-consumer test, with no failures, cancellations or
skips. Asset/syntax/type checks and 28 focused checks also passed. This is
Windows Node 26.13.0 evidence, not a fresh Node 22/24 CI result or a guarantee
under arbitrary host overload. The changes were reviewed for integration on
2026-11-18; GitHub CI and merge status are separate from this local evidence.

| Task | Goal and likely files | Safety / compatibility risks | Acceptance and targeted checks | Status |
| --- | --- | --- | --- | --- |
| P0 / D | Assess baseline and investigate intermittent creation tests; execution tests and synthetic fixtures | Source/build hashes must stay stable during tests; never relax production deadlines or hide failure with concurrency settings | Record exact runtime/commands/outcomes; reproduce before claiming a root-cause fix | Contention reproduced; bounded scheduling, isolated packaging and fresh batched reads implemented; final full local gate 1,318/1,318 passed |
| A | Prioritize a supported direct-ACA journey; README, help, guided tests | Caller Entra is not backend OAuth; drafts are not consumer acceptance | Help/README agree; existing commands/menu numbering remain; guided help checks | Implemented/offline verified |
| B | Bind explicit unscanned-risk acknowledgement to new plans/reviews; host, execution, recovery, verified deployment and image review | Preserve default-off, legacy hashes/readers, inherited strict policies and consumed claims | Missing/wrong acknowledgement fails before effects; plan/evidence/summary expose it; strict and historical cases remain valid | Implemented/offline verified |
| C | Select public package docs; package.json, inventory generator, packed test, links | Missing inventoried files break installed runtime identity; no silent missing-file fallback | Packed bytes/inventory/build identity agree; operational history stays in Git but not tarball | Implemented/offline verified |
| E / H1 | Define bounded versioned consumer-neutral local metadata contract; internal schema/validator, synthetic example, tests, design guide | Metadata is untrusted/sensitive; hashes are not authenticity or execution authority | Version/size/tampering/auth/freshness/schema-fidelity tests; no new public API or exporter | Implemented/offline verified; consumer contract agreement still required |
| H2 | Reconcile WIQD/Microsoft SSO contracts with registration and endpoint validation; `docs/wiqd-handoff.md` | A vault enum is not an auth mode; operator attestation does not prove provider configuration or consumer acceptance | Cite public contracts, preserve v2 audience/client/scope checks, enumerate unmapped registration and consumer gates | Public-contract review complete; secretless route documented, installed WIQD and live interoperability unverified |

Continuation: full `npm test` at default concurrency completed in
**3,737.953 seconds**: **1,316 tests, 1,305 passed, 10 failed, 1 cancelled by
timeout**, no skips. Shipped source/assets stayed unchanged during the run;
repository-only H2 notes do not participate in the shipped inventory. The
machine reports 12 available processors and 32 GiB RAM; a mid-run observation
found about 4 GiB free. This is diagnostic context, not by itself a root cause.
The inventory fixture omitted the now-required package documentation selection;
it is corrected and its two development tests pass, including selection/drift
and unsafe/overlapping-path checks. Four execution tests and five creation tests
failed or reported unknown; the packed-consumer test exceeded its 600-second
outer deadline.

Focused diagnosis reproduced the direct-ACA header-key failure in **11/11**
separate processes using independent temporary workspaces and synthetic
transports. All reported `DISCOVERY_TIMEOUT` at `tools/list` or `tools/call`;
proof guard time totalled **17.2-22.2 seconds**, individual guards **5.6-6.0
seconds**, competing with the unchanged **15-second** MCP budget. The identical
four-process comparison passed **4/4**, with **8.7-8.8 seconds** aggregate proof
guard time. This establishes resource contention in repeated local integrity
checks as a reproducible cause, without requiring cross-test fixture collisions.
It does not prove that every historical failure had that cause.

`npm test` now caps ordinary file concurrency at four (or fewer on smaller
machines) and runs the packed consumer in a separate phase after ordinary
processes and cleanup finish. Both phases still report failures; there are no
silent retries, removed tests, changed production deadlines, relaxed integrity
checks or reduced consumed-attempt protection. A scheduling regression checks
phase completion and nonzero failure propagation. Synthetic creation diagnostics
and `test/support/creation-pressure.mjs` retain a bounded reproduction path.
The final revised gate passed after the additional inspection optimization below.

Baseline: local Windows Node **26.13.0**. The unchanged-code command
`node --test --test-reporter=dot test\mcp-execution.test.js test\mcp-execution-host.test.js`
was stopped after over 18 minutes with one execution-test process still active
and no final summary. This is an incomplete run, not a pass or a reproduced
assertion failure. The isolated bounded check
`node --test --test-timeout=90000 --test-name-pattern='CLI execution plan/start/run' test\mcp-execution.test.js`
passed **1/1** in 26.9 seconds. This does not establish that the last CLI test
caused the slow run. Historical concurrency failures remain unexplained; CI
Node 22/24 evidence below is separate. No concurrency default or production
timeout was changed during that initial investigation. The later isolated-process
reproduction above is the evidence for the test-scheduling change; production
timeouts remain unchanged.

Validation ledger (all local/offline, Windows Node 26.13.0):

| Exact command | Result |
| --- | --- |
| `node scripts\update-assets.mjs` | Regenerated inventory from reviewed shipped assets; 175 entries |
| `npm run check:assets` | Passed |
| `npm run check` | Passed |
| `npm run test:types` | Passed |
| `node --test test\mcp-consumer-handoff.test.js test\cli-feedback.test.js test\guided.test.js` | 21/21 passed |
| `node --test --test-name-pattern='new host plans\|scan opt-in\|historical host descriptions\|disabling scanning\|SDK complete bounded journey\|new recovered-image\|deployment-only inherits\|deployment-only cannot use not-run\|unscanned review' test\mcp-execution-host.test.js test\mcp-execution.test.js test\mcp-build-recovery.test.js test\mcp-verified-image-deployment.test.js test\recipe-review.test.js` | Initially 17/20 passed; two integrity/smoke fixtures omitted the new acknowledgement (plus their parent failure). Both fixtures corrected; see rerun below. All four full synthetic SDK journeys passed under default file concurrency. |
| `node --test --test-name-pattern='disabling scanning\|historical host descriptions\|unscanned review\|zero high policy failure\|unknown push outcome\|synthetic handoff\|handoff rejects\|handoff detects' test\mcp-execution-host.test.js test\recipe-review.test.js test\mcp-consumer-handoff.test.js test\cli-feedback.test.js` | 11/11 passed, including both corrected fixtures, strict policy/no-replay and legacy manual review/new release acknowledgement |
| `node --test test\package.test.js` | Passed twice; final run 1/1 in 353.0 seconds, including shipped Markdown links, omission of history, byte inventory and checkout/installed build identity |
| `npm test` (original default-concurrency command) | 1,316 tests: 1,305 passed, 10 failed, 1 timeout; 3,737.953 seconds. Inventory fixture fixed; timing investigation recorded above. |
| `node test\support\creation-pressure.mjs 11` | Equivalent harness first run from ignored `.test-output`: 0/11 passed, all `DISCOVERY_TIMEOUT`; 144.805 seconds. Independent synthetic roots, no unrelated test files. |
| `node test\support\creation-pressure.mjs 4` | Equivalent harness first run from ignored `.test-output`: 4/4 passed; 87.296 seconds. Same code, case and production deadlines. |
| `node --test test\development.test.js test\mcp-consumer-handoff.test.js test\cli-feedback.test.js test\guided.test.js` | Final rerun 24/24 passed; 10.592 seconds. Initial scheduling regression exposed inherited Node test context in its subprocess fixture; the fixture now clears that runner-only variable. |
| `npm test` (bounded scheduling, before batched asset reads) | Ordinary phase: 1,315/1,316 passed, one SDK session outcome unknown, 4,165.326 seconds. Isolated package: 1/1 passed in 282.812 seconds. Concurrency limiting alone was insufficient; this is not a full pass. |
| `node --test test\independence.test.js` (batched asset reads) | 4/4 passed, including original serial digest ordering, unchanged-byte parity, fresh mutation detection and missing/nonregular asset rejection in a private synthetic fixture. |
| `node test\support\creation-pressure.mjs 11` (batched asset reads) | 0/11 passed under deliberate excessive contention, 99.461 seconds. Batching improves cost but does not make eleven concurrent integrity-heavy journeys safe within the fixed production budget. |
| `node --test --test-concurrency=4 --test-name-pattern='SDK complete bounded journey\|creation runner\|OAuth v3 binds' test\mcp-execution.test.js test\mcp-validation-journey.test.js` (batched asset reads) | 9/9 passed; 383.331 seconds, covering all four SDK host/backend journeys, all four creation cases and the OAuth v3 journey. |
| `node --test test\development.test.js test\independence.test.js test\mcp-consumer-handoff.test.js test\cli-feedback.test.js test\guided.test.js` (final) | 28/28 passed; 5.987 seconds. Asset, syntax, public type and whitespace checks also passed before the final full gate. |
| `npm test` (final, bounded scheduling and batched reads; completed 2026-11-18) | Ordinary: 1,317/1,317 passed in 3,383.215 seconds. Packed consumer: 1/1 passed in 242.569 seconds. Total 1,318 passed, zero failures/cancellations/skips; summed phase duration about 60.4 minutes. |

The bounded full rerun left one SDK session failure, so scheduling alone is not
reported as a complete fix. Inspection identified repeated sequential reads of
every shipped asset. `getLibraryInfo` now reads batches of at most four, still
performing each path/type/size/byte check freshly, waiting for all reads in a
batch to settle and hashing in the exact original filename order. No caching,
skipped integrity check or deadline increase is introduced. Eight local
inspection samples fell from **378-526 ms** sequential to **123-139 ms** batched.
Those are microbenchmarks, not a whole-suite speed guarantee. Focused SDK and
creation verification passed 9/9 before final whole-suite validation.

The final full-suite pass does not erase the incomplete baseline or failed
intermediate runs above. The local gate still took about an hour; it does not
establish that this change fits the existing 45-minute CI job on every supported
runner. The Node 22/24 Windows/Linux CI matrix remains to be run. No dependencies were
downloaded or restored in this checkout; the packed test installed only from
its private integrity-verified local cache. No cloud/provider/Microsoft 365
operation was performed. No PR, publication or live acceptance was attempted.

Changed file groups: README/help/guided checks (A); `mcp-scan-policy` and
host/execution/recovery/verified-image/manual-review/release paths, public config
types, feedback, examples and existing tests (B); package selection/inventory
generator, packed tests and guide links (C); `mcp-consumer-handoff`, its synthetic
example/test and design guide (E). Handoff/progress notes retain the limitations.
The continuation also changes `scripts/test-offline.mjs` and `package.json`
(bounded ordinary scheduling and isolated packaging), `src/machine-contract.js`
(bounded fresh reads with unchanged digest framing), `test/development.test.js`
and `test/independence.test.js` (inventory/scheduling/hash regressions),
`test/mcp-validation-journey.test.js`, `test/support/mcp-observation.js` and
`test/support/creation-pressure.mjs` (synthetic diagnostics/reproduction), and
`docs/development.md` plus the three continuity documents (verified evidence and
H2 mapping). No remaining current-run temporary fixture directories were found;
older unrelated test output is preserved and diagnostics stay ignored/local.
Legacy descriptions and image-review outputs omit acknowledgement when it was
absent originally. New admissions require the versioned literal, not a generic
org-policy engine. Deployment-only inheritance cannot switch an enabled gate off.

Implemented capability, synthetic/offline validation and live qualification
remain separate. H1 cannot close H2 authentication mapping or H6 consumer
acceptance. Subsequent exporter/adapter work, organization policy enforcement
and live qualification remain proposed follow-ups. Prioritize agreement on the
H1 contract, then a separately scoped local H3 exporter/H4 consumer mapping;
only afterward consider a fresh explicitly approved H6 acceptance journey. The
[H2 public-contract matrix](wiqd-handoff.md#h2-public-contract-review-2026-11-17)
now distinguishes the documented SSO route from endpoint/registration
qualification and actual consumer acceptance. Public-documentation reads were
separate from offline tests and involved no cloud/provider execution.

## Completed engineering work

### APIM annotation contract and metadata fidelity (#7, #8)

Native public-contract review still finds no supported annotation setter in
`2025-09-01-preview`; native rendering and guarded mapped-GET proof semantics
remain unchanged. Capabilities now distinguish that limitation from preservation
of observed proxy metadata. Regression coverage exercises proxy v1/v2/v3
generated policies, paginated JSON/SSE discovery, all five annotation fields,
explicit false/absence, and FCC/plugin exports including contradictory blocked
drafts. The SDK APIM gateway retains its no-response-rewrite policy.

This is offline toolkit coverage, not APIM runtime or consumer qualification.
Neither issue is closed by synthetic transports: #7 still needs a supported
native mechanism; #8 still needs a separately approved gateway capture comparison.
No tool filtering, annotation overlay, live deployment, proof execution,
consumer submission or historical evidence mutation was added. See
[contract recheck and fidelity limits](federated-connectors.md#apim-proxy-annotation-fidelity).

Verification: **12/12** focused offline checks passed for proxy metadata,
native annotation eligibility, the existing unannotated single-call/no-replay
path, and SDK gateway policy/signature handling. Public documentation/schema
reads were separate from tests; no Azure/M365/provider operation was executed.

### Post-registration Entra SSO settings checkpoint (#6)

New shared preparations use handoff version 3 and expose exact expected portal
scope, actual registration URI/reference, endpoint, resource, tenant and app
restrictions. Settings remain pending unless a separate private, explicitly
operator-reported attestation matches all values. Attestation is never provider
readback, consent or consumer acceptance. No provider update/readback adapter
is implemented; the existing Developer Portal registration is the manual checkpoint.

FCC and plugin HTML/JSON show pending/operator-attested states and retain their
non-ready gates. Terminal onboarding requires stop or explicit draft-only
continuation when settings are pending; the app/skill continuation carries the
same review requirement. Historical version-1/2 preparations remain readable;
original registration receipts, restrictions and consumed attempts are unchanged.
Later evidence requires new preparations/exports, not rewritten history.

Synthetic coverage exercises actual-result URI precedence, exact permission
casing, missing/short/conflicting values, unsupported readback claims, app
binding, attestation-bound approvals, legacy integrity and pause/resume without
duplicate creation. No live portal changes or consumer verification are implied.
Verification: **184/184** focused offline checks passed across registration,
execution, FCC, consumer onboarding and CLI feedback. Asset inventory, syntax
and strict public types also passed; no full-suite or live-provider run was made.
Pre-merge review corrected the qualified-scope length bound and the packed
consumer's expected settings gap. The seven focused SSO preparation checks
(including maximum-length scope attestation) and fresh offline packed consumer
then passed.
See [settings completion](auth-registration.md#post-registration-settings-completion).

### CLI and README discoverability

The start menu now points to a task-to-command guide for deployment, validation,
HTML handover and FCC/plugin onboarding without changing menu numbering or
executing any of those operations. Help corrects the Windows SSO provider flag
and public anonymous APIM descriptions. The README documents the same entry
points, ACA-only OAuth/OBO prepared recipes, public APIM and the implemented
FCC/plugin/None journey with its v1.28 starter export. Basic REST authentication,
full WIQD packaging/publication and consumer acceptance remain outside that
support. No runtime authentication or approval gates changed.

Verification: **57/57** offline guided-menu/setup/CLI checks passed, including
actual help output, task-guide visibility and unchanged local-only routing.
Asset inventory, changed-source syntax, whitespace and 83 local Markdown file
targets passed. No full-suite rerun or live operation was performed.

### Support matrix reconciliation

The 2026-11-10 reconciliation aligns hosting/scenario tables, terminal setup
descriptions and agent guidance with the shipped authentication contracts.
Anonymous/API-key profiles cover all four SDK hosts with bounded query
arguments; explicit OAuth client credentials, user PKCE and same-tenant OBO
are parameter-free ACA-only pilots. V3 validation retains manual hosting/owner
checkpoints; bounded execution/host-execution, native APIM and existing OAuth
MCP retain their narrower gates. Basic/username-password is still design-only.
Older v2 backlog statements are labeled historical rather than current gaps.
No runtime auth profile, execution authority or live qualification is added.

Guided setup regression coverage passed **39/39** offline checks, including
prepared ACA OAuth source generation, unchanged generic-auth rejection and
native APIM OAuth rejection without route changes or writes. Asset inventory,
guided-setup syntax, strict public types and 125 local documentation link targets
passed. The full suite was not rerun for this guidance-only change.

### Branch consolidation

Core hosting/recovery and consumer onboarding were integrated through PR #9.
All four full offline CI jobs passed on Windows/Linux with Node 22/24.
The local Node 26 run passed 1,248/1,254 tests: three creation cases passed
when rerun without suite contention; three prompt-output assertions needed
stream-safe test capture. Actual rejection messages were emitted correctly.
Native REST authoring was integrated through PR #10, retaining both histories;
all four Windows/Linux Node 22/24 CI jobs passed. The stream-safe prompt test
capture also passed on local Node 26.
No live execution, publication, credential transfer or proof replay is implied.

The OAuth/OBO integration merged through PR #11 after all four full offline
Windows/Linux Node 22/24 CI jobs passed. It corrects portal dispatch ordering: signed
gateway verification precedes every gateway portal route, while direct hosting
can reach its own connection page without weakening MCP caller authentication.
It preserves minimal bundling and includes both auth modules in sealed build
inputs. Historical pre-OAuth build hashes remain inspectable without restoring
execution authority. Anonymous/API-key query support is retained; OAuth remains
parameter-free, and bounded host execution rejects the pilot before effects.
Combined OAuth/query/bundle regressions passed **47/47** with synthetic transports.
The broader hosting, build/recovery, handover and fresh packed-consumer run
passed **162/162**; combined v2 execution/v2-v3 validation regressions passed
**53/53**. Syntax, public types and asset inventory passed. These are targeted
offline runs, not a local full-suite or live OAuth qualification claim.

### Residual worktree review

The 2026-11-10 review compared retained uncommitted changes with integrated
main, rather than replacing newer files with stale branch copies.

| Retained branch | Useful work retained | Superseded or intentionally not adopted |
| --- | --- | --- |
| `svarukala-power-platform-mcp-feasibility` | Public-source feasibility study, routes, auth/schema risks and acceptance gates under B6 below | Its B2 identifier collided with the already shipped direct-ACA recipe. No connector implementation or live platform access is implied |
| `svarukala-weatherapi-secure-mcp-347` | Historical independent five-tool deployment, consumer starter and WIQD package reports below | No private artifacts, identities, registration references or new consumer-readiness claim |
| `svarukala-windows-atk-spike` | Existing-account verification, post-registration identity recheck, explicit resource-client display and bounded diagnostic codes adapted to current main; historical source investigation and observation scope in the auth runbook | Alternate `windows-user` config/session/provider replacement, removed profile-review gate/lock and blanket capability qualification. Current `windows-user-managed` contract and stronger process/lock safeguards remain |

The Windows additions retain separate exact phase/network approvals, shared
profile review, historical session/target identifiers and no-replay reservations.
`mcp-onboard` offers verify/login/pause explicitly on Windows. Failed verification
cannot trigger login; failed post-registration identity checking leaves one
consumed dispatch, not a successful receipt. Linux behavior remains separate.
Historical journals are not rewritten. Source worktrees are preserved unchanged;
their obsolete dirty snapshots are not additional functionality to merge.

Local residual validation passed **141/141** offline checks across executor,
Windows provider, shared auth preparation, onboarding, CLI feedback and fresh
packed consumption. Coverage includes verify/login/pause selection, independent
effect approvals, verification failures without fallback, retained termination
locks, post-dispatch identity drift/unavailability, unchanged Linux behavior,
cross-session consumption and repeat-free completed onboarding. Asset inventory,
syntax and public types passed. No provider/cloud operation or private evidence
replay was performed for this review.

### WeatherAPI standalone WIQD plugin package (historical report)

The retained consumer worktree reports a separately requested private WIQD
project that reused the secured WeatherAPI endpoint and exact OAuthPluginVault
reference while preserving the original consumer handover. Its standalone
manifest v1.29 package contained two root skills, `Outdoor Offsite Planner` and
`Day-of Weather Briefing`, unchanged observed five-tool JSON, original icons,
and confirmed publisher/legal metadata. No declarative agent or mail/calendar
capability was added.

Separately approved package-only Developer Portal provisioning assigned an app
ID after account/tenant and lifecycle review. The selected lifecycle omitted
personal M365 publishing/acquisition. Supported WIQD packaging, static checks
and deep package validation reportedly passed with zero errors/warnings and six
expected ZIP entries; skills/icons/tools/auth remained unchanged and no
credentials/environment files were included.

This report was preserved during consolidation, not independently revalidated.
Packaging/provisioning does not establish Cowork execution or SSO compatibility.
The registration URI/resource mismatch and missing token-store allowed-client
gates remain unresolved. No sideload, catalog publication, sharing, auth
re-registration, redeployment, discovery, consumer call or proof replay was
reported for packaging. Real app IDs, identities, projects, ZIPs and receipts
remain private. This later package report supersedes only the unfinished
branding/app-ID packaging tasks in the earlier starter report below.

### WeatherAPI Cowork starter continuation (historical report)

The retained worktree reports reuse of the saved endpoint and five-tool
observation without redeployment, discovery or proof replay. Separate native
Windows ATK initialization, real-terminal sign-in, identity confirmation, one
secretless SSO registration and owned-job cleanup were approved. The owner
selected HomeTenant/AnyApp and reviewed normal-profile effects plus the pinned
provider's validation compatibility option. The reference/Application ID URI
remained `created-unverified`, not service-settings verified.

Separately approved local export produced the authentication handoff, v1.28
plugin starter, five observed tool descriptions/schemas and HTML with the actual
reference/URI. The generated registration URI differed from the saved endpoint
URI; the endpoint also lacked the Microsoft Enterprise token-store allowed
client. Both remained configuration prerequisites. Branding/legal metadata,
icons and app ID were unfinished at this checkpoint; the later package report
above addresses packaging only, not auth compatibility or consumer acceptance.
No endpoint/app changes, publication or consumer calls were reported here.
This narrow historical observation was not rerun or used to live-qualify the
integrated executor. References, identities and receipts remain private.

### WeatherAPI independent five-tool deployment (historical report)

The retained worktree reports a separately owner-declared independent direct-ACA
deployment through the existing reusable runner. Tools covered location search,
current weather, forecasts, astronomy and time zones; locations remained global
and Free-plan forecast `days` was constrained to integer 1-3. Entra delegated
callers and a versioned Key Vault reference remained separate from provider quota.

Initial runtime token acquisition failed. Its reserved one-call budget remained
consumed, with retained evidence reporting no tool dispatch. A separately
approved same-reference session discovered all five tools but declined proof
after an incorrect digest, without a call. A further separately approved session
reported exactly one `get_current_weather({q: "Tokyo"})` dispatch with
`protocol-success` at `2026-10-28T23:29:00.531Z`; discovery-to-dispatch was
133.060 seconds. No rebuild/redeploy or earlier forecast-proof replay occurred.

A separately approved source-matched HTML handover included deployment and
recreation tabs, sealed source/release files, editable architecture, bounded
historical proof evidence and pending gates. Scanning/SBOM were not run under
the approved policy. Negative auth, rotation, business correctness and consumer
acceptance remained unverified. No FCC/plugin was created in that deployment;
the separate starter/package continuations are recorded above.
Resources were retained and billable, with no cleanup authorized; scale-to-zero
was not zero total cost. This is an attributed historical report, not a fresh
check of service state. Real configuration, identities, resource names,
handovers and live evidence remain outside this public repository.

### Consumer selection continuation

Corrected the completion-menu dead end: selecting FCC or Plugin now enters
the existing reviewed terminal journey; it does not merely return a command.
JSON next steps and skill guidance explicitly direct the app agent to collect
missing inputs and present the next exact registration/export review. Selection
is intent, not execution approval. This is agent-driven app continuation, not
a native app event hook or automatic resumption of a stopped conversation.
Incomplete selected onboarding is distinct from successful MCP execution;
a missing plugin manifest remains blocked even when HTML was exported.
Twenty offline consumer tests and three targeted execution regressions passed,
including actual synthetic registration-to-starter output, declined review/None,
noninteractive JSON behavior and unchanged proof consumption. Asset inventory,
syntax and public-type checks passed. These do not qualify live app-agent
continuation or Teams Developer Portal registration.
No live registration, deployment, discovery, proof or publication was performed.

### Post-creation consumer onboarding

Implemented a separate prepared-input terminal journey with FCC / plugin / None
choices, existing-reference reuse, guarded existing auth-executor phases and
resumable immutable local state. Completed execution JSON exposes next-step
choices without prompting unattended callers. FCC and plugin export share the
existing FCC metadata/auth/capture validation and offline HTML styling.
Plugin output uses standalone v1.28 agentConnectors and observed tool schemas,
not fabricated auth references or an automatically published WIQD package.
Registration, endpoint configuration, local artifacts and consumer testing remain
distinct; this implementation does not qualify Windows live registration or
WeatherAPI consumer acceptance. See [consumer onboarding](consumer-onboarding.md).
Offline consumer, FCC, execution, auth, handover and guided regressions passed,
along with asset, syntax and public-type checks. A synthetic manifest was also
checked against the official v1.28 schema; HTML tabs/copy controls were exercised
locally. These checks involved no live registration or provider proof.

### WeatherAPI two-stage live validation

A fresh direct-ACA WeatherAPI REST-to-MCP execution completed with the existing
reusable runner on baseline `3806ba4`, not a new runner or recovery of an old
attempt. One exact grant covered generation through one fixed forecast proof.
Hosting paused cleanly before runtime sign-in with zero provider calls; the
same grant subsequently finished without another build or deployment.

| Surface | Observed result |
| --- | --- |
| Pinned Node slim build / image integrity / nonroot smoke / upload | Passed |
| App readback / revision readiness / health | Passed |
| Vulnerability scan / SBOM | Not run under the explicitly approved disabled policy |
| Expected-user Entra sign-in / authenticated discovery | Passed |
| `get_event_forecast({q: "Seattle", days: 3})` | Exactly one dispatch; `protocol-success` at `2026-10-28T05:29:45.347Z` |
| Discovery-to-dispatch pacing | 74.776 seconds |
| Retained capture / dispatch / proof | One each; receipt hashes and cross-receipt/source/argument bindings checked |
| Runner consumption | Seven steps, 45 logical Azure commands, one provider call across two invocations |
| Three returned forecast dates / business correctness / negative authorization / consumer acceptance | Not verified |
| Cost closeout | App retained and billable; no cleanup authorized |

The missing secret-reader permission was separately approved, created only at
the selected secret scope, and read back before the execution grant. It was not
an SDK host role operation. The key remained a versioned Key Vault reference,
not a tool argument or locally read credential. Query-log protection and shared
service entitlement were owner-reviewed, not independently certified.
Both runner processes exited; current execution/host locks were released.
This is successful two-stage same-grant protocol validation, not a single
uninterrupted process or general readiness. All real configuration, identities,
secret references, generated projects and live receipts remain outside the
public repository. Earlier failed/consumed runs were not modified or replayed.

### Opt-in vulnerability scanning

At the user's direction, new host and recovered-image plans default to
`scanGate: false`; the reusable execution runner uses the same host setting.
Explicit `scanGate: true` requires a pinned scanner and retains the strict
critical/high/unknown, completeness and freshness checks. Disabled mode skips
scanner downloads and SBOM generation, records `not-run` instead of clean
findings, and still verifies image export integrity and nonroot smoke.
Version-2 image reviews preserve the policy in release evidence. Deployment-only
continuations inherit the parent's policy, not a new default. Historical
pre-change plans, reviews, scan failures and consumed claims remain unchanged.
See [README](../README.md#optional-image-scanning). This is a code-policy change,
not a live deployment or resolution of the historical scan failures below.

Offline verification covers default-off direct/gateway hosts, strict opt-in
rejections, image-integrity and smoke failures, recovered-image and deployment-only
policy inheritance, historical strict descriptions, versioned review validation
and complete reusable-runner journeys. The runner's image-build milestone now
accepts an explicitly disabled scan only under that reviewed policy and records
the omission in its note. A skipped scan is never reported as passed.
Syntax, strict public types, asset inventory and whitespace checks passed.

### Bounded image-family flexibility

Historical policy/evidence at implementation time (before the opt-in change above):

Official Node 22 bookworm/trixie slim are supported as digest-pinned builders
and runtimes alongside the existing Distroless runtimes. Generated Dockerfiles
and shared host/recovered-image smoke use the selected family's actual Node
binary. Nonroot user/group `65532:65532`, exact source/image binding, fresh scans,
zero critical/high and unknown-severity rejection remain required. No arbitrary
image/entrypoint support, mutable defaults or automatic source updates.

Verification passed 26 selected offline tests covering all three container
generators, direct/gateway host smoke, critical/unknown scan rejection,
failed-build source revision through recovered-image continuation, registry
security selection, and both diagnostic-image families. Syntax, strict public
types and asset inventory checks passed. This does not establish that any
newly supported base image passes the live scan or that deployment is unblocked.

Subsequent approved live Node slim attempt: the revised source built successfully
with CFS (`built-unqualified`, 18 Docker requests, no Azure/provider calls in
the build). A separate continuation under explicit deployment delegation
verified the recovered image and stopped at scan with
`HOST_EXECUTION_SCAN_INCONCLUSIVE` / `unknown-no-replay`. The retained report
contains 1 critical, 67 high and 2 unknown finding entries; these are raw
observations, not accepted qualification or independently verified exploitability.
The receipt does not identify the first failed scan assertion. No smoke, new
tag, push, deployment or provider call followed. Both new attempts remain
consumed; complete lineage and all 38 original protected files were verified
unchanged. Relaxing image-family selection did not waive the scan gate.

### Scan-rejected runtime remediation

Implemented `scanRejectedContinuationOutput` for complete sealed scan-policy or
scan-inconclusive failures of the exact successful recovered build. A separately
generated source must select a different runtime digest while preserving
application/dependency/identity/target contracts. The new review binds all
receipt, claim and diagnostic-file digests; checks prior scanner containers;
and preserves old images, volumes, claims and reservations. A successful
replacement gets a separate per-build continuation claim with unchanged
scan/smoke/push/create-only gates. No implicit rescan or policy exception.

Offline regression coverage includes direct ACA and ACA/APIM continuation,
unknown/critical/high rejection, unchanged-digest refusal, incomplete/stale scan
evidence, source-local private identity locks, concurrent child claims, remaining
scanner containers and repeated remediation ancestry. All 120 combined offline
recovery, shared-host, verified-image and fresh packed-consumer tests passed;
syntax, strict types, asset inventory and whitespace checks passed.
Final follow-up passed four selected checks including both deployment profiles
and a resealed scan chain whose start predates the successful build, plus the
same static checks. Earlier and follow-up counts overlap.
No new runtime pin, live build or live qualification is implied.

Subsequent separately approved live remediation attempt: the generated replacement
source reached the dependency-install build step and stopped with
`DOCKER_DISPATCH_FAILED` / `build-command-failed` (step 5, exit 1).
Engine security and prior-owner reconciliation passed; all 38 original protected
files and the full recovery/scan lineage were verified unchanged. Dependency
input bytes matched the earlier successful CFS build, so this receipt does not
establish the underlying npm cause or a runtime-image defect. The new build claim
is consumed. No scan, smoke, push, Azure operation, deployment or provider call
followed. A separate bounded installation diagnostic was proposed but remains
unapproved at that checkpoint; no diagnostic or retry was executed then.

Subsequent explicit diagnostic approval: one bounded CFS dependency installation
in the same pinned builder succeeded using the exact dependency input bytes,
an empty temporary cache and disabled scripts/audit/retries. The owned temporary
container was removed. This was a nonroot isolated diagnostic, not a repeat of
the root Docker build stage; it neither establishes the historical failure's
cause nor qualifies a built image. The failed build remains consumed.

### Revised-source recovery and recovered-image continuation

Implemented `supersededRecoveryOutput` with separately generated source changes
limited to npm registry/pinned build images. Original runtime, locked dependency
metadata/integrities, identities and deployment targets remain fixed. Failed
attempts form a bounded, append-only single-child lineage; prior claims and
reservations remain immutable. All prior build owners/tags are reconciled and
the lineage is checked again before dispatch.

Implemented separate `mcp-recovered-image-schema/plan/run` authority. Successful
recovery evidence and exact local image identity feed the shared scan, network-
disabled smoke, unique-tag, push, create-only deployment and health stages.
It preserves the original selected private identity and adds a one-shot target
claim; failed stages remain consumed. No rebuilt image is treated as qualified
without fresh scan/smoke and separately approved cloud authority.

All 133 combined offline host-operation, build-recovery, original host-execution
and verified-image regressions passed, including complete direct-ACA and ACA/APIM
revised-source build-through-deployment flows. Syntax, strict types, asset
inventory and whitespace checks passed. The targeted earlier checks overlap
these totals. No live source generation, build, push or deployment is implied
by this implementation.
Follow-up checks passed for the source-local private identity lock boundary,
the repeated revision request ceiling, and a fresh offline packed consumer.
The capability check was updated for the newly available, separately approved
continuation while preserving its existing boolean field type.
Final hardening passed five selected offline tests covering both deployment
profiles, late predecessor-evidence rejection with a safe reason code, and
rejection of historical continuation output even when its claim is absent.
Syntax, strict types, asset inventory and whitespace checks also passed.

### Container registry diagnostic identity

The container npm diagnostic now accepts exact approved Node tag-plus-digest
references in Docker `RepoDigests`, alongside canonical digest-only references.
It still rejects different digests, repositories, tagged versions, platforms
and malformed digest lists before container creation. This fixes diagnostic
reference matching only; feed selection, installation and build recovery remain
separate operations, and consumed diagnostic records are never reset.
All 26 offline host-operation checks passed (including 11 image-identity
subcases), along with syntax, strict types, asset inventory and whitespace
checks. These checks do not establish live feed access or installation success.

### Build-only recovery

Explicit connection-only follow-ups now use `connectionRecoveryOutput` after a
linked attempt's sealed first-version-GET failure. They preserve the entire
bounded lineage and use one deterministic child claim per parent, never a
reset, implicit retry or permission to replay a dispatched build. Restoring
the engine alone is not permission to execute a new plan.
All 20 offline recovery regressions passed, including repeated explicit
connection-only lineage, competing child approvals, and rejection of dispatched
or ambiguous evidence. Syntax, strict types, asset inventory and whitespace
checks passed. These checks do not qualify a live image or authorize deployment.

An explicitly reviewed `rejectedRecoveryOutput` successor is available only for
the original recovery's sealed engine-security rejection after two reads and
no build dispatch. It binds the old claim, plan, intent and terminal result,
revalidates before build, and creates a separate permanent target claim. No
original claim is reset; dispatched-build failures, incomplete receipts and
further successors stay blocked. This does not add deployment continuation.
All 18 offline recovery regressions passed after this addition, including
preserved original/rejected evidence, exact successor approval, changed evidence
before dispatch, and rejection of further successors. Syntax, strict public
types, asset inventory and whitespace checks passed. This is engineering
verification, not live deployment acceptance.

Recovery engine-check follow-up: unrelated insecure registry indexes no longer
block the approved public image pulls. Docker Hub aliases and gcr.io are checked
explicitly; debug, loopback-only insecure CIDRs and fail-closed metadata checks
remain enforced. New receipts retain `engineSecurity` with fixed per-check
statuses, not raw engine settings. The historical generic rejection cannot
establish which setting failed, and this fix does not release consumed claims.
Follow-up offline verification passed all 14 recovery tests, asset inventory,
syntax, strict public types and whitespace checks. Synthetic cases cover
unrelated insecure indexes, rejected approved registries, malformed metadata,
safe failure receipts and the unchanged consumed-claim barrier. No live engine
inspection or rebuild was performed.

`mcp-build-recovery-schema/plan/run` implements a separate target-claimed local
attempt for an eligible failed Container Apps build, including behind APIM.
Parent receipts, reservations and outer journal stay immutable. Current trusted
build files, exact fresh approval and owner-reviewed engine quiescence are
required. Reconciliation preserves old images; failure/interruption remains
consumed. Success is `built-unqualified`, never scan/deployment readiness.
Downstream qualification/upload/deployment now has the separate recovered-image
contract above; it remains outside build-only approval. See
[build recovery](build-recovery.md).

Offline verification passed: 12 recovery regressions, 8 selected shared-host,
outer-journal and verified-image regressions, 9 Docker parser/push tests, and the
fresh offline packed-consumer test. Asset inventory, syntax, strict public types
and whitespace checks passed. No live Docker, Azure or provider operation,
installed-skill update or publication occurred.

### Safe Docker failure diagnostics

Docker progress errors now retain a closed category, HTTP status, record index
and optional numeric build step/total, instruction name and exit code. The safe
projection is sealed into host failure receipts and new outer execution
journals/status. Raw messages, commands, URLs, image names and credentials remain
excluded. Unknown/malformed output stays explicitly inconclusive; categories
are reported clues, not verified root causes. Earlier failed receipts remain
unchanged and consumed. No live execution or Docker configuration change occurred.

Offline verification passed: 9 parser/push tests, 5 selected host regressions
and 1 outer-journal/status regression, plus asset inventory, syntax, strict types
and whitespace checks. The journal regression rejects extra/invalid diagnostic
fields and successful outcomes carrying failure metadata, and accepts historical
failed events without diagnostics while preserving the no-replay barrier.

### Bounded generated query arguments and date ranges

| Surface | Implemented behavior |
| --- | --- |
| Compiler/shared runtime | All four generated hosts; up to 20 inline scalar query parameters; fixed origin/path, safe encoding, strict schema and value bounds |
| Calendar-date rules | Valid `YYYY-MM-DD`, explicit ordered required date pair, configurable maximum elapsed days; no relative-date guessing |
| MCP inputs | Advertised schema; required/optional values without coercion or defaults; invalid arguments rejected before backend dispatch |
| Authentication | Existing Entra caller and anonymous/Key Vault backend modes unchanged; caller cannot override credentials or routing |
| Runners/proofs | Actual selected arguments validated and source/schema/range-bound; direct and gateway paths; unrelated historical proofs remain consumed |
| Compatibility | Parameter-free schemas unchanged; no edits to sealed projects or historical evidence; no new OAuth, path arguments, bodies or automatic pagination |
| Guidance | Skill, wizard text, capabilities, hosting guides and synthetic date-range recipe updated |
| Verification | Runtime/compiler focused checks 55/55; runner integration 86/86; discovery regressions 113/113; final historical-binding validation 21/21; parent package/wizard/skill/query integration 74/74 |
| Live status | Not live-qualified for parameterized requests; no Azure/provider calls or deployment performed |

The listed test sets overlap and are not a combined suite total. An initial
runner check overlapped source edits and failed pinned-build checks; rerunning
against stable source passed. This does not weaken build pinning or refresh old
approvals. The final validation-only rerun covered the subsequent historical
binding refinement.

### Documentation-first API discovery skill

| Surface | Implemented guidance |
| --- | --- |
| Entry point | Existing `copilot-mcp` skill routes API assessment/setup/prompt requests to its bundled discovery reference |
| Discovery | Official documentation or authorized local OpenAPI, bounded reads, sources and explicit unknowns; no backend probes |
| Compatibility | Current engine/schema checks; supported, partial, unsupported and unknown; no silent scope reduction |
| Preparation | Agent-authored private configuration, missing-input questions, local-write and exact generation reviews |
| Handoff | Optional grounded prompt, no credentials or transferred approval authority |
| Scope | Guidance only; no new runtime adapters/commands, installed-skill changes or live acceptance |
| Offline verification | 5/5 skill structure and synthetic schema checks passed; offline package dry-run includes the reference; asset inventory, syntax and strict public types passed |

Offline structural/package checks and synthetic schema cases cover this guidance;
they do not establish that an agent follows it reliably in a live conversation.

### Guided CLI coverage and wording

| Surface | Implemented behavior |
| --- | --- |
| New setup menu | Native APIM, existing MCP, direct Container Apps, Container Apps behind APIM, App Service and preview Functions |
| Hosting generation | Prepared private recipe JSON; full configuration/token/destination review and explicit local-write confirmation |
| Saved-work review | Distinct APIM/reference, sealed source, execution-run and validation-run routes; no automatic continuation |
| Configuration review | Existing definition/resource choices plus hosting, execution and Container Apps infrastructure plans |
| Language and discoverability | Plain-language access choices, explicit recipe-file/preview labels, command-help entry and per-menu numbering |
| Recipe preparation guidance | Both matching template names/full paths shown before the workspace question; explicit manual copy/edit steps, separate no-auth/API-key copy commands, host-specific field checklist and ID lookup guidance; full edited file path required |
| REST API security guidance | Separates REST backend access from MCP caller sign-in; native APIM Entra restrictions and hosted no-auth/API-key-only support are explicit |
| Safety | No network, sign-in, build or deployment; existing folders and changed approvals rejected; cancellation preserved |
| Offline verification | 75/75 targeted guided/terminal/hosting tests passed; asset inventory, syntax and strict public types passed |

Hosting source authoring still requires a prepared recipe file; the wizard does
not collect all host settings field by field. Unsupported backend authentication
and operation profiles remain rejected. The terminal workflow does not grant
live runner authority or generate an HTML handover implicitly.

### REST authoring compatibility

The approved offline correction admits literal dotted backend filenames,
retains typed string-length/integer-range bounds through OpenAPI and APIM
query guards, and honors an explicit private authoring workspace. Default
workspace Windows ambiguity and symlink/junction protection is preserved.
Synthetic five-tool coverage selects the intended current-weather tool
explicitly rather than relying on sorted operation order. Historical
authoring/proof identifiers and one-use approval semantics are unchanged.

This is local engineering, not Azure deployment, provider entitlement,
authenticated discovery, consumer registration or publication. Initial
targeted execution had two regression failures: sorted synthetic-tool selection
and default-workspace Windows path validation; both received focused corrections.
The initial three-file run passed **293/295**; it is not reported as an all-green
run. After those corrections, complete authoring/compatibility checks passed
**21/21**, and the explicit synthetic five-tool native proof passed **1/1**.
Syntax and strict public types passed. The full native file and full repository
suite were not rerun after the corrections.

### Native REST pilot deployment

A private five-tool native APIM pilot completed foundation/finalize checks,
deny-first staging, secret-scoped access, gateway deployment, owned-resource
readback and shared-policy/unrelated-API preservation checks. Existing APIM,
vault, network and system identity configuration were reused without replacement.
Dedicated resource/discovery apps and home-tenant service principals were
configured and read back. Anonymous requests to both owned routes returned 401.

The owner explicitly accepted residual privileged-debug-trace/intermediary
logging risks for the limited pilot; query masking is not reported as complete
logging assurance. The immutable descriptor remains generation evidence;
deployment is recorded separately in private lifecycle history. Authenticated
discovery initially timed out during caller authentication without a capture.
A separately approved expected-user metadata-only attempt subsequently captured
all five tools. The earlier failure remains retained. No provider proof has been
dispatched. Business correctness and consumer acceptance remain unestablished.
Supported local SSO preparation and a clearly labeled locally authored native
HTML handover were saved privately. A separately approved private Windows
consumer setup subsequently created a draft Teams app and one secretless
HomeTenant/SpecificApp SSO registration through the guarded ATK executor.
The result remains `created-unverified`; expected-account portal settings
and scope verification are still pending. Exact additive resource-app and
owned-policy consumer-access changes were read back, preserving the original
Graph readback failure and separate reconciliation without replaying its PATCH.

The private WIQD project has two authored skills, original icons and the actual
OAuthPluginVault reference. A private ZIP now includes unchanged genuine observed
metadata through the correct package-relative `mcpToolDescription.file`.
WIQD static validation and exact six-file archive/identity/content checks passed.
APIM's observed schemas omit string-length/range keywords: an initial local
packager check stopped before writes, then the corrected helper recorded those
omissions without synthesizing schema fields or repeating discovery.
Static/archive success does not establish server-side deep validation or
consumer runtime acceptance. Owner-supplied legal pages are explicit placeholders.
The owner's first Cowork sideload reported a Microsoft-platform auth-configuration
lookup 404, before MCP endpoint access. The owner subsequently reported changing
the existing registration's app restriction and adding the short permission
name; the screenshot still lacks the required fully qualified portal scope.
That scope correction and post-change connection remain unverified. No agent
registration mutation, replacement, app extension or publication was performed.
No install, publication or native toolkit HTML-generator capability is implied.
Unused local publication
scaffolding was disabled; none of this adds an automatic toolkit/WIQD adapter.
Private identities, generated projects and live evidence are not stored here.

### Stabilized runner workflow and final regression

The [entry-point guide](reusable-validation.md#choose-the-entry-point), README
and CLI help now describe unattended hosting followed by owner-present sign-in,
plus independently reviewed existing-endpoint validation without redeployment.
Direct and gateway SDK tests verify a noninteractive post-hosting pause with no
authentication/provider dispatch, idempotent repeated pause, and completion
without duplicate build, upload or Azure writes.

| Check | Result |
| --- | --- |
| Asset inventory / syntax / strict public types | Passed |
| Full suite, default concurrency | 1091/1092; one direct-ACA header-key creation journey failed |
| That creation journey in isolation | 1/1 passed |
| Full suite with `--test-concurrency=4` | 1092/1092 passed; no skips |
| Production timeout changes | None; initial failure cause remains unconfirmed |
| Approved cost cleanup | Three superseded pilot apps verified absent; latest validated app and two pre-existing scenario apps retained |

The cleanup preserved shared infrastructure and all local evidence/locks.
One post-delete read returned an unclassified CLI error; complete collection
readback reconciled absence without repeating the mutation. No billing invoice
was queried, and remaining resources can still incur charges.

### Latest live validation outcome

**The uninterrupted build-through-proof runner passed.** A fresh, explicitly
approved run on the implementation merged in PR #5 completed the entire
direct-ACA fixture workflow in one process, without restart, repair or automatic
retry. It reported `execution-completed`, consuming seven steps, 41 logical Azure
commands and one provider call. Local journal/receipt digests and cross-phase
bindings were checked; the runner exited and its current locks were released.

| Validation surface | Same-run evidence |
| --- | --- |
| Build / zero-critical-high scan / nonroot smoke / registry upload | Passed |
| App deployment / readiness / health / release / reference | Passed |
| Expected-user sign-in / fresh authenticated discovery | Passed in the same runner session |
| Single `get_validation_fixture({})` call | `protocol-success` at `2026-10-26T15:26:06.865Z`; exactly one dispatch and proof |
| Discovery-to-dispatch pacing | 73.080 seconds; required minimum 65 seconds |
| One uninterrupted combined build-through-proof execution | Passed for this bounded direct-ACA fixture profile |
| Approved temporary-app cleanup | One DELETE; complete collection readback verified absence at `2026-10-26T15:26:49.388Z` |
| Retained resources | Three existing apps, shared infrastructure, registry images and local evidence preserved |
| Business correctness / negative-auth / FCC or WIQD consumer acceptance | Not established; overall execution readiness remains false |

Authentication remained memory-only. Cleanup used five separate bounded Azure
commands and has its own receipt; the immutable runner report still lists
cost-closeout as pending. Retained resources can still incur charges. This
successful new run does not rewrite earlier failed attempts or release consumed
proof budgets.

### Earlier existing-app validation outcome

**The existing-app sign-in-and-proof session passed.** Following the user's
renewed request, authentication and discovery completed in the same process as
exactly one `get_validation_fixture({})` call, returning `protocol-success` at
`2026-10-26T13:17:34.665Z`. Receipt bindings, exactly one dispatch/proof, the
greater-than-65-second discovery-to-dispatch interval and process exit were
verified. No token was persisted, and no new resource or rebuild was needed.

| Validation surface | Evidence from that earlier attempt |
| --- | --- |
| Build / scan / smoke / upload / app deployment / readiness / health | Passed in the earlier hosting execution |
| Expected-user sign-in / fresh discovery / single fixture call | Passed together in the subsequent interactive session |
| One uninterrupted combined build-through-proof execution | Not established; original execution remains timed out |
| Business correctness / negative-auth / consumer acceptance | Not established |
| Cost closeout | App remains deployed and billable; no cleanup performed |

This completes the requested bounded existing-endpoint proof, without rewriting
failed attempts or treating separate executions as a combined runner pass.

### Earlier authentication attempts on the same app

**Next-day sign-in-and-proof attempt stopped before discovery.** The separately
requested one-call session on the existing app ended at
`2026-10-26T13:11:37.962Z` with token-stage `AUTHENTICATION_TIMEOUT`.
No new capture, dispatch or proof was produced; no rebuild or Azure resource
creation occurred. The process ended, its failure evidence is retained, and no
automatic retry was started. The timeout does not establish a specific cause.

**Subsequent sign-in/discovery succeeded against the same deployed app.**
At the user's request, a fresh discovery-only operation retained an authenticated
capture at `2026-10-26T01:56:46.926Z` with `get_validation_fixture` in `tools/list`.
Its process ended; there are no tool dispatch or proof receipts for this endpoint.
No rebuild or additional app was needed. This is separate discovery evidence,
not repair of the earlier combined run or a passing full build-through-proof.
Tokens are not persisted for later unattended execution.

**Earlier combined run: all hosting gates passed, but sign-in timed out.**
After explicit approval, the exact stale shared identity mutex was archived
without changing old run locks, reservations or consumed evidence. The fresh
create-only execution passed the entire hosting chain and release/reference
generation. Authentication stopped at `2026-10-26T01:53:17.913Z` with
`AUTHENTICATION_TIMEOUT`, token stage. The process ended; no retry was started.

| Gate | Same-run result for that earlier attempt |
| --- | --- |
| Identity / preflight / build / scan / smoke / upload / qualification | Passed |
| App creation/readback / revision readiness / health | Passed |
| Release / endpoint-reference generation | Passed |
| Microsoft sign-in | Timed out at token acquisition |
| Authenticated discovery / single fixture proof | Not reached; no capture, dispatch or proof receipts |
| One uninterrupted build-through-proof run | Not yet passed |
| Cost / acceptance | App remains deployed and billable; negative-auth, business and consumer acceptance not established |

The write-ahead session provider budget remains consumed despite no tool
dispatch. Current host and shared identity mutexes were released normally;
historical locks remain preserved. Further execution is not an automatic replay.

### Earlier corrected-fixture and interrupted-run evidence

The next explicitly approved attempt stopped after one identity read because the
cancelled host process left a private-identity lock. No build, new app or provider
call occurred. The lock owner was confirmed absent; locks and prior attempts
remain retained. Planning now rejects an existing explicit-identity lock before
grant creation, and execution pauses without consuming host authorization if a
lock appears afterward. Lock-owner recovery remains separate and is not automatic.

The subsequent full run under clarified user approval passed app creation and
readback, then exposed a readiness-state compatibility bug: Azure's healthy
`RunningAtMaxScale` state was not accepted alongside `Running`. A bounded
independent read confirmed active/healthy/provisioned state at the one-replica
ceiling. Polling was cancelled and incomplete evidence retained; no provider
call occurred in that run. The shared readiness and health checks now accept
both documented healthy running states, without accepting degraded, unknown,
inactive or unhealthy revisions. This run is not recorded as an end-to-end pass.
The correction passed **12/12** focused full-host, deployment-only, ordinary
running-state and negative health-state regressions, plus inventory, syntax and
strict public types. No old grant was resealed to execute the changed code.
Follow-up full offline execution checks passed **5/5**: all four SDK journeys
(direct/gateway, with/without a backend key) and the single-sign-in paced-proof
case. These use synthetic services only and do not replace a live full-run result.

**The corrected fixture passed a real MCP call.** A separate interactive-session
runner completed expected-user sign-in, authenticated discovery and exactly one
`get_validation_fixture({})` call with `protocol-success`, retaining one dispatch
and one proof receipt. No token was persisted or provider call retried.

| Gate | Latest observed result |
| --- | --- |
| Build / scan / smoke / upload | Passed in the corrected live hosting run |
| App creation | Independently observed after the readback stop |
| Entra sign-in / discovery | Passed against the corrected endpoint |
| Single JSON fixture proof | Passed through the independent interactive-session runner |
| One uninterrupted create/deploy/prove run | Not yet passed; original run stays blocked |
| Business correctness / consumer / negative-auth acceptance | Not established |

The separately approved corrected GitHub JSON-blob run passed identity,
infrastructure preflight, build, scan, smoke, upload and image qualification.
Its app readback stopped `unknown-no-replay`, with zero provider calls. A separate
exact ARM read confirmed the app existed and its latest revision was ready.
The mismatch was Azure's `resourcegroups` spelling inside the assigned-identity
dictionary key. The comparison now handles known ARM IDs case-insensitively
without allowing missing, extra, different or case-duplicate identities.
The correction passed **68/68** host/deployment regressions in a final run with
repository files held unchanged, plus inventory, syntax and strict public types.
The consumed run stays blocked. New-endpoint authentication and proof were
established by the separate live session above, not by this read-only diagnosis.
Full create/deploy/prove remains unpassed.

### Earlier live fixture outcome

The user-directed existing-endpoint `mcp-session` retained all earlier history
and reached one real tool invocation. It is a completed validation attempt with
a failing fixture result, not a passing end-to-end acceptance.

| Gate | Observed result |
| --- | --- |
| App deployment / health | Independently confirmed after the earlier runner readback mismatch |
| Entra sign-in / tool discovery | Passed for the expected user and exact endpoint |
| Single fixed fixture proof | One dispatch; `tool-error`, no retry |
| Failure diagnosis | Backend returned HTTP 200 but an unsupported content type; confirmed by bounded app-log inspection |
| Full create/deploy/prove runner | Not yet passed in one live run |
| Consumer / negative-auth acceptance | Not established |

Replace the raw repository-file fixture with a genuinely JSON-serving endpoint
before a newly reviewed deployment/validation attempt. Do not loosen the runtime
content-type contract, erase consumed history, or infer another call from this
diagnosis. The same-project proof-history review retained the aborted discovery
as `not-proof`; no new reference was created to evade it.
The corrected fixture targets GitHub's documented JSON blob API with a locally
resolved immutable blob ID. Its additional app and ongoing charges were
subsequently approved and the hosting run above reached deployment. Its separate
interactive-session proof then passed once, as recorded above.

### Push completion and existing-image deployment

The runner now recognizes classic Docker auxiliary digests and containerd tagged
digest completion, without accepting partial/error streams or weakening image
binding. The original pilot response was not retained; this reproduced parser
gap is a supported explanation, not proof of the exact historical failure.

The separate [verified-image deployment contract](verified-image-deployment.md)
is implemented for eligible direct-ACA push-unknown parents. It binds retained
source and scan evidence, exact image/target/private identity, fresh approval and
resource limits; it preserves the old run and target reservation and prevents a
new output from replaying a continuation. No build, push, role/secret operation,
discovery or provider proof is included.

Focused review found no significant issues; **68/68** targeted checks passed.
Additional parallel orchestration/packed-consumer verification passed **41/42**.
The lone anonymous-runner unknown-outcome failure did not recur in an isolated
fresh synthetic run (**1/1**); its parallel cause remains unconfirmed.
**No successful end-to-end live reusable runner is established by these checks.**
The separately reviewed deployment-only attempt subsequently created the app,
but stopped unknown/no-replay during readback. A separate exact ARM read observed
`Succeeded` and matching latest/ready revisions. The incompatibility was Azure's
`Http` enum spelling versus literal `http`, not a different transport; location
display-name normalization was already supported. The correction normalizes only
the ingress transport enum, preserves strict URL/path checks and surfaces explicit
readback mismatch codes. The synthetic Azure fixture now emits the observed enum
form, with negative controls for different transport and URL path case.
The correction passed **4/4** focused host/deployment/negative-readback checks;
follow-up review found no significant issues. No deployment replay or historical
receipt rewrite occurred. A separate bounded HTTPS health GET passed with 200 and
the exact expected body. The subsequent separately reviewed existing-endpoint
runner aborted during session/discovery after approximately its ten-minute
limit (`ABORTED`, `failed-no-capture`). It recorded no successful discovery/proof;
its write-ahead one-call budget remains consumed, not a confirmed provider call.
Sign-in completion is not established by the durable evidence. That attempt is
preserved without retry. The original runner and the endpoint validation are
not passing end-to-end runs.

Cancellation diagnostics were also corrected: future aborted Entra operations
retain only the sanitized authentication/metadata stage rather than dropping it.
Original failed evidence is unchanged; no sign-in outcome is inferred or
authentication challenge retained. Discovery and delegated-session regressions
passed **120/120**, including durable cancellation diagnostics and no-replay.

### Bundled runtime live pilot

PR #4 merged as `3fb492b`; focused review and all four Ubuntu/Windows,
Node 22/24 CI jobs passed. The subsequent separately approved live attempt
established the following results without weakening the security policy:

| Gate | Result | Remaining work |
| --- | --- | --- |
| Private identity / infrastructure / build | Passed | No new consumer acceptance implied |
| Image binding / vulnerability scan | Passed: zero critical/high, 25 medium and 10 low findings | Findings remain visible; this is image-specific, not an upstream dependency upgrade |
| Scanner completeness / bundle exclusions | OS and 13 npm package records retained; Express, body-parser and build-only esbuild absent | Preserve truthful used-component metadata in future images |
| Network-disabled nonroot smoke | Passed, no provider call | Live caller rejection and consumer behavior remain separate |
| Registry push | Original receipt remains unknown/no-replay; subsequent approved read-only ACR lookup confirms the exact tag matches the scanned image digest | Investigate the runner's push-result handling without replaying the upload or rewriting the original receipt |
| Deployment / discovery / proof | Not reached; zero provider calls | Resolve the push evidence gap before any newly reviewed mutation |

The attempt consumed 11 logical Azure commands. No app creation was dispatched.
Immutable receipts and both consumed runs are preserved privately. The bounded
read-only registry check completed using two private-identity read commands and
local CLI help. It confirms the upload reached ACR, not a successful original
runner receipt, deployment authorization or permission to resume the consumed run.
The earlier pilot table below remains historical.

### One-plan bounded execution

PR #3 is merged (`214df63`); its final Ubuntu/Windows and Node 22/24 matrix
passed. The first separately approved live attempt passed private identity,
infrastructure preflight and image build, then stopped in scan. No image push,
app creation or provider proof occurred. The consumed run remains unchanged.
Diagnosis identified OCI manifest IDs versus Trivy config IDs. The follow-up
fix verifies exported config/manifest/layer bytes and ordered scanner diff IDs,
retains rejected reports privately and emits allowlisted failure reasons.
Its execution regressions passed **74/74** with inventory, syntax and public
types. Live qualification remains pending, not retroactively passed.

| Pilot gate | Result | Remaining work |
| --- | --- | --- |
| Private identity / infrastructure preflight / build | Passed in the approved attempt, without another sign-in | No consumer or runtime acceptance implied |
| Scanner image binding | Original attempt inconclusive; corrected and offline verified | New reviewed build/run, never replay the consumed attempt |
| Zero-critical/high policy | Original image blocked: diagnostic report lists HIGH `CVE-2026-111181`, `body-parser` 2.3.0 | Fixed distribution remains unavailable through the configured feed. Approved alternative bundles new container runtimes without unused Express/body-parser; fresh image scan still required, without weakening policy |
| Smoke / push / deploy / discovery / proof | Not reached | Binding and security gates must pass first |
| Caller rejection / consumer / cost closeout | Not established by this attempt | Preserve separate acceptance and ownership boundaries |

New container generation now includes a locked build-only bundler and sealed
build script. Final images copy the bundled distribution with truthful
contributing-package metadata, license texts and digest inventory, not the full
installed dependency tree. Direct ACA, ACA/APIM and App Service share this path;
Functions and historical projects are unchanged. Source installs still contain
the complete SDK dependency tree. This is packaging remediation, not an upstream
dependency fix or a passing live vulnerability scan.
Local verification: **90/90** packaging/hosting/handover/packed-consumer checks
and **74/74** execution regressions passed with zero failures/skips/cancellations;
asset inventory, recursive syntax and strict public types passed. The bundle
is reproducible, independently executable, retains its component notices and
rejects outside inputs, unlocked build tools and missing licenses. All three
container families pass anonymous and API-key backend runtime checks. New CI
matrix and live image qualification remain separate, unperformed gates.

The separate `mcp-execution-*` contract is implemented across the five existing
creation families. Its explicit reviewed grant expires within 24 hours and pins
definition/build, identity, resource templates, downloads, limits and one proof.
Legacy v1/v2 phase approvals do not gain future-operation authority. The outer
journal binds exact child approvals and history; failed, unknown or interrupted
dispatch stays consumed. Offline synthetic tests exercise the adapters and
orchestrator; no new live validation, provider attempt or publication is implied.

| Family | New automatic path | Remaining live / human boundary |
| --- | --- | --- |
| Direct Container Apps | Generate, pinned build, zero-critical/high scan, isolated smoke, push, create/readback/health, release/reference, discovery/proof | Existing directory/resource prerequisites; live build/cloud qualification; MFA, provider and consumer acceptance |
| Container Apps behind APIM | Direct path plus selected gateway creation/readback | Live gateway/conditional-create qualification, bypass and two-token negative acceptance |
| Native APIM REST | Existing guarded private account, foundation/finalize/gateway/reconcile and protocol operations under one grant | Existing proof restrictions and genuine prerequisite/secret evidence |
| Existing MCP | New reference and anonymous/Entra discovery/proof without cloud authority | Provider-owned deployment and consumer behavior; unsupported caller authentication |
| MCP proxies | Guarded v2/v3 lifecycle and memory-reused discovery/proof | Experimental v3 restrictions, upstream compatibility and unsupported OAuth/password profiles |

Eligible SDK/existing Entra paths share one short memory session. Native/proxy
separate phases lazily reuse matching caller authentication in the same process;
no MCP refresh token/cache or cross-process sign-in promise is added. Azure uses
the explicitly selected private identity, not a shared account switch. Actual
SDK startup/health can establish injected-key presence, not provider validity,
rotation or independent Key Vault access. Genuine owner evidence can be supplied
once; consumer/negative tests are never manufactured. Resource ceilings are not
a monetary cap, and local locks are not a distributed cloud lock.
See [the execution contract](reusable-validation.md#bounded-execution-separate-contract-version-1).
The older v2-only table and test counts below remain historical.

Baseline `1379297` passed the full `npm run validate` gate:
**1022/1022**, with zero failures, skips or cancellations on Windows. Inventory,
recursive syntax and strict public types passed. This includes complete
synthetic direct/gateway SDK journeys with both anonymous and key backends,
host health/readback, native/proxy caller reuse, one-proof/no-replay and
parent/child integrity checks, legacy regressions and the fresh offline packed
consumer. Subsequent PR review fixes policy readback without requiring optional
format metadata, binds exact nonempty proof arguments in one-session execution,
and canonicalizes GUID authentication identities while preserving scope/URI
case. Regressions cover documented policy responses, changed policy rejection,
parameterized one-call execution and signed mixed-case identity configurations.
The 1022-test baseline predates these corrections.
Directly affected regressions passed 79/79; after aligning creation/handover
reference checks with canonical runtime identities, the mixed-case full SDK,
handover and foreign-reference checks passed 3/3. The final PR revision still
requires the configured Ubuntu/Windows and Node 22/24 CI matrix.
Clean-CI fixture corrections await nested Node 22 subtests, make diagnostic
timestamps distinct, and use native symlink-test paths; their local regression
run passed 107/107. Fresh packed-consumer installation now uses a deterministic
lock and private verified tarballs without registry metadata. Root and generated
runtime locks share the existing recipe's `fast-uri` 3.1.8 pin. Tests remain
offline; no additional runtime authority or live qualification is introduced.
Actual Azure conditional creation, downloads, provider compatibility and
consumer acceptance remain live-unqualified.

### Bounded backend diagnostics

Newly generated SDK runtimes retain fixed backend failure categories and optional
numeric HTTP status in operator logs. The MCP client error remains generic;
URLs, credentials, response bodies, headers and raw exceptions are not logged.
Timeout/cancellation, HTTP rejection, content/size/JSON/read failures and rejected
credential reflection can be distinguished without retrying the tool. The
request-rate documentation now explicitly counts all MCP POSTs, including
discovery and proof preflight. This is a source improvement, not a deployed
change, retroactive diagnosis, new proof authority or a passed live validation.
The focused offline container, API-key and hosting run passed **35/35** checks,
including exact log shapes, secret-bearing failures, request/body cancellation,
the actual 10-second timeout and the 1 MiB response boundary. Asset inventory and
strict public types passed. The full suite was not rerun for this increment.

### Debian 13 runtime profile

Container recipes now also accept explicitly digest-pinned
`gcr.io/distroless/nodejs22-debian13:nonroot` runtime inputs. Debian 12 remains
supported; existing sealed source, image bindings and historical evidence are
not rewritten. Both profiles retain Linux/amd64, nonroot, exact source/build
correspondence, fresh scan/SBOM/smoke evidence and the zero-critical/high policy.
Functions remains source-only. This is an additive input capability, not a
claim of a qualified image or a completed live validation.
The focused offline hosting, registry and qualification run passed **30/30**
checks, including Debian 13 generation/review for all three container recipes,
unchanged Debian 12 admission, source/build mismatch and high-finding rejection.
Asset inventory and strict public types passed. No full-suite or live result is
claimed for this increment.
### OAuth/OBO backend pilots

On the isolated authentication branch, direct ACA and ACA+APIM now have
explicit application OAuth, hosted per-user PKCE and same-tenant Entra OBO
runtime profiles. Client secrets and certificate assertions use dedicated
versioned Key Vault references. Per-user sessions are memory-only, bounded
and single-process; no provider token is exported or persisted. V3 validation
adds owner auth gates and explicit proof effects without changing v1/v2
profile admission. Generation, source/release/reference binding and handover
include the new runtime assets. See [the contract](backend-oauth.md).

The frozen `npm run validate` gate passed **969/969** offline tests with no
failures, skips or cancellations, including expanded auth cases, the v3 full
creation/discovery/proof/status/handover journey, retained v1/v2 contracts and
the fresh packed consumer. Final case-insensitive portal-app/credential
separation and closed auth-origin metadata checks then passed **21/21**
focused OAuth tests and the full synthetic v3 journey, plus inventory,
recursive syntax and strict public types. The full suite was not rerun after
those fixes or these result-recording documentation edits. All 163
local README/guide links passed. One earlier full run was intentionally stopped
to finish callback/revocation refinements; it is not counted as a completed gate.

Username/password profiles are design-only pending a selected
backend; ROPC is excluded. No live login, provider/cloud call, deployment,
publication, integration/merge or consumer qualification has been performed.

### Priority: reusable fresh-creation runners

This subsection records the v2 implementation checkpoint, not the current
OAuth backlog. The separate ACA-only v3 pilots above now cover explicit OAuth
and OBO; v2 and the bounded execution runners still reject those profiles.

V2 creation runners are implemented through the same `mcp-validation-*` family,
preserving the v1 existing-deployment contract. The focused integration gate
passed **164/164** tests with zero failures/skips/cancellations, including fresh
packed CLI coverage. After an Azure/MCP terminal-label refinement, a subsequent
**8/8** focused check covered private identity, real finalize delegation, uncertain
gateway barriers and CLI feedback; its mocked executor preserves the existing
per-command identity readbacks. Start pins a private definition/build and explicitly declared related
endpoint histories; each next/run approves one existing generator, artifact,
private APIM lifecycle or MCP protocol operation. Failed/unknown/dispatched
purposes stay consumed, including across explicitly related replacement references.

| Priority family | Implemented runner scope | Not yet qualified / unsupported |
| --- | --- | --- |
| Direct Container Apps | Fresh SDK source, release, reference, Entra caller discovery/proof; header/query Key Vault backend keys | Actual builds/feed/image/deployment and negative/rotation/consumer gates remain separate; SDK OAuth/OBO backend unsupported in v2 |
| Container Apps behind APIM | Same plus actual host/backend origin, gateway release and bypass checkpoint | Actual gateway deployment and two-token enforcement still need live qualification |
| Native APIM from REST | Private account, existing foundation/finalize/gateway/reconciliation and protocol planners; key and existing Entra backend profiles | Header-key unannotated proof unsupported; query-key, delegated fixture and managed-identity Graph proof remain narrow, not universal |
| Existing MCP / proxies | New local existing reference; Entra/anonymous discovery and annotated proof; guarded proxy v2/v3 lifecycle | Existing API-key caller/OAuth login unsupported; v3 header only and experimental; provider compatibility needs controlled live evidence |
| Subsequent auth work | OAuth/OBO now implemented as separate ACA-only v3 pilots, not added to v2 | Username/password remains design-only; no bounded OAuth host executor, provider qualification or ROPC |

Build/deployment/negative/consumer checkpoints are explicitly owner-reported;
they are not replaced with synthetic passes. SDK handover and MCP recovery
archive use their existing separately approved exporters. No live operation,
installed-skill update, package publication or merge is part of this increment.
See [the v2 contract and support matrix](reusable-validation.md#fresh-creation-runners-version-2).

Prior frozen candidate `d9d091d` passed the complete offline gate **925/925** with
zero failures/skips/cancellations. Subsequently, separately approved real Entra
metadata discovery passed without a provider tools/call; the older provider proof
remained consumed. This is authentication/discovery evidence only, not fresh
creation, full consumer acceptance or qualification of these new v2 runners.
The full repository suite was not rerun for v2. Syntax/public types and asset
inventory passed; final closeout documentation records these scoped results,
not a new full-suite or live qualification.

### Reusable existing-deployment validation

The first `mcp-validation-*` scenario targets a sealed direct Container Apps
source and its existing Entra reference, not fresh deployment. It adds private
immutable run definitions, append-only checkpoint/intent/result events and
local JSON reports. Existing discovery/proof/session and handover executors
retain exact phase approvals and consumed barriers. Valid capture reuse,
separate terminal proof approval, historical result reuse, owner declarations/
deferrals, fresh-process continuation and incomplete handover are wired.
Build/input changes fail closed; unknown dispatch and locks do not auto-retry.

Focused offline integration passed **154/154**, with zero failures, skips or
cancellations (about four minutes on Windows). This includes 14 runner
regressions plus adjacent session, handover, feedback, public-boundary and
fresh packed-consumer coverage. Inventory, syntax and public types passed.
Closeout documentation followed the run; no full-suite or live result is claimed
for this increment. The older 911-test full gate below remains historical.

| Validation scenario | Implemented / offline result | Remaining live gate |
| --- | --- | --- |
| Local run and fresh-session continuation | Passed; pinned build/source/reference/release, exact approvals, private immutable inputs and append-only reports | Select the actual frozen candidate and existing deployment |
| Discovery and one-call proof | Passed with synthetic transport; one in-memory sign-in, separate proof approval, declined-proof capture reuse | Owner sign-in and separately approved real discovery/proof |
| Failed, unknown or historical proof | Passed; no replay through new runs, changed user/assertion, checkpoints, refresh or export | Owner reconciliation of actual unresolved outcomes; no retry inferred |
| API-key and FCC checkpoints | Passed; resolution gate, batched owner findings/deferrals, source-operator waits, no verification inflation | Actual platform reference/readiness, registration, FCC/admin/audience and consumer UI actions |
| Private handover and packaged CLI | Passed; incomplete snapshots, report digest, exact release binding and no network/process effects in packed local journey | Review private export; deployment/consumer acceptance remain separate |

Cloud readback/deployment, Key Vault resolution/rotation, registration/FCC,
negative caller checks and consumer UI acceptance remain separately reviewed
operations. See [the operator/agent guide](reusable-validation.md).

### Validation readiness hardening

The owner requested fixes for the readiness review before live validation.
The confirmed generic-assertion Status/Resume incompatibility and generated
public-npm-only build path are fixed and integrated. Shared strict receipt
validation projects bounded assertion findings through status, resume,
diagnosis and handover; export/restore preserves bytes and consumed barriers.
All four SDK recipes accept optional `npmRegistryUrl`, with historical public
npm as default. Generated lock URLs, npm configuration, Docker install and
release/handover reviews bind the selected credential-free HTTPS feed while
preserving versions/integrities. Old sealed projects remain unchanged.
Eight focused evidence regressions and 69 child registry/hosting checks passed.
The evidence child additionally passed 550 adjacent offline checks covering
historical native/Tavily contracts and retained evidence compatibility.

The parent work adds `npm run validate` (read-only inventory check, recursive
JavaScript syntax, public types and full offline tests), a Windows/Linux
Node 22/24 CI matrix, explicit wizard/skill project routing and
[a pinned-candidate acceptance checklist](validation-readiness.md). Thirteen
focused parent checks pass, including fresh-process pause/resume through all
four source/release/reference/auth-preparation/handover journeys. These perform
no provider calls and do not qualify real hosting or registration. The CI
matrix has not been executed as part of this local work.

Do not validate an unspecified `main` checkout or old installed skill as though
it were the feature candidate. Merge, installed-skill replacement, live tests
and deferred full Windows registration remain separate decisions.

Final integrated validation at **`eaba3dd`**: `npm run validate` passed **911/911**
tests with zero failures, skips or cancellations (about 21 minutes on Windows).
This includes the fresh offline packed consumer, four hosting pause/resume
journeys, registry propagation, evidence readers and historical contracts.
Read-only inventory, recursive source/CLI/maintenance syntax and public types
passed. All 140 local README/guide file links passed a separate read-only check.
The candidate build digest was
`sha256:b76a13fbf6a63ff4df9b3ba5ea2926aba42c8a9dc32655908b849706e745e854`.
Subsequent closeout documentation changes record this result; they are not a
claim of another full run or live readiness.

The first consolidated run at `99aaaa4` passed 910 tests with zero assertion
failures but cancelled the packed journey after its five-minute outer deadline.
The expanded journey now has a ten-minute test-only budget; all individual
30/60-second subprocess limits and production deadlines remain unchanged.
It passed alone in about three minutes and in the complete rerun in about
four and a half minutes. No test was skipped or removed to obtain the final pass.

| Readiness gap | Engineering outcome | Remaining qualification |
| --- | --- | --- |
| Generic assertion Status/Resume | Fixed; strict shared validation and bounded projection across readers, recovery and handover | New live proof remains separately approved and consumed once |
| Approved-registry builds | Explicit sealed feed selection for all four hosts; pinned lock data and isolated Docker npm configuration preserved | Actual feed downloads/container build and Functions remote-build behavior |
| Candidate/version drift | Commit/build/skill pinning instructions and explicit project routing | Use the selected checkout/package; merge and installed-skill update are not automatic |
| Consolidated regression | Full 911-test offline gate passed; Windows/Linux Node 22/24 CI configured | CI matrix has not been run here; local success is not cross-platform qualification |
| Pause/resume guidance | All four source/release/reference/auth-preparation/handover journeys exercised through fresh CLI processes | Real owner actions, provider authentication and deployment remain separate |
| Acceptance coverage | Per-host gates, evidence/stop conditions and private outcome-record guidance documented | Controlled live validation; full native Windows registration remains owner-deferred |

### Deployment handover implementation

The four sealed SDK hosting recipes support separately reviewed
`mcp-handover-schema/plan/bundle` exports. Each output includes two-tab offline
HTML, configured SVG/editable Excalidraw architecture, original source/templates,
optional source-matched release files and a structured integrity manifest.
The repeat guide maps destination edits to files/fields, distinguishes supported
CLI steps from manual/approval-required actions, preserves host-specific ordering
and highlights registry policy. The skill and generated projects surface this
at completion or a pause, without silently exporting private data.

Configuration, owner declarations and scoped historical observations stay
distinct. Missing evidence stays pending; deferrals, failures, waiting and
consumed calls remain intact. No new provider/consumer qualification, live
deployment, package installation or registration is implied.

Final focused offline validation passed **57/57** tests with zero failures,
skips or cancellations, including 20 handover tests, adjacent hosting/API-key,
release, image-review, operator and CLI contracts, and a fresh packed consumer
with runtime networking/provider subprocesses denied. Syntax and strict public
types passed. The synthetic local-browser preview passed tab/keyboard, copy and
copy-failure, light/dark, print and mobile checks with zero external page
requests; the generated PowerShell review script parsed successfully.
The full repository suite was not rerun. No live operations or new consumer
qualification were performed.

### Native Windows SSO implementation

2026-10-22: the owner prioritized native Windows SSO with Linux/WSL optional.
The separate spike demonstrated owner-reported Windows sign-in/no Teams
disruption; it did not implement or complete a registration executor.

The existing `mcp-auth-execution-*` phases now accept explicit
`authenticationMode: "windows-user-managed"` plus `sharedProfileReviewed: true`.
This admits secretless Entra SSO through pinned ATK 1.1.17 using its normal
profile, Credential Manager and possible broker. It is **not project-isolated**.
Linux remains the isolated SSO/custom-OAuth path; omission of the mode preserves
the historical Linux default. No automatic fallback, credential copying,
shared Azure account change, provider installation or Docker requirement exists.

Windows execution uses the public Node CLI entry directly, with bounded
noninteractive output, exact-PID/tree cancellation, per-user toolkit phase
locking and explicit account/selected-tenant review. Unconfirmed termination
retains both locks and job files. Close deletes only the owned job directory,
never shared caches/logs, Credential Manager contents or the user's sign-in.
Preparations and historical Linux sessions/receipts remain readable. Changing
mode or session does not reopen a consumed registration target.
The complete native Windows registration journey remains live-unqualified.

Final focused offline validation passed **111/111** tests with zero failures,
skips or cancellations. Coverage includes both modes' SSO/AnyApp-to-FCC flows,
Linux OAuth compatibility, cross-mode consumption, identity and termination
failures, historical preparation/result contracts, CLI feedback and a fresh
packed consumer. The 11 Windows provider tests include actual native execution
and exact-PID termination of a synthetic Node child, plus owned filesystem
cleanup; no real ATK, credential store or provider endpoint is used. The packed
CLI initializes, inspects and closes a synthetic Windows session while runtime
networking/provider subprocesses are denied. CLI syntax, strict public types
and 86 local documentation links passed. No full-suite rerun, live sign-in,
registration, dependency installation or installed-skill update was performed.

### Hosting pilot feedback implementation

The owner reported completing the API Ninjas / direct Container Apps end-to-end
pilot on 2026-10-22. This is owner-reported acceptance, not an independent audit
of consumer execution, UI labels, legal readiness or rollout. Private artifacts
and identities are not copied here; consumed proofs remain consumed.

| Package | Feedback IDs | Implementation status |
| --- | --- | --- |
| Correct FCC onboarding | R14, R15, R20 | Implemented: shared qualified portal scope, route guidance and bounded wrong-resource troubleshooting. 137 focused offline tests passed, including historical bundle compatibility |
| Operations and waiting states | R04, R07, R10, R22 | Implemented local operator journal: exact-purpose reservation, pre-dispatch unknown state, metadata outcome records, immutable chained history, waiting/resume and derived milestones. Five offline tests passed. No cloud executor or host scheduler change; host must honor waiting |
| Image hardening and provenance | R02, R05 | Implemented: explicit digest-pinned multistage/distroless nonroot generation, no mutable default, source/image-bound scan/SBOM/smoke review and optional release import. 35 targeted offline checks passed. Actual image build/run and signed attestation verification remain separately qualified |
| Preserving updates and migration | R16, R17, R18, R19 | Implemented local review profiles: additive Entra patch/semantic readback, separate Container Apps image-only template, exact-preview checks, asynchronous readiness and auth-impact stages. Six focused checks passed. No automatic mutation or live baseline attestation |
| Supported operator path | R01, R03, R08, R11 | Implemented: direct bootstrap, guarded directory handoff, metadata-only secret review, separate engine/host/container diagnostics and exact-digest private ACR pull with private identity and memory-only registry credentials. Cloud build/deployment remain separate operator actions; live qualification pending |
| Authentication and milestone UX | R06, R13, R21, R23 | Implemented: real-terminal handoff, phase-aware policy deferral, owner-reported milestones and optional 15-minute single-process discovery/proof auth reuse with a separate exact proof approval. Default separate commands remain unchanged; no persistent/shared token cache |
| First-call assertions and closeout | R09, R12 | Implemented: bounded same-call array/string profile for an unused existing-MCP proof, anti-retrofit/replay checks, explicit new-source scale-to-zero, cost/ownership/closeout review. No actual teardown or new provider call |

These R01-R23 identifiers refer to the pilot retrospective, not the older `R1`
archive backlog. Implementation authorizes no live mutation, sign-in, call,
registration, publication or cleanup of the deployed pilot.

Implementation milestones on `svarukala-custom-federated-connectors`:

| Commit | Scope |
| --- | --- |
| `8f233e0` | Qualified FCC scope and versioned, backward-compatible auth handoffs |
| `6b7fb1c` | Immutable operation journal and explicit waiting/resume handoffs |
| `8f799b3` | Reviewed digest-pinned image inputs and image-bound qualification metadata |
| `632b511` | Preserving update previews, semantic readback, readiness and migration review |
| `89406f4` | Bootstrap, terminal/policy/milestone UX, same-call assertions and closeout |
| `4b531e6` | Restrict container image inputs to the supported `linux/amd64` profile |
| `91d5fbd` | Approved host diagnostics, private ACR pull and bounded single-process MCP sessions |
| `577201a` | Docker-compatible padded registry authentication and focused test organization |

First-pass validation: the full offline `npm test` run at `89406f4` passed **831/831**
tests with zero failures, skips or cancellations (about 19 minutes), including
the fresh packed consumer with runtime networking/subprocesses denied. After
the architecture correction, **22/22** focused hosting, image-review and artifact
checks passed; `npm run check`, `npm run test:types` and `git diff --check` also
passed. The full suite was not rerun after that narrow correction. No actual
container was built/scanned and no Azure, M365 or provider operation was run.

Follow-up implementation adds `mcp-host-schema/plan/run`,
`mcp-host-account-plan/switch` and `mcp-session-plan/session`, with a `session`
terminal-handoff phase. Expanded offline coverage passed 139 checks for
host operations, discovery/proof, private identity, device code and bootstrap.
The full offline run at `91d5fbd` passed **854/854** tests with zero failures,
skips or cancellations (about 24 minutes), including the fresh packed consumer.
The final Docker header correction at `577201a` passed all **12 focused host
operation tests**, including every base64 padding length and the integrated
private pull. Two accidentally repeated tests were also moved out of a loop;
the historical full-run count includes those repeats. CLI syntax, strict public
types, whitespace checks and 112 local documentation links passed. The full
suite was not rerun after that narrow correction and test-only reorganization.
All new examples are synthetic; no real Docker/Azure/provider operation or
sign-in was executed. The private pull
uses the local Docker API, rejects insecure/debug daemon profiles, writes a
reservation before dispatch, checks the returned digest/platform and retains
unknown results without retry. Container diagnostics cannot auto-pull images
and clean up only their labeled temporary container. In-memory auth continuity
requires the exact expected user and cannot bypass re-listing or proof history.

These packages do not automate every retrospective request. The calling host
must enforce waiting; the toolkit does not
control its scheduler. Imported scans, baselines and owner results remain
declared metadata, not authenticated service attestations. Live qualification
of image execution, preserving deployment, secret resolution/rotation and
consumer behavior remains separate from these offline results.

Live qualification attempt on 2026-10-22, using implementation `47722e8`:
the standalone `host-npm-diagnostic` ran once against its fixed public npm ping
endpoint and returned `failed` at the `transport` stage, without an HTTP status.
The bounded intent/result are retained privately; no raw logs or private paths
are included here. The result does not establish a root cause or provider
readiness. No automatic retry, package installation or TLS bypass was performed.
Docker engine/container checks remain pending explicit trusted-engine selection;
private ACR pull and interactive discovery/proof remain pending explicit project,
identity, image/endpoint selection and their separate operation approvals.
No Azure, M365, provider call or deployed-pilot change was performed.

After the owner requested continued investigation, separate bounded diagnostic
requests narrowed the Node HTTPS failure to `EPROTO`; the selected DNS address
was IPv4. A direct Windows HTTP client comparison also failed with
`HttpRequestException`. An explicit TLS 1.2 comparison also failed with
`EPROTO` / `alert handshake failure`. These observations do not establish the
underlying network/TLS cause. Certificate verification remained enabled, redirects were
disabled, and no proxy settings were changed. Local pipe-directory inspection
found neither supported Windows Docker pipe; no Docker API was contacted or
engine started. At that point, qualification was treated as blocked on host
connectivity and Docker availability, in addition to the explicit cloud/auth
target selections above; the registry clarification below supersedes the
general host-connectivity conclusion.
The original failed toolkit result remains unchanged; follow-up observations
are retained separately and privately.

Registry clarification later on 2026-10-22: the owner confirmed public npm is
blocked by policy and an approved alternative registry is used. The repository's
existing `.npmrc` already selects that alternative. One bounded, credential-free
HTTPS comparison against the configured feed's `/-/ping` path received HTTP 404
with certificate verification enabled and redirects disabled. HTTPS reached the
feed, but that is not a successful npm ping, package restore or toolkit diagnostic
qualification. Both built-in host/container npm probes initially hardcoded
public npm. The follow-up implements optional approval-bound `registryProbe`
selection for an explicit HTTPS feed and either ping or a package-metadata URL.
Omission retains the original target; no npm configuration/authentication is
imported, and no fallback, redirect or install is performed. Both execution
paths check public DNS and pin the selected address. The exact URL/mode/package
are shown in the plan and bound to its approval.
Do not replace the approved feed or bypass policy. Docker availability and
explicit cloud/auth selections remain outstanding; original results are intact.

The updated `mcp-host-plan/run` subsequently completed a new, explicit
package-metadata connectivity probe against the approved feed with **HTTP 200**.
Its intent/result are retained privately, separately from the previous failures.
This is live host connectivity evidence only: no package was installed, response
content retained, Docker engine contacted or Azure/provider operation executed.
Container execution and private-pull/session qualification remain outstanding.
Validation of the registry change passed **18 focused offline tests** plus the
fresh offline packed-consumer test with runtime networking/subprocesses denied.
Coverage includes default-target compatibility, exact registry/package approval
binding, scoped-path encoding, credential/query rejection, DNS pinning, mixed
private/public DNS denial, redirects, TLS protocol errors, and the actual
container probe script under synthetic transports. CLI syntax and strict public
types passed. The full repository suite was not rerun for this change.

Docker follow-up on 2026-10-22: the owner approved starting Docker if necessary.
The supported Windows pipes were already available, so no start/restart or
context change was performed. A new `mcp-host-plan/run` engine diagnostic on
the explicit Docker Desktop Linux pipe **passed**, establishing Linux/amd64
and the required API 1.44 compatibility checks. Its intent/result remain private.
A separate read-only image inspection found `node:22-bookworm-slim` absent;
no pull or container execution was attempted. The earlier engine-availability
blocker is resolved, but container connectivity still needs a reviewed available
image and execution approval. Private ACR pulls and interactive authentication/
proof remain unqualified and require their own targets and approvals.

All toolkit rows below refer to the initial independent implementation
[`6463fea`](https://github.com/svarukala/Copilot-MCP-Toolkit/commit/6463fea8e6b6449b8631644cccdae6d8a9a8dea8).
See [handoff](handoff.md) for the recorded validation baseline, not a promise that
later edits have been tested.

| ID | Workstream | Status | Evidence / boundary |
| --- | --- | --- | --- |
| F1 | Independent package, CLI and bounded library | Implemented/offline verified | Fresh packed consumer; no originating checkout dependency |
| F2 | Copilot CLI guidance skill | Implemented/offline verified | Ships with package; user/project installation remains explicit |
| F3 | Bounded REST compiler and APIM generation | Implemented/offline verified | 13 pinned synthetic generation vectors; not universal REST-to-server generation |
| F4 | Private Azure identity, resource/app setup and guarded lifecycle | Implemented/offline verified | Separate exact phase approvals; no live requalification after extraction |
| F5 | Summary/progress feedback | Implemented/offline verified | JSON stdout; summaries/progress stderr; no inferred execution success |
| F6 | Resume, evidence layers and freshness admission | Implemented/offline verified | One separately approved phase; expiry never resets consumed purposes |
| F7 | Tavily first-call result assertions | Implemented/offline verified | Closed profile on a future unused proof only; no arbitrary evaluator |
| F8 | Safe evidence export, inspect and restore | Implemented/offline verified | Canonical ZIP + independent hash; imported identity/lock barriers retained |
| F9 | Local retained-evidence diagnosis | Implemented/offline verified | No network, login or auth-cache reads; unknown root cause stays unknown |
| F10 | Public extraction hygiene/provenance | Completed at baseline | 108 tracked paths screened; original license and 85 source hashes checked |
| F11 | Cowork project feature freeze | Published | Separate README/AGENTS notices on both Cowork branches; repo not archived |
| F12 | Interactive CLI welcome banner | Implemented/offline verified | ASCII-only welcome before the guided review notice/menu; terminal stderr only. Regression coverage preserves banner-free explicit commands, help, version, JSON and noninteractive errors; no execution or approval changes |
| F13 | User-oriented New / Resume setup | Implemented/offline verified | 49 focused tests including terminal CLI and fresh packed-consumer rehearsals; syntax/types pass. Source/auth questionnaire, fixed GET or selected OpenAPI import, shared resource selection and confirmed local generation. Resume/Advanced remain review-only; OAuth limits, Key Vault-only keys, no-overwrite/cancellation and JSON guards retained. No live operations or runtime qualification |
| F14 | Explicit public anonymous APIM | Implemented/offline verified | Native anonymous-backend fixed GET only; public/read-only declarations and bounded aggregate throttles on MCP + REST. Entra default, management identity, staging/inheritance/ownership and proof consumption preserved. No Entra resource-app or discovery-client requirement; FCC No Auth. Full offline suite: 770 passed; final public-mode rerun: 36 passed; syntax/types pass. Live qualification pending |
| F15 | Plain-language setup and visible next steps | Implemented/offline verified | Existing/new APIM and applicable Key Vault choices before IDs; names for new resources, exact IDs for existing resources. Short save question with full approval reference retained. Skill directs one-question intake and next-action offers without automatic deployment or bypassing local-only limits. 57 focused offline checks, including fresh packed consumer, passed; syntax/types pass. Installed skill copies unchanged; conversational/live behavior not yet requalified |

## FSI audience documentation and merge review

2026-10-18: the README now explains MCP in plain language, gives numbered
PowerShell setup steps and terminal/Copilot CLI choices, and includes a public
exchange-rate demo and a concise support table. AI-generated/as-is terms and
customer operational responsibility remain prominent. The configured dependency
feed is an explicit installation prerequisite, not a claim of public npm
reproducibility. Requested obsolete naming was removed from tracked files.

Read-only review of the accumulated branch against main found no significant
issues. Syntax, strict types, README file-link checks and CLI help passed.
The full offline run executed 774 tests: 773 passed and one expiry test failed
because its fractional mock clock could round the elapsed time below the exact
deadline. Both affected expiry mocks now use integer times; runtime code and
timeout limits are unchanged. All six targeted inspection-budget/expiry tests,
three independence tests and both expiry tests under the formerly failing
fractional clock origin passed afterward. The full suite was not rerun after
this test-only correction. No live provider or consumer qualification is implied.

Public npm follow-up: [a separate installation guide](public-npm-setup.md) now
covers explicit project-local registry selection and conversion of pinned
tarball URLs without deleting/regenerating the lockfile. Offline checks confirm
all 52 URL mappings, preservation of every other lockfile field, repeatability
and rejection of unexpected sources/missing integrity/unsupported lock format
before writing. PowerShell examples parse. Default feed configuration is
unchanged; fresh public-npm installation remains unqualified.

## Scenario and runtime qualification

Implementation details and all unsupported cases remain in
[the scenario matrix](scenarios.md). This table tracks qualification separately.

| Scenario | Independent toolkit implementation | Runtime / consumer status |
| --- | --- | --- |
| Native APIM REST, anonymous backend | Generation and narrow fixed-GET proof supported | Offline verified; no independent live requalification recorded here |
| Public anonymous native APIM REST | Explicit public fixed-GET profile, rate controls, guarded lifecycle/discovery/proof and FCC No Auth | Offline verified only; no new live Azure/APIM deployment, Copilot execution or recording |
| Native APIM REST, Key Vault API key | Header/query generation; narrower mapped query-key proof | Offline verified; generic/header-key native proof is not supported |
| Native APIM REST, Entra delegated | Same-resource token passthrough; controlled fixture proof | Offline verified; not generic OBO or arbitrary delegated APIs |
| Native APIM REST, system managed identity | Existing APIM principal and exact role prerequisites; fixed Graph profile | Offline verified; no independent live requalification recorded here |
| ACA REST backend OAuth/OBO, direct or behind APIM | Application client credentials, per-user code + PKCE and same-tenant OBO; parameter-free GETs; v3 validation with owner checkpoints | Implemented/offline verified pilots, not named-provider/live qualification; manual hosting, no bounded execution/host-execution support; App Service/Functions reject |
| REST username/password or Basic authentication | Design-only, not implemented | No runtime or consumer qualification; OAuth client authentication is not REST Basic authentication |
| Existing anonymous / Entra MCP | References plus separately guarded discovery/eligible proof | Provider-specific acceptance remains separate |
| Existing provider OAuth MCP | Reference descriptor | Login/exchange/discovery/proof unsupported on this path |
| Upstream API-key MCP proxy v2 | Generation and guarded provider-dependent flow | Compatibility caveats remain; not the automatic fallback for v3 |
| Owned-backend routing v3 | Explicit experimental flow | Offline packed coverage; not generally qualified for arbitrary providers |
| Tavily scoped v3 result | Closed first-call/dedicated profiles retained | Historical source success only; invalid-key initialization inconclusive; original calls consumed |
| WIQD package integration | Proposed, not implemented | No end-to-end acceptance yet |
| Actual Cowork execution | Outside standalone protocol proof | Unverified; package/protocol success must not be substituted |
| Custom federated connector onboarding | Local schema, plan, approval-bound JSON and observed metadata checks | Anonymous public-MCP pilot discovered, bundled and registered; admin reports Ready/enabled/everyone; consumer execution unverified |

## Prioritized demo work: custom federated connectors

User-directed priority on 2026-10-14: deliver FCC demo preparation in this repo
before the general WIQD handoff. See [FCC design and workflow](federated-connectors.md).
Local implementation approval is not approval for live identities or tenant rollout.

| ID | Work | Status | Evidence / remaining gate |
| --- | --- | --- | --- |
| FCC1 | Local FCC contract, readiness plan and no-overwrite onboarding bundle | Implemented/offline verified | `1ec9bc0`, extended in `13263f5`: 28 FCC tests; no root API expansion, network or registration |
| FCC2 | Synthetic demo recipe and packed CLI rehearsal | Implemented/offline verified | `13263f5`: existing-Entra and REST/APIM inputs exercised through fresh installed CLI with runtime networking/processes denied; [runbook](fcc-demo.md) |
| FCC3 | Entra SSO consumer compatibility | Owner reports secured FCC added; supplied screenshot shows one expected tool | Prior public-client discovery and resource readbacks retained. UI labels the unannotated tool Write; attributed consumer execution, actual rollout and consent-grant details remain unverified |
| FCC4 | Staged Microsoft 365 demo acceptance | In progress: anonymous MCP registration and rollout verified | 2026-10-15: toolkit discovered three read-only tools, wrote reviewed private bundle; admin confirmed custom connector Ready/enabled/visible to everyone under explicit user direction. Attributed Copilot execution remains unverified |
| FCC5 | Human copy/paste handoff instead of browser automation | Implemented | User-directed boundary: labeled FCC form fields, secretless SSO setup fields/steps and actual supplied registration references; OAuth reference preparation remains blocked with discovery/import unsupported |
| FCC6 | Fresh secured FCC onboarding handoff | One private local draft written and readback verified | Supplied developer fields, original SSO reference and one actual captured tool; manual-checkpoints-required, not execution-ready. Privacy/terms URLs resolve to placeholder pages; legal review, explicit audience, human submission and consumer verification remain |
| FCC7 | Retrospective: draft gaps, legal declarations and reference reuse | Implemented/offline verified | Missing developer fields produce blocked drafts instead of preventing preparation; declared placeholder policies block submission; existing SSO/OAuth references produce reuse instructions. Summaries expose policy status/expiry; human-wait guidance avoids duplicate sign-ins and repeated blocker messages. No live artifacts or resources changed |
| FCC8 | Read-only tool classification in the consumer | Read-only support review complete; remediation not implemented | Retained Learn tools declare readOnlyHint true; native APIM tool has no annotations. Pinned/latest documented native tool contract has only displayName, description and operationId; no supported annotation setter qualified. Renderer matches that contract; export preserves received hints. See [review and alternatives](federated-connectors.md#native-apim-annotations-and-consumer-classification); no live changes or calls |
| FCC9 | APIM proxy annotation fidelity (#8) | Offline regression coverage; live qualification pending | Proxy v1/v2/v3 generation, paginated JSON/SSE capture and FCC/plugin export preserve complete hints, explicit false and absence. Generated outbound policies do not rewrite responses; inherited policies/APIM filtering/runtime and consumer behavior are not verified |
| FCC10 | Native APIM annotation support (#7) | Public-contract recheck complete; native setter blocked | 2026-11-12 ARM reference and public REST schema still expose only displayName, description and operationId. Capabilities disclose the limitation; unannotated mapping/no-replay guards are retained. Empty/partial/unsafe hints cannot use the unannotated exception; no overlay or guessed ARM field |
| AUTH1 | Opaque authentication registration IDs | Implemented/offline verified | `2ffcda8`: leading punctuation, Base64 characters and trailing padding preserved; 35 FCC tests plus packed test |
| AUTH2 | Shared local SSO/custom OAuth preparation | Implemented/offline verified | Closed schema/plan/bundle, explicit restrictions, PKCE or versioned Key Vault reference; 38 auth tests plus 35 FCC tests, syntax/types; no provider execution |
| AUTH3 | SSO registration execution adapter | Implemented; one private Linux/ATK SSO registration created | Public ATK 1.1.17 returned a strictly parsed created-unverified receipt after identity review; consumed reservation retained. Broader provider qualification, resource settings and FCC execution remain separate |
| AUTH4 | Generic OAuth registration execution | Implemented; live qualification outstanding | PKCE or exact versioned Key Vault secret using a matching private Azure identity and bounded HTTPS read; child-only secret environment, no secret in toolkit durable artifacts |
| AUTH5 | Shared auth references for FCC/plugins | Local metadata/result import implemented; consumer execution unverified | Exact request/descriptor-bound created-unverified result import into preparation, then FCC; conflicts/stale approvals rejected. Plugin view remains mapping-required, not WIQD packaging |
| AUTH6 | Windows-first isolation assessment | Native precheck rejected; WSL offline fallback checked | Same-user redirection retained the Windows principal and resolvable broker/keytar modules; credential-store access was not exercised. Twelve focused Linux checks passed; private pinned ATK help ran with network blocked and no account cache. Windows-to-WSL synthetic callback passed. Real sign-in/registration remains unverified |
| AUTH7 | WIQD-style native Windows authentication | Source investigation complete; replacement adapter not implemented | WIQD 0.18.0 Core has account selection, no unconditional interactive logout and a browser switch. Its fixed Credential Manager encryption-key namespace is not scoped by redirected HOME. Private credential isolation and registration-only integration remain unqualified |
| AUTH8 | User-managed WIQD Windows handoff | Implemented; live operator journey unverified | Local schema/plan/bundle exports SSO/PKCE review actions, quoted operator commands and exact return mappings. No provider invocation, project edits, credential transfer or Linux requirement. WIQD owns its normal profile; whole-lifecycle review remains mandatory |
| AUTH9 | Explicit tenant-only SSO AnyApp validation compatibility | Implemented/offline verified; one live registration dispatch succeeded | Requested HomeTenant / AnyApp with the disclosed validation-only UUID; no app creation or later restriction switch. Service-side restriction readback and consumer compatibility remain unverified |
| AUTH10 | Preserve explicit tenant during ATK browser sign-in | Implemented/offline verified; one corrected private sign-in passed | Argument-driven ATK mode with human terminal I/O; matching public account/selected-tenant record observed, not token-issuer attestation; registration remains separate |
| AUTH11 | Existing Entra/APIM FCC settings review | One private read-only review completed | Fresh private Azure sign-in; existing-app inspection and selected ARM/Graph GETs identified the gaps. Subsequent owner-approved changes are tracked in AUTH12; no endpoint execution |
| AUTH12 | Approved additive Entra/APIM settings | One private change set applied and readback verified | One Graph PATCH and three ETag-guarded APIM policy updates; previous settings and all existing authorization checks preserved. Operator-reviewed merge, not a new general toolkit mutation capability |
| AUTH13 | Fresh Entra metadata discovery after approved settings | One private authenticated discovery completed | Existing secretless public client, fresh in-memory sign-in and initialize/tools-list only. One controlled fixture tool captured; no tool execution, cache transfer or proof replay |
| AUTH14 | FCC consent requested-resource permission | Owner manually corrected configuration; then reported successful FCC addition | AADSTS650057 and retained empty requiredResourceAccess identified a consent-path gap distinct from exposed-scope preauthorization. Supplied screenshot showed the resource app requesting its own delegated scope; no fresh Graph or consent-grant readback and no automated mutation |
| AUTH15 | Post-registration SSO settings completion (#6) | Implemented/offline verified; live settings/consumer qualification outstanding | 184 focused checks passed. Version-3 preparation, exact qualified scope and app-binding review, separate operator attestation, visible pending/attested gates and explicit terminal draft-only choice. No provider update/readback, automatic widening or replacement registration; historical receipts stay unchanged |

FCC7 validation: 97 focused offline checks passed across FCC preparation,
auth-reference import, CLI feedback and fresh packed consumption, plus syntax
and strict types. Regression coverage includes partial/omitted developer data,
invalid supplied values, declared placeholder/reviewed policies, stale approval
rejection after metadata/review changes, imported reference reuse, immutable
capture metadata and JSON stdout with policy/expiry summaries on stderr.
The packed runtime denies networking and child processes. No new dependency,
provider execution, live retry, saved-evidence rewrite or rollout was performed.

AUTH9 validation: 123 targeted Windows tests passed across execution, shared
preparation/WIQD handoff, FCC, CLI feedback and fresh packed consumption, plus
syntax/types. Linux Node 22.23.3 passed all 37 execution tests and the fresh
packed consumer using the retained private npm configuration/cache. That Linux
run includes real tmpfs ownership/cleanup checks but synthetic provider calls.
Compatibility regressions cover disabled/invalid opt-in, approval/session
binding, unchanged canonical preparation, action-only placeholder injection,
receipt integrity, consumed-target preservation and reference import into FCC.
Those offline checks establish no live sign-in, service registration or consumer
execution; subsequent live observations are recorded separately below.

WSL lifetime finding: an approved local initialization succeeded, but the
distribution stopped between checkpoints and lost its tmpfs runtime before
sign-in. No authentication or registration was dispatched. Keep a visible WSL
terminal open throughout the private-session journey; durable initialized
metadata alone does not establish runtime availability. Never restore a cache
or reopen a consumed registration to recover from a stopped distribution.

ATK tenant-selection correction: the provider reported successful browser
sign-in, but the selected-tenant metadata remained empty and toolkit verification
failed. Source inspection identified ATK 1.1.17's guided mode discarding the
explicit `--tenant` option. The adapter now uses ATK argument-driven mode while
keeping the human terminal/browser flow, and preserves the strict tenant check.
The failure message now distinguishes account/tenant verification from a
generic authentication failure. Historical failed attempts remain consumed.
After an explicitly requested fresh retry, the corrected invocation completed
and retained a matching public account/selected-tenant record. This is one
private sign-in observation, not token-issuer attestation or registration
qualification. Operator identity confirmation and registration are separate
gates, subsequently exercised as recorded below.

AUTH10 validation: 46 Windows tests passed (41 execution tests, four CLI
feedback tests and one fresh offline packed consumer), plus syntax/types.
Seven focused Linux checks passed, including the actual tmpfs runtime check.
Synthetic adapter regressions cover the exact login arguments, retained human
terminal mode, correct/empty/wrong tenant selection and no cache repair.
Failure regressions preserve consumed login attempts and suppress raw errors.
No provider or cloud service was contacted by these checks.

Subsequent SSO registration observation: after the operator confirmed proceeding
with the displayed identity, a fresh register plan was reviewed and dispatched
once through the public ATK CLI. Strict output parsing produced a private
`created-unverified` receipt containing the registration ID and Application ID
URI; a subsequent local status read confirmed the consumed target reservation.
This qualifies that one requested HomeTenant / AnyApp creation path, not a
service-side restriction readback, general provider support or FCC readiness.
No Entra/APIM mutation, endpoint call, FCC submission or consumer execution was
performed. Private identifiers stay outside this repository; runtime cleanup
and downstream resource settings remain separately reviewed operations.

The subsequent private resource review found that the token-store client is
already preauthorized and allowed, while the generated registration URI and
consent redirect are absent from the existing Entra app. The selected MCP API,
its REST wrapper and controlled backend each have an audience validator; the
new URI is absent from all three. The backend's extra user restriction matches
the selected account and must remain intact. Resource/token-store principals
exist and are enabled. This is management-plane observation only, not consent,
runtime compatibility or permission to modify existing resources. The original
controlled fixture and consumed proofs remain unchanged.

The owner subsequently approved that exact additive change set. Fresh readback
matched the reviewed baseline. One Graph PATCH added the registration URI and
Web consent redirect; Graph's URI reordering triggered a conservative stop and
read-only reconciliation, not a second PATCH. Three previously undispatched
APIM updates then added only the new audience under concrete ETag checks.
Readback preserved the other inspected app settings and every original policy
element, including the controlled backend's user restriction and fixed response.
The fixture now has that explicitly approved audience addition; its prior proof
remains historical and consumed. Private dispatch journals and results are
retained; public automatic reused-app configuration support is unchanged.
No endpoint calls, consent, FCC submission, rollout or consumer verification
were performed, and existing receipts/preparation artifacts were not upgraded.

Subsequent metadata discovery completed on 2026-10-15 using the existing
secretless public client and a fresh reference declaring the registration URI.
The original capture retains one controlled fixture tool, its empty object
input schema and the absence of annotations. Management-plane review supports
the read-only classification; discovery alone does not prove backend safety.
The attempt completed without retry and released its owned network lock.
No tools/call, token-store consumer flow or FCC submission was performed.
Capture freshness is limited to 24 hours; no historical timestamp, descriptor,
registration receipt or consumed proof was rewritten. Developer/legal metadata
was missing at that checkpoint. After the owner supplied the fields, a reviewed
private onboarding draft was written and read back, retaining the exact original
SSO reference, tools, schemas and capture timestamp. All nine form fields are
supplied, but this is structural completeness, not legal or runtime approval:
the linked privacy/terms pages explicitly describe themselves as placeholders.
The bundle remains `manual-checkpoints-required`, with execution readiness and
proof replay false. Final legal review, consent, human submission and
secured-pilot audience selection remain separate.

FCC-only scope correction (2026-10-15): AUTH8 is optional for a separately
requested existing WIQD app/plugin workflow, not an FCC prerequisite. The
official portal supports direct SSO registration without creating an agent.
FCC copy/paste output and shipped skill guidance now distinguish the existing
resource app from a consumer app and forbid dummy-agent creation. Broader portal
app restrictions still need explicit owner review. The mistaken private local
agent scaffold was stopped; no cloud agent was provisioned and no new secured
FCC registration or consumer result is claimed. The endpoint's nonsecret
resource metadata was subsequently recovered from its original private input;
the independent toolkit reproduced the selected endpoint offline. This is
historical configuration, not current live verification. The remaining gates
are current settings review, the actual registration reference and explicit
restrictions/legal/rollout review, not a new WIQD project. The selected endpoint
is a controlled delegated-auth fixture, not a business-data source; both its
MCP and backing REST authorization need review without reopening consumed proofs.

FCC-only correction validation: 82 targeted Windows tests passed (36 FCC,
45 shared auth/WIQD handoff and one fresh offline packed consumer), plus
syntax/types. The new regression verifies direct SSO preparation without a
WIQD project or consumer app ID, explicit restriction review, retained missing
references/captures and no project creation. This is not live registration.

Subsequent ATK-only registration request: the owner confirmed no existing SSO
reference. Source inspection found the app-ID gate in the actual 1.1.17 bundle,
not just toolkit validation. The public 1.1.18 archive was integrity-checked
and inspected without installation/execution; it retains the same unconditional
runtime requirement despite its optional-schema/AnyApp semantics. No sign-in or
registration attempt was dispatched at that checkpoint. The user subsequently
approved a bounded compatibility path: tenant-only / Any Teams app from the
start, with an explicitly disclosed unused ATK validation UUID. AUTH9 implements
that opt-in; no dummy agent/app or provider patch was introduced. The direct
portal remains the alternative. See [provider review](auth-registration.md#confirmed-anyapp-schemaruntime-mismatch).

AUTH8 validation: 53 targeted Windows tests passed (45 shared registration/
handoff, four CLI feedback, three independence and one fresh packed consumer),
plus syntax/types. Eight Linux Node 22.23.3 checks passed (seven handoff cases
and the complete fresh packed consumer). Coverage includes legacy preparation
preservation, exact reference return to FCC, no provider commands for blocked or
existing-reference inputs, identity/environment/destination-bound approvals,
safe PowerShell quoting, and refusal to write inside the WIQD project.

The FCC schema is a consumer-specific first implementation, not completion of H1
or H3's general WIQD handoff. It preserves the ownership split and does not
transfer account identities, credentials, approvals or consumed proofs.

On 2026-10-15 the user clarified that, absent a supported registration API, the
toolkit should supply enough information for a human to enter the FCC form,
including authentication registration and reference IDs. Live browser work was
stopped. `manualSetup` now makes that handoff explicit; missing values stay null,
credentials are rejected, and neither registration nor rollout is automated.
The earlier live pilot remains historical evidence, not the product workflow.
The subsequent user direction approved implementing shared auth registration
for plugin and FCC consumers, while retaining manual FCC submission and separate
live approvals. Opaque registration IDs now preserve Base64 characters and
padding rather than rejecting valid provider references.
The local shared module produces complete registration settings and its
preparation-only gaps. Supplied IDs remain `provided-unverified`; no provider
result or settings review is fabricated. Separate execution commands now
implement the AUTH3/AUTH4 phases with `created-unverified` receipts.
Version-1 preparation gap identifiers are retained for hash compatibility,
not used as the separate executor's capability matrix. See
[auth registration](auth-registration.md).
The selected operator is approval-bound but excluded from consumer exports.
Execution milestone validation on Windows / Node 24.19.0: **110 targeted offline
tests passed** (25 execution, 38 preparation, 35 FCC, 11 CLI/guidance/independence
and one fresh packed-consumer journey), plus CLI syntax and strict types.
Coverage includes synthetic SSO/PKCE/confidential registration, private identity
and no-replay failures, result import, bounded secret reads, subprocess
termination, malformed records and packed command/flag checks with networking
and subprocesses denied. The Linux-specific filesystem branch was not run on
Windows; live Linux/browser/ATK and consumer qualification remain outstanding.
This is not a rerun of the historical full suite.

Subsequent Windows-first investigation: the safe native Windows precheck did
not establish broker/credential-store isolation, so no ATK sign-in was attempted.
An existing WSL 2 Ubuntu environment passed seven focused checks using private
official Node 22.23.3 tooling, including the real Linux filesystem branch.
No system tooling, Windows account, Sandbox feature or Docker environment was
installed/changed. Temporary Node tooling was removed. Pinned ATK registry
metadata retrieval encountered TLS handshake failures; no verification bypass
or alternative provider installation was attempted. Linux browser/ATK sign-in,
registration and full packed portability remain outstanding. See
[the Windows-first assessment](auth-registration.md#windows-first-isolation-check).

Follow-up resolved public registry access from WSL without disabling TLS checks.
Private Node 22.23.3 and ATK 1.1.17 were installed with isolated npm configuration
and installation scripts disabled. Real ATK help completed in the private
runtime with network dispatch denied; no account cache was created, and runtime
cleanup was verified. Its known experimentation request was blocked in the probe
and is now disclosed in login/register plans rather than hidden by a claim that
`--telemetry false` disables all ancillary networking. Windows-to-WSL loopback
forwarding passed a synthetic unique-marker check. Browser authentication and
real registration remain separate; no credentials were used in these checks.

Final continuation validation: 33 targeted Windows tests passed (25 auth
execution, four CLI feedback, three independence and one fresh packed consumer),
plus syntax/types. Twelve focused Linux checks passed on Node 22.23.3: eight
execution/provider checks, including real tmpfs isolation and the synthetic
SSO-to-FCC journey, plus four CLI-feedback checks. Late-feedback testing now uses
an explicitly released promise instead of a wall-clock timer, avoiding warning/
event-loop timing interference observed on Linux Node 22. These checks are
separate from the real ATK help and synthetic Windows-to-WSL callback probes.

Subsequent Q1 check: the complete fresh packed-consumer test passed on Linux
Node 22.23.3 and Windows. The first Linux attempt lacked cached npm packages;
public runtime dependencies were fetched separately into a private cache with
installation scripts disabled. The next attempt exceeded the unchanged
180-second test timeout on the Windows-mounted fixture filesystem. Moving the
disposable consumer fixture to the OS temporary directory resolved that
bottleneck: Linux completed in about 103 seconds and Windows in about 67 seconds.
The passing test still packs/installs offline and denies runtime networking and
subprocesses. This is one complete packed-consumer test, not the full Linux test
suite or live provider qualification.

Final targeted auth milestone: 85 tests passed (38 auth, 35 FCC, 11 shared
CLI/guidance/independence and one expanded fresh packed-consumer journey).
The packed journey covers SSO reference import, OAuth PKCE, confidential-client
reference blocking and effect-flag rejection with runtime networking/subprocesses
denied. Syntax and strict types passed. This is not a full-suite or live result.
The manual-handoff change passed 33 FCC tests plus the offline packed-consumer
test, CLI syntax checking and strict TypeScript checking on Windows. This is a
targeted result, not a rerun of the historical 607-test full-suite milestone.

FCC milestone validation on Windows / Node 24.19.0: `npm run check`,
`npm run test:types`, and `npm test` passed. The full suite passed 607 tests,
including the 28 FCC tests and the expanded packed-consumer rehearsal. This
validates local engineering behavior only. No Azure, provider, token-store or
Microsoft 365 live journey was run during that offline milestone; Linux remains Q1.

### Separately authorized anonymous-MCP pilot

Screened observations from 2026-10-15; the underlying configuration, capture,
bundle and registration details remain in the selected private session workspace.
This is an existing public MCP endpoint, not a generated REST adapter or SSO test.

| Layer | Observed result | Remaining boundary |
| --- | --- | --- |
| Toolkit discovery | Initialize and tools-list succeeded; three tools declared read-only, non-destructive and idempotent | No tools/call proof or result-quality assertion |
| Local FCC export | Reviewed bundle written with no gaps and manual checkpoints required | Bundle is not a deployable manifest or consumer-readiness assertion |
| Admin registration | One custom connector created; later visible in Your Connections and the tools registry | Initial empty list was transient; reconcile before retrying creation |
| Admin rollout | Ready, enabled, visible to everyone; three read-only and zero write/delete tools | Tenant-wide audience was explicitly user-selected, not a toolkit default |
| Consumer execution | Not yet verified | Must attribute invocation to the custom entry; built-in connector and web results do not qualify |

The existing built-in connector was left unchanged. The admin form rejected a
reserved brand word in the proposed display name; a neutral name and newly
reviewed bundle resolved the form validation. The tools registry initially
reported unsupported discovery while the connector details later showed all
three tools; neither registry availability nor a discovery count proves consumer
execution. No authentication cache, real identity, raw capture or approval is
published here. Historical consumed proofs remain consumed.

## Requested capability backlog

Backlog inclusion alone is not approval to implement, collect credentials,
deploy or call a provider. The hosting-recipe order below and starting local
work on B2 were explicitly requested on 2026-10-18. Live execution remains
separately approved. B1's priority and first provider profile remain unset.

| ID | Work | Status | Completion gate |
| --- | --- | --- | --- |
| B1 | Support upstream MCP servers requiring username/password authentication | Requested 2026-10-18; not implemented | Review direct HTTP Basic and password-to-token exchange as distinct profiles; agree secure credential storage, caller isolation, token lifecycle and consumer compatibility before implementation |
| B2 | Recipe 1: MCP server hosted directly on Azure Container Apps, without APIM | Local generation/runtime/release/reference implemented; offline checked | Entra delegated callers, reviewed fixed GETs, anonymous or Key Vault API-key JSON backend and server-owned annotations. Operator deployment; live qualification and future guarded cloud automation remain |
| B3 | Recipe 2: APIM gateway in front of the Container Apps MCP server | Local proxy/server/release/reference implemented; offline checked | Independent signed gateway identity plus caller token; inherited HTTP proxy policies, no native tool generation. Live token issuance, policy behavior and consumer labels remain; SSE is not supported by this JSON-only profile |
| B4 | Recipe 3: MCP server hosted on Azure App Service | Local generation/runtime/release implemented; offline checked | Existing Linux Basic-or-higher plan; managed-identity image pull and actual platform hostname. Live image pull, routing, authentication and consumer checks remain |
| B5 | Recipe 4: MCP server hosted on Azure Functions | Local SDK custom-handler generation and source release implemented | Public preview, Linux Flex Consumption, stateless JSON, identity-based blob/deployment storage; actual Functions host, remote build and live consumer validation remain |
| B6 | Power Platform custom connector / Copilot Studio MCP integration | Historical feasibility review 2026-10-21; not implemented | Review local connector export for an existing toolkit MCP endpoint first; connector-hosted MCP and Connector Namespace eligibility remain separate investigations |

### B6: Power Platform custom connector / Copilot Studio MCP integration

This preserves the 2026-10-21 public-source/local-code study from the retained
feasibility worktree. Sources were **not freshly revalidated** during integration.
Its original B2 label conflicted with direct ACA hosting; B1-B5 keep their
existing identifiers. This is a feasible proposed consumer-specific export,
not an approved implementation, installed plugin or qualified platform runtime.

The study reviewed `github/awesome-copilot` at
[`613efc8`](https://github.com/github/awesome-copilot/tree/613efc8c21d9b3ce642dff361d17006cd9967e28):
the [development plugin](https://github.com/github/awesome-copilot/blob/613efc8c21d9b3ce642dff361d17006cd9967e28/plugins/power-platform-mcp-connector-development/README.md),
[connector suite](https://github.com/github/awesome-copilot/blob/613efc8c21d9b3ce642dff361d17006cd9967e28/skills/power-platform-mcp-connector-suite/SKILL.md),
[server generator](https://github.com/github/awesome-copilot/blob/613efc8c21d9b3ce642dff361d17006cd9967e28/skills/mcp-copilot-studio-server-generator/SKILL.md)
and [development instructions](https://github.com/github/awesome-copilot/blob/613efc8c21d9b3ce642dff361d17006cd9967e28/instructions/power-platform-mcp-development.instructions.md).
These describe Swagger 2.0, `apiDefinition.swagger.json`, `apiProperties.json`,
optional `script.csx`, validation and human setup. They are authoring guidance,
not a tested runtime dependency. No upstream code/skill/plugin was installed or
copied. Review applicable MIT notices before any later source incorporation.

| Route | Historical assessment | Boundary |
| --- | --- | --- |
| Copilot Studio -> custom connector -> existing toolkit MCP endpoint -> REST backend | Recommended first increment; moderate export scope | Reuse existing descriptors/hosts; no new server runtime |
| Copilot Studio -> connector `script.csx` implementing MCP -> REST backend | Conditional runtime/compiler research | Must qualify lifecycle/transport, routing, auth and consumer compatibility; a Swagger extension alone is not an MCP server |
| Azure Connector Namespace -> connector actions exposed as hosted MCP tools | Separate platform alternative | Reviewed preview guidance described prebuilt connectors and one connector per server; arbitrary Power Platform custom-connector import was not established |

The reviewed [existing MCP connection guide](https://learn.microsoft.com/en-us/microsoft-copilot-studio/mcp-add-existing-server-to-agent)
used Swagger 2.0 POST with `x-ms-agentic-protocol: mcp-streamable-1.0` as an
**operation extension**, not an HTTP header. Preserve actual paths, APIM
prefixes and trailing slashes rather than forcing `/mcp`; pass-through needs no
C# shim. The built-in wizard remains suitable for one-off connections. The
toolkit's proposed value is repeatable artifacts, auth gaps and evidence
preservation. Legacy standalone SSE is not a Streamable HTTP fallback, distinct
from SSE responses within that transport.

The reviewed [custom-code contract](https://learn.microsoft.com/en-us/connectors/custom-connectors/write-code)
specified `Script : ScriptBase`, restricted .NET Standard 2.0, one script up to
1 MB and two-minute execution for new/updated connectors. It recommended
`Context.SendAsync`; on-premises gateway custom code and VNet-private access
through that send path were unsupported. Recheck these constraints before
prototyping long-lived sessions/streaming, libraries or private backends.
The separate [Connector Namespace preview](https://learn.microsoft.com/en-us/azure/connector-namespace/create-mcp-server-connectors)
described public Azure regions and default exposure of all connector actions.
Review tool selection and connection identity; do not implicitly expose write
actions or treat a release-plan promise as availability/custom-connector proof.

**Proposed bounded increment:** offline schema/plan/bundle commands (names
unreviewed) accepting a validated descriptor, explicit destination/metadata and
optional matching observed capture. Produce Swagger 2.0, nonsecret
`apiProperties.json` and a human import/auth checklist in a new private output.
Configuration-only drafts must retain missing/stale evidence gaps. Do not invent
tools from maps or imply a local subset filters the server.

Reuse `src/mcp-server.js` descriptor and capture/freshness helpers, `src/mcp-fcc.js`
plan/readiness patterns and `src/mcp-bundle-write.js` approval binding. The last
writer publishes one JSON file: multi-file atomic/no-overwrite publication needs
its own design. REST authoring/APIM remain producers, not a new Swagger 2 input
compiler; REST import remains OpenAPI 3.0.x JSON.
Future commands must cover CLI, capabilities, help, stderr summaries and shipped
skill while keeping JSON stdout and the public API bounded. FCC/ATK registration,
WIQD packaging and Power Platform connection auth are different contracts;
never reuse a token-store reference as a connection ID. B6 does not require or
replace H1/H3.

**Acceptance gates:**

- Auth: qualify a declared public/read-only endpoint first. Protected endpoints
  remain blocked until a matching profile is reviewed. The
  [remote-MCP example](https://learn.microsoft.com/en-us/azure/developer/azure-mcp-server/how-to/deploy-remote-mcp-server-copilot-studio)
  described Entra managed identity/federated credentials as a secretless option;
  verify tenant, connector client, audience, scopes, redirect, consent and
  gateway allowlist. No automatic downgrade, generic OAuth/DCR promise or
  credential export. Backend keys remain Key Vault references; connector
  secret profiles need a separate storage/provisioning design.
- Schema: qualify consumer restrictions without silently flattening unions/
  references or weakening enums/constraints. Preserve captures, annotations
  and hashes; export cannot repair native APIM annotation limitations.
- Platform: review entitlement, environment, DLP, region, connection sharing and
  audience. No `pac`/`paconn` login, upload, validation-service calls, updates,
  certification or publication in offline export. Automation needs reviewed
  identity/resource-preserving lifecycle controls; never switch a shared profile.
- Offline: deterministic synthetic artifacts; exact endpoint round-trip,
  extension placement, auth mismatch/unsupported-schema rejection, capture
  binding/freshness, secret exclusion, traversal/symlink/overwrite/partial-write
  defenses, stable approvals and a fresh packed-consumer rehearsal with network
  and subprocesses denied. Proposed commands must not be documented as shipped.
- Live: independently approve environment/identity, import, connection/consent,
  discovery and one bounded read-only call. Record artifact validation,
  connector creation, discovery and attributed Copilot Studio execution
  separately. Consumed proofs stay consumed; protocol success is not business
  correctness or other-consumer qualification.

Recommended sequence: contract/auth review, offline export, then separately
approved consumer qualification. Connector-hosted MCP and Connector Namespace
eligibility remain separate investigations, neither rejected nor implementation-ready.

### B2-B5: Alternative MCP hosting recipes

User-directed order: **Container Apps direct -> Container Apps with APIM gateway
-> App Service -> Functions**. APIM is explicitly the second recipe, not a
requirement for the first. AKS remains an option to evaluate for customers with
existing clusters, not part of the initial implementation sequence.

- Build a shared SDK-based MCP server with host-specific deployment recipes.
  Hosting alone does not supply annotations: the server must publish accurate,
  reviewed tool hints, including `readOnlyHint` where applicable. Do not infer
  safety from HTTP GET alone or manufacture observed consumer metadata.
- Start B2 with a bounded REST-to-MCP profile, not arbitrary code generation or
  automatic exposure of every OpenAPI operation. Reuse existing validation and
  mapping logic where compatible. The existing APIM definition, descriptor,
  ownership and evidence contracts must remain unchanged.
- The initial B2 implementation uses Entra v2 delegated caller sign-in and an
  anonymous backend returning JSON. This is the conservative implementation
  default, not a user approval to expose an endpoint or access private source
  data. Broader authentication profiles need a separate scope review. Direct
  hosting retains access checks, request limits and safe logging.
- Each recipe must include editable server source, local startup instructions,
  reviewable infrastructure files, configuration guidance and troubleshooting.
  Generation must not install dependencies, build/push images, create resources,
  register authentication, discover tools or execute a backend call implicitly.
- Treat the new generated project as a new contract. Do not feed it into the
  existing APIM lifecycle or treat generated tool definitions as a tools/list
  capture. Deployment, discovery, proof, FCC/plugin onboarding and actual
  consumer verification retain their separate boundaries.
- B3 must reuse the MCP server's definitions through an existing-server proxy.
  Do not fall back to native REST-to-MCP generation or rewrite response bodies
  to patch annotations. Review which identity reaches the backend and ensure
  callers cannot bypass gateway restrictions through the direct app endpoint.
- Acceptance must distinguish offline generation/runtime checks from live
  hosting, authentication, discovery and consumer results. Verify the actual
  Read/Write labels in the target Copilot experience before claiming the
  annotation issue is resolved end to end.
- Keep native APIM generation available with its documented annotation
  limitation. These recipes are additions, not a migration of existing projects,
  renewal of historical evidence or permission to replay consumed proofs.

Design references (documentation review, not deployed qualification):
[Azure hosting comparison](https://learn.microsoft.com/azure/container-apps/mcp-choosing-azure-service),
[existing MCP server behind APIM](https://learn.microsoft.com/azure/api-management/expose-existing-mcp-server),
and [SDK-based Functions hosting](https://learn.microsoft.com/azure/azure-functions/self-hosted-mcp-servers).
The reviewed Functions SDK-hosting route is public preview, stateless Streamable
HTTP and Flex Consumption only; do not generalize it to every Functions plan.

#### B2 initial local implementation

Follow-up milestone: sealed source manifests, exact image/template release
preparation, source-only ZIPs and an explicit unverified existing-MCP endpoint
reference now connect generated source to the existing discovery/proof/FCC flows.
No tools capture or deployment evidence is synthesized. Sixteen focused offline
tests passed across source/runtime generation, artifact preparation, real local
signatures, bounded HTTP and original APIM parity. Azure execution remains manual.

`mcp-container-apps-schema/plan/create` generates editable Node.js source using
the official MCP SDK, a separate pinned runtime package/lock, Docker build files,
an ARM template, source/license notices and [recipe instructions](container-apps-recipe.md).
The existing APIM input, descriptor, lifecycle and root library API are unchanged.
The conversational skill documents the separate route; the terminal wizard does
not yet offer it.

Source generation requires exact input/build/file/destination approval and never
overwrites a directory. The runtime checks token signatures, issuer, tenant,
v2 audience, delegated scope, calling-client allowlist and lifetime; it does not
trust forwarded identity headers. Backend requests have fixed URLs, no forwarded
caller credentials, redirect rejection, 10-second deadlines, 1 MiB JSON response
limits and no automatic retry. Request limits are 64 KiB and 20 concurrent
requests, with a per-process minute budget.

Offline checks cover the actual SDK annotations/calls through synthetic
transports, signed local token rejection cases, HTTP rejection and limits,
approval/target/input changes, independent generated-server installation from
cache and fresh packed CLI execution with networking/processes denied.
The initial packed check exposed a test assumption that every dependency has a
root CommonJS entry; it now resolves the SDK's actual server entry point.
The exact-size test uses valid JSON-RPC metadata rather than an unsupported
top-level field. These corrections do not weaken runtime validation.
Final focused run: 19 tests passed across the recipe, fresh packed consumer,
CLI feedback and original generation parity; CLI syntax and strict public types
passed. Exact 64 KiB request and 1 MiB response boundaries and real ten-second
backend cancellation were exercised. The full repository suite was not rerun.

Remaining B2 work: future guarded Azure prerequisite inspection/deployment
automation and verified endpoint readback, plus an explicitly approved live
deployment and consumer Read/Write classification check. Local endpoint
references now bridge to discovery/proof/FCC but are not deployment receipts.
The current template references an existing environment,
registry and pull identity and requires a separately selected image. It can
update an existing app if manually misapplied: no cloud ownership/no-overwrite
guarantee is claimed. No image was built/pushed, no Azure/M365/provider operation
was executed, and no historical evidence or consumed proof was changed.

#### B3-B5 sequential local milestones

Recipe 2 generates an SDK-owned server plus a separate APIM HTTP proxy template.
Both signed gateway identity and delegated caller are required; inherited
policies remain. Release parameters bind separate resource groups and the
explicit backend origin. Recipe 3 adds Linux App Service container hosting with
the identity client ID required for image pull and actual platform hostname.
Recipe 4 adds a Linux FC1 preview custom handler, managed-identity storage,
explicit admin-route protection and source-hash-bound release preparation.
It does not replace the SDK with the Functions MCP trigger extension.

The latest combined focused run passed 18 checks, including all four recipes,
actual SDK/JWT/HTTP behavior and a fresh packed CLI with runtime network/process
creation denied. The independent generated runtime also installed from cache
and loaded successfully. CLI syntax and strict public types passed. This is
offline evidence, not a Functions Core Tools or Azure runtime qualification.
Complete synthetic examples, per-host guides, shared release/reference flow,
CLI help/capabilities and the shipped Copilot skill are included.

Final repository-wide regression: `npm test` passed all **792 tests**, with no
failures, skips or cancellations. CLI syntax and strict public types also passed.
This includes fresh packed-consumer execution of all four hosting profiles,
release/reference commands, correct gateway/preview approval summaries, and
unchanged historical lifecycle/evidence boundaries. The suite remained offline;
no Functions Core Tools host, Azure deployment or live consumer was exercised.

Commits were pushed periodically in the approved recipe order. No live
deployment or scenario validation was attempted. The real-environment checklist
is in [the shared guide](hosting-recipes.md#checks-still-needed-in-the-real-environment).

#### B2-B5 API-key backend extension

User-directed on 2026-10-21 while the parent checkout was being tested.
Implemented locally across `container-apps-direct-v1`,
`container-apps-apim-v1`, `app-service-container-v1` and `functions-sdk-v1`.
The original direct-only commands also accept this profile. New synthetic
`examples/mcp/*-api-key.json` inputs cover both dedicated header and query
placement. The shared guide documents schema, operator/local launch, separate
identity/access reviews and platform cache/rotation behavior.

The closed API-key shape binds the tenant, vault ARM resource, secret URI,
dedicated user-assigned identity and exactly one placement name. Shared
entitlement review is required; query mode additionally requires URL-exposure
review. Same-subscription/tenant declarations and matching vault hostnames are
enforced locally; actual Azure metadata/access is not inspected or attested.
Pull/storage identity reuse is rejected. Existing identities, grants and
resources are untouched. Container Apps uses `keyVaultUrl`/identity/secretRef;
App Service and Functions use Key Vault app settings and
`keyVaultReferenceIdentity`. No credential SDK/dependency was added.

The SDK rejects missing/unresolved/empty/malformed credentials before startup.
It snapshots the injected value, sends only the configured key plus JSON Accept,
does not forward caller/gateway tokens, rejects redirects and obvious secret
reflection, and retains generic errors, request/body/time/concurrency bounds
and no dispatched-call retry. OpenAPI security must match the reviewed API key;
mixed/optional/unsupported declarations are not silently discarded. Source
and release reviews include nonsecret backend choices and exact hash binding.
Anonymous behavior and historical native APIM contracts are preserved.

The final focused run passed 38 offline tests covering all templates/placements,
real SDK protocol calls, local JWT/HTTP authorization, rejection, sealed release
and approval changes. The extended fresh packed consumer passed after correcting
a test-loop placement that intentionally hit the existing no-overwrite guard.
It generates all four API-key examples, independently installs the shared
generated runtime from cache, exercises real SDK calls/reflection and fails
actual startup on missing/unresolved references, with runtime networking and
subprocesses denied. CLI syntax and strict public types passed. Final repository
regression passed **807 tests**, with zero failures, skips or cancellations
(about 18 minutes on Windows). This includes the final reserved method/routing/
platform-identity header rejection and the unchanged native APIM regressions.
All 86 local links in the affected guides resolve; the PowerShell examples parse
without execution. Missing local dependencies were
restored with offline `npm ci`; no dependency versions or lockfiles changed.
No cloud/provider operation, publication, installed skill modification or
parent-checkout change occurred. Actual secret resolution, least-privilege
access, safe diagnostics, refresh/restart and provider/consumer compatibility
remain separate live qualification. Historical source/release evidence and
consumed proof reservations are not upgraded or replayed.

Implementation was committed/pushed as `d864ed2` (all four profiles, documentation,
examples and regressions) and `b6711f7` (reserved-header hardening) on
`svarukala-api-key-hosting-recipes`. No pull request, merge or parent-branch
modification was performed.

### B1: Username/password-authenticated MCP

See the separately implemented API-key profile immediately above; API keys do
not implement username/password or password-to-token authentication.

- Distinguish direct HTTP Basic on the MCP endpoint from a provider token
  endpoint accepting username/password and returning a bearer token. Neither
  implies OAuth authorization-code support or a generic OAuth password grant.
  Prefer provider-supported authorization code with PKCE when available.
- Design a bounded adapter/proxy contract, not password fields in a Cowork
  manifest or skill. Use explicit Key Vault credential references; never put
  credential values or tokens in CLI arguments, project JSON, logs, examples,
  exports or consumer handoffs.
- Keep downstream caller authentication separate and protected. Review
  per-user credentials versus an explicitly licensed service account; never
  share a personal account implicitly or expose protected provider data through
  an anonymous endpoint. Confirm provider terms and entitlements.
- Specify token acquisition, expiry/renewal, credential rotation and failure
  handling. Never silently replay failed, unknown or consumed MCP tool calls
  when renewing a token; preserve existing approvals, evidence and locks.
- Acceptance requires synthetic offline coverage of credential isolation,
  redaction, expiry, rejection and no-replay behavior, plus updated intake,
  schemas, documentation and consumer handoff limitations. Live provider and
  Cowork qualification remain separate, explicitly approved operations.
- Morningstar's [programmatic authentication documentation](https://developer.morningstar.com/content/documentation/api-utilities/authentication-api/api-reference/3.1.0/authentication-api-oas.json)
  is a reference example, not a selected implementation target. Its
  [MCP overview](https://developer.morningstar.com/direct-web-services/documentation/morningstar-ai-integrations/morningstar-mcp-server/overview)
  also documents OAuth integrations; do not assume username/password exchange
  is the only route or that custom-client authorization-code compatibility is
  already verified.

## Next work: MCP Toolkit to WIQD

[Tracking issue #26](https://github.com/svarukala/Copilot-MCP-Toolkit/issues/26)
orders the remaining review work after
[PR #19](https://github.com/svarukala/Copilot-MCP-Toolkit/pull/19). Use one
reviewable change at a time. Record the outcome, limitations and evidence here
before closing each issue. Order is a preference, not an approval or dependency.

### Offline queue

| Order | Issue | Completion gate |
| --- | --- | --- |
| 1 | [H4 #22](https://github.com/svarukala/Copilot-MCP-Toolkit/issues/22) - synthetic connector walkthrough | [Documented and checked at the connector-writer boundary](#synthetic-wiqd-handoff-2026-12-18). |
| 2 | [H2/H5 #21](https://github.com/svarukala/Copilot-MCP-Toolkit/issues/21) - offline compatibility | [Installed CLI, mapping, validation gaps and ZIP checked](#installed-wiqd-offline-review-2026-12-18). Live interoperability remains unverified. |
| 3 | [UX1 #20](https://github.com/svarukala/Copilot-MCP-Toolkit/issues/20) - simplify the recommended path | [Guidance and offline checks aligned](#choosing-an-entry-point-2026-12-18). Source-only generation and bounded execution are alternatives. |
| 4 | [CLI1 #23](https://github.com/svarukala/Copilot-MCP-Toolkit/issues/23) - command consistency | [Help and validation aligned](#cli-feedback-and-previews-2026-12-19). Same accepted combinations, JSON errors and full-plan approval requirements. |
| 5 | [DIST1 #24](https://github.com/svarukala/Copilot-MCP-Toolkit/issues/24) - distribution decision | [Manual workflow retained](wiqd-handoff.md#distribution-decision). Pinned package and versioned channel compared; handshake, ownership and rollback proposed only. |
| 6 | [ORCH1 #25](https://github.com/svarukala/Copilot-MCP-Toolkit/issues/25) - orchestration review | [Shared the proof verdict](#orchestration-review-2026-12-19). Kept separate approval, pause/resume and no-replay decisions. |

H6 does not depend on the CLI cleanup or an extension.
Keep native APIM annotations [#7](https://github.com/svarukala/Copilot-MCP-Toolkit/issues/7)
and gateway fidelity [#8](https://github.com/svarukala/Copilot-MCP-Toolkit/issues/8)
separate. Revisit [additional hosting and auth profiles](#requested-capability-backlog)
only for demonstrated needs.

### Integration milestones and decisions

See [the proposal](wiqd-handoff.md) for ownership. Neither the queue nor an
offline result authorizes live qualification, upstream changes or distribution.

| ID | Priority | Work | Owner | Status | Depends on / completion gate |
| --- | --- | --- | --- | --- | --- |
| H1 | P0 | Define versioned consumer-neutral handoff and privacy/freshness rules | MCP Toolkit | Local design/internal validator and synthetic checks implemented | Agree consumer-side contract; no adapter or live compatibility implied. See [version 1](consumer-handoff.md) |
| H2 | P0 | Verify secretless Entra to WIQD/Cowork credential-registration compatibility | Shared auth preparation/execution here; WIQD owns consumer mapping | Offline mapping checked on WIQD 1.4.0; provider compatibility unverified | [H6 checklist](wiqd-handoff.md#h6-gono-go-checklist): resource URI, v2 audience, token-store caller, scope/consent and app restrictions still require qualification. |
| H3 | P1 | Implement reviewed local handoff export and offline contract tests | MCP Toolkit | CLI exporter and synthetic checks implemented | H1; no login, discovery, proof replay or evidence renewal during export |
| H4 | P1 | Document synthetic WIQD consumption with existing skills | WIQD workflow guidance + MCP docs | [Walkthrough](wiqd-walkthrough.md) and offline composition checked | Installed CLI and offline ZIP checked separately in #21; no real sign-in. |
| H5 | P1 | Address Cowork-specific metadata/validation gaps upstream | WIQD | [Coverage limits reproduced](wiqd-handoff.md#what-the-local-checks-actually-cover); upstream work not authorized | Review zero-file coverage, tool-file shape and action network behavior with WIQD before proposing changes. |
| H6 | P1 | Verify one MCP Toolkit -> WIQD -> Cowork journey | Explicitly authorized operator | Awaiting prerequisites and separate approval | H2 preparation, H3, H4 and blocking H5 gaps; agree fresh purpose, identity, resources, phases, call/cost bounds and cleanup. Report each layer separately. |
| H7 | P2 | Decide whether a thin deterministic WIQD adapter/extension is justified | Joint | Deferred | Revisit the [DIST1 decision](wiqd-handoff.md#distribution-decision) after H6. Require repeated friction, a gap not addressed upstream and support owners; no duplicate infrastructure, auth or packaging engine. |
| Q1 | P2 | Linux/offline packed portability run | MCP Toolkit | Complete for the packed-consumer test | Full fresh packed-consumer test passed on Linux Node 22.23.3 with offline installation and denied runtime networking/subprocesses; Windows counterpart also passed. Twelve focused Linux checks are separate prior evidence. Full Linux suite and live authentication are not claimed |
| Q2 | P2 | Resolve provider invalid-key rejection uncertainty | Separate provider-specific investigation | Inconclusive | New justified purpose, exact approvals and cost bounds; never replay consumed checks |
| R1 | Later | Archive the frozen Cowork repository | Repository owner | Deferred | Account for remaining consumer handoff needs and obtain explicit archive decision |

## Status discipline

Record the exact scope of every result: generated / configuration-checked /
discovered / protocol-success / result-asserted / caller-rejection /
backend-rejection / package-validated / consumer-executed. Never replace these
with a single undifferentiated "passed" label.

Live result updates need separately retained private evidence references; only a
screened nonsecret summary belongs here. Do not publish receipt bodies or real
resource names to make the table look complete. Missing evidence means unknown
or not recorded, not success.
