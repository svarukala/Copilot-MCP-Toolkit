# Copilot MCP Toolkit

**Turn your existing REST API into an MCP server for AI assistants.**
Copilot MCP Toolkit helps you expose selected API operations as Model Context
Protocol (MCP) tools, whether the API is anonymous or uses a supported
authentication scheme. Choose a hosting recipe to expose those tools natively
through Azure API Management (APIM), or generate an MCP server for Azure
Container Apps, Azure App Service or Azure Functions (preview), with APIM
optionally serving as a gateway. Supported operations and authentication
options vary by recipe.

![Existing REST API to Copilot MCP Toolkit, with a choice of native APIM MCP or generated servers on Container Apps, App Service and Functions.](docs/images/toolkit-overview.svg)

[Hosting recipes](docs/hosting-recipes.md) | [Editable diagram](docs/images/toolkit-overview.excalidraw)

Finish a hosting journey with a private [deployment handover](docs/deployment-handover.md):
two-tab offline HTML showing recorded outcomes and repeat-environment steps,
an embedded architecture diagram with editable Excalidraw source, and the
source/templates kept alongside it. Pending work and owner reports stay explicit.

MCP is a standard way for AI assistants to discover and call tools. For a financial
services demo, those tools might retrieve public exchange rates or access an
approved research service. The toolkit does not provide financial data licenses
or investment advice.

**Recommended: use the included `copilot-mcp` skill with GitHub Copilot app or
CLI for a more guided, conversational experience.** Describe your API and goal;
the agent can help assess supported scenarios, explain tradeoffs, prepare
configuration for review and guide you through the next appropriate command,
instead of requiring you to navigate every command or edit every field manually.
Equivalent coding-agent tools can use the skill too if they support `SKILL.md`
instructions, workspace file access and local command execution; installation,
approval handling and compatibility depend on the host and are not universally
verified. See the [skill setup guide](docs/copilot-cli.md).

The guided terminal setup remains available without an AI agent. Both approaches
use the same toolkit and retain the same explicit approvals and safety boundaries.
This is an experimental developer toolkit, not a turnkey production
product. The guided setup creates APIM files or existing-server references from
your answers. It can also generate Node.js MCP source for Container Apps, App
Service or Functions from a prepared hosting recipe file, with a narrower
read-only feature set. **Saving files does not deploy an endpoint or make it available in
Microsoft 365 Copilot.**

[Recommended path](#recommended-path) |
[Quick start](#quick-start) |
[Video demo](#video-demo-weather-api-to-mcp-in-github-copilot-app) |
[FSI demo idea](#fsi-demo-idea-public-exchange-rates) |
[What is supported](#what-is-supported) |
[Optional image scanning](#optional-image-scanning) |
[Disclaimer](#disclaimer-ai-generated-code-and-user-responsibility)

## Recommended path

**Do you need a new MCP server?**

1. **Direct REST action:** if your consumer supports the operation and its
   authentication directly, configure it there. Skip this toolkit. Check your
   version and tenant first; preview features may not be available.
2. **Existing MCP endpoint:** reuse it if it exposes the right tools and
   supports the required access. For an independent check of an existing Entra
   reference, use [a reviewed session](docs/reusable-validation.md#choose-the-entry-point),
   not a rebuild. If you already have a cleanly paused, unexpired execution,
   check `mcp-execution-status` and continue that same run instead.
3. **New MCP server:** if neither fits and you need MCP tools, start with
   [direct Azure Container Apps (ACA)](docs/container-apps-recipe.md) for
   reviewed, read-only, fixed-path GETs from OpenAPI 3.0.x JSON. Use Entra for
   MCP callers and an anonymous or Key Vault API-key backend.

For a new ACA server, **choose one starting point**:

| Goal | Start here |
| --- | --- |
| Review or save local source only | Use `mcp-container-apps-schema` and `mcp-container-apps-plan`. Stop at the plan or approve `mcp-container-apps-create` to save files. No build or deployment. |
| Build, deploy and test a new app | Start with `mcp-execution-schema` and `mcp-execution-plan`. The [bounded execution runner](docs/reusable-validation.md#choose-the-entry-point) generates its own source from the recipe. It does **not** deploy a previously saved or edited source tree. |

For execution, review the existing Azure resources, identity, Entra apps,
permissions, consent, downloads, costs, limits and one proof. [Scanning](#optional-image-scanning)
defaults to off and requires explicit risk acknowledgement when off.
`mcp-execution-start` records your exact approval; `mcp-execution-run` uses it.
Saving source never authorizes execution.

**Using WIQD?** With a matching descriptor and observed tool capture, use
`mcp-consumer-handoff-schema/plan/bundle` for a [private JSON handoff](docs/consumer-handoff.md).
WIQD owns the consumer project, packaging and publication. No FCC or plugin
starter is required. For those optional drafts instead, see
[consumer onboarding](docs/consumer-onboarding.md) (`mcp-onboard` or
`mcp-consumer-schema/plan/bundle`). Neither path proves registration, consent,
package acceptance or successful use in Copilot.

Recovery, evidence restoration, diagnostics and APIM gateway
variants are **advanced** alternatives; ACA OAuth/OBO backends are **pilots**,
Basic/username-password support is **design-only**, and App Service/Functions
deployment and FCC submission remain **manual**. Existing commands remain available.

## Video demo: Weather API to MCP in GitHub Copilot app

Watch the toolkit in use with GitHub Copilot app to create an MCP server from
the Weather API REST API. The recording illustrates the conversational workflow;
it is not a guarantee of compatibility for every API, authentication mode or host.

https://github.com/user-attachments/assets/915eb6f9-c45b-42d1-a2d4-a55c426120e0

## Optional image scanning

**The vulnerability scan gate is off by default for new Container Apps host
executions and recovered-image continuations.** This is a toolkit policy, not
an MCP or Azure Container Apps requirement. With the gate off, the runner does
not download Trivy or its databases, run vulnerability scanning, or generate a
scanner SBOM. Evidence says `not-run`, never "clean" or vulnerability-qualified.

New unscanned plans require this explicit risk acknowledgement in the host or
recovered-image configuration (and in a deployment-only configuration when its
parent was unscanned):

```json
{
  "scanGate": false,
  "unscannedRiskAcknowledgement": "unscanned-deployment-risk-v1"
}
```

`scanGate` may still be omitted; it defaults to false. The acknowledgement has
no default. It records acceptance that vulnerable components may be deployed,
is bound to the exact approval and retained evidence, and never starts a scan.
Deployment-only configurations inherit the gate and take only the acknowledgement,
not a `scanGate` override. `--summary` exposes this risk on stderr; JSON stays on stdout.

To enable the blocking scan gate, add these fields to your host configuration
(`host` inside an `mcp-execution` config), or your `mcp-recovered-image` config:

```json
{
  "scanGate": true,
  "scannerImage": "aquasec/trivy@sha256:<reviewed-64-character-sha256-digest>"
}
```

Replace the placeholder with an independently reviewed Trivy digest before
planning. Enabled scanning requires complete image-bound reports, a scan and
database no older than 24 hours, zero critical/high findings, and no
unknown-severity findings. Failures stop execution before smoke, push or
deployment. Omit `scanGate` or set it to `false` to disable scanning;
`scannerImage` alone does not enable it.

Image/source integrity, digest pinning, nonroot network-disabled smoke,
private Azure identity, create-only deployment checks and no-replay protections
remain mandatory. Organization and subscription policies still apply.
**Skipping the scan can deploy vulnerable components; use a scanning policy
appropriate to your environment, especially for production.**

Historical strict plans and receipts retain their original meaning. This default
does not convert old failures into successes, release consumed claims, or
authorize another deployment. The deployment-only verified-image continuation
inherits its parent's scan policy and cannot turn an enabled gate off.
Manual image review supports a version-2 `scanGate: false` record with explicit
`not-run` scan/SBOM fields; newly prepared reviews also require the acknowledgement.
Legacy reviews remain readable without inventing acknowledgement. A new release
using an unacknowledged legacy unscanned review requires
`unscannedRiskAcknowledgement` in its release config, without editing that review.
Version-1 scanned reviews remain strict. Schemas retain legacy structural shapes;
new-plan admission enforces the acknowledgement separately.
See [image review](docs/hosting-recipes.md#bundled-container-runtime).

## Disclaimer, AI-generated code and user responsibility

**This project was developed primarily using AI-generated code.** It may contain
bugs, security vulnerabilities, incorrect assumptions or incomplete functionality.
AI assistance, included safeguards and passing tests do not guarantee accuracy,
security, reliability or suitability for production use.

**The software is provided "AS IS", without warranty of any kind**, as set out in
the [MIT License](LICENSE), including no warranty of merchantability, fitness for
a particular purpose or noninfringement. To the extent permitted by applicable
law, the authors and copyright holders disclaim liability for claims, damages
or other liability arising from the software or its use, as provided in that
license. This is not a supported product or a commitment to provide maintenance,
updates, bug fixes or service levels.

**Customers and other users must take operational ownership of their adoption.**
You are responsible for independently reviewing and testing the code, deciding
whether it meets your security and compliance requirements, and maintaining,
enhancing and fixing the version you use. You are also responsible for your
deployments, credentials, data handling, third-party permissions and cloud costs.
Do not rely on the maintainers to identify or resolve defects before using it.
"Ownership" here means responsibility for your implementation and operation,
not a transfer of copyright or a change to the MIT license.

**Contributions are encouraged.** When you identify and fix a bug or make a
useful improvement, please consider submitting a pull request with a clear
description and relevant tests so others can benefit. Do not include credentials,
private customer data or sensitive security-exploit details in public issues or
pull requests. Contributions are subject to review; acceptance or a response
within any particular timeframe is not guaranteed.

## Quick start

**Validating a feature-branch build?** A normal clone selects `main`, not
unmerged work. Follow the [candidate and acceptance checklist](docs/validation-readiness.md)
to pin the intended commit/package, matching skill and offline validation result
before running live scenarios.

### 1. Check what you need

For local setup, install **Git**, **Node.js 22 or later** (with npm), and optionally
**GitHub Copilot app or CLI**, or a compatible coding-agent host, if you want
skill-based conversational guidance. The commands below
use PowerShell. Windows users do not need Linux or Docker for local setup.

For Azure deployment later, you also need an Azure subscription, permission to
use or create the selected resources, and the tools required by the
[deployment workflow](docs/cli-contract.md). Azure resources and API usage can
incur charges. Microsoft 365 onboarding additionally requires the appropriate
tenant access, licensing and administrator approvals.

### 2. Download the toolkit and install dependencies

**Using public npm instead of the Microsoft package feed?** Follow the separate
[public npm installation guide](docs/public-npm-setup.md) instead of this step,
then return to Step 3 below. It covers both the project registry and the pinned
download URLs without changing dependency versions.

Run this from a folder where you keep source code:

```powershell
git clone https://github.com/svarukala/Copilot-MCP-Toolkit.git
Set-Location .\Copilot-MCP-Toolkit
npm ci --ignore-scripts --no-audit --fund=false
node .\bin\copilot-mcp.js --help
```

**Installation prerequisite:** this checkout currently uses the package feed
`https://packagefeedproxy.microsoft.io/npm/`, including URLs in its lockfile.
Your environment must be permitted and able to access that feed. Installation
from public npm alone has not been verified. If access fails, stop and arrange
an approved dependency source with your IT team, or use the linked public npm
guide if your organization permits it. Do not disable TLS checks or bypass
network policy. If all dependencies are already cached, add `--offline`
to `npm ci`. See [dependency setup](docs/development.md).

You do not need to publish this package to npm or install it globally.

### 3. Create a separate folder for your generated projects

Keep credentials, generated files and deployment evidence out of this repository:

```powershell
$workspace = Join-Path $HOME 'mcp-work'
New-Item -ItemType Directory -Path $workspace -Force | Out-Null
$workspace
```

Save the printed path. Setup will ask for this existing workspace and a **new
project folder inside it**, such as `mcp-work\fx-demo`. Existing project folders
will not be overwritten.

### 4. Choose how you want to work

**Option A: Guided terminal setup**

From the toolkit folder, run:

```powershell
node .\bin\copilot-mcp.js
```

| Menu option | Use it to |
| --- | --- |
| Start a new MCP setup | Set up APIM, connect to an existing MCP server, or generate Container Apps, App Service or Functions source from a recipe file. |
| Review an existing setup or test run | Choose an APIM/reference project, hosting source project, end-to-end execution run or step-by-step validation run. Nothing continues automatically. |
| Review a configuration file (advanced) | Plan a fresh bounded execution without saving source first, review APIM/reference inputs, hosting recipes or Container Apps infrastructure choices, or select APIM resources. |
| Show all CLI commands (deploy, validate, HTML, FCC/plugin) | Start with the task-to-command guide, then find the separate commands for sign-in and other operations. |
| Exit | Leave without making changes. |

For APIM setups, choose existing or new APIM, Key Vault (only for API-key
backends), and resource group before entering their details. Existing resources
need full Resource IDs; new resources need names. Then review the files and
choose whether to save them. **This step does not sign in or deploy to Azure.**

The new-setup menu lists each hosting option separately, including Container
Apps **with or without APIM**. Hosting source setup asks for a prepared private
recipe JSON file, not field-by-field Azure answers: you copy the template and
edit its IDs/settings yourself. The wizard prints copy instructions and a field
checklist; it does not discover resources or populate IDs. See the
[preparation guide](docs/hosting-recipes.md#preparing-a-recipe-for-the-terminal-wizard). Functions is
a preview profile. These recipes require Entra caller authentication and fixed,
read-only GETs; backend access can be anonymous or use a Key Vault API-key
reference. Direct/gateway ACA also accepts prepared explicit
[OAuth/OBO pilot recipes](docs/backend-oauth.md): application client credentials,
per-user code + PKCE, or same-tenant OBO. These remain parameter-free fixed GETs
with separately reviewed manual hosting; App Service and Functions reject them.
The wizard does not author OAuth settings field by field.
Generation does not build, deploy or run a validation test.
Entra sign-in to the MCP endpoint is **not** Entra access to the REST backend;
see the [REST API security matrix](docs/hosting-recipes.md#rest-api-security-versus-mcp-caller-sign-in)
for the different APIM and generated-host capabilities.

**Option B: Skill-based guidance in GitHub Copilot app or CLI (recommended)**

In GitHub Copilot app, open this repository in a project session. In Copilot CLI,
start `copilot` from the toolkit folder. Use a prompt like:

> Read `skills\copilot-mcp\SKILL.md` from this checkout and use
> `bin\copilot-mcp.js`. Help me create a new MCP setup for a REST API.
> Ask one simple question at a time. Keep generated projects in a separate
> workspace outside this repository. Prepare local files only; do not sign in,
> deploy or call the endpoint yet.

You can also [install the included skill](docs/copilot-cli.md) for use from
other folders; that guide provides Copilot CLI installation paths. For the app
or another compatible coding-agent host, use its supported skill-loading
mechanism, or explicitly ask it to read the skill from this checkout. Keep the
complete `skills/copilot-mcp` directory, including its `references`, together
and identify the local toolkit path. The skill guides the same CLI; it does not
give the agent extra permissions or bypass terminal sign-in requirements.
Never paste passwords, API keys or tokens into prompts.

For less manual preparation, supply an official API documentation URL or local
OpenAPI file and the questions you want the MCP server to answer. The
[API discovery skill guide](skills/copilot-mcp/references/api-discovery.md)
directs Copilot to assess compatibility, explain gaps and prepare configuration
for review in the same conversation. It can also produce a handoff prompt.
Documentation discovery does not probe the API or authorize live operations.

### 5. Review the next step

If you saved an APIM setup, use its Resume report to follow these stages:

| Stage | What happens |
| --- | --- |
| Prepare | Save the reviewed configuration and deployment files locally. |
| Sign in and inspect | Select your Azure account and check the intended resources, with separate approval. |
| Deploy | Review and approve the exact Azure changes, including any new resources and costs. |
| Discover and test | Separately approve listing MCP tools and any eligible test call. |
| Connect to a consumer | Follow the separate Microsoft 365 or plugin onboarding process. |

Not every source or authentication method supports every stage. Follow the
report rather than skipping prerequisites. If an operation fails or its outcome
is unclear, inspect the retained state instead of repeating it blindly.
**A successful deployment or tool listing is not proof that Cowork or another
consumer can use the endpoint.**

Choose the entry point that matches your goal. These are not sequential steps
or automatic menu actions. Each has its own prerequisites and approvals:

| Next task | CLI entry point | Guide |
| --- | --- | --- |
| Deploy a supported APIM project | `mcp-resume`, then `mcp-provision-plan` / `mcp-provision` | [CLI contract](docs/cli-contract.md) |
| Plan a fresh execution without generating source first | `mcp-execution-schema` / `mcp-execution-plan` | [Runner choices and limits](docs/reusable-validation.md#choose-the-entry-point) |
| Continue a cleanly paused, unexpired execution | `mcp-execution-status`, then `mcp-execution-run` on the same run directory | [Resume before sign-in](docs/reusable-validation.md#choose-the-entry-point) |
| Validate step by step | `mcp-validation-schema` / `mcp-validation-plan` / `mcp-validation-start` / `mcp-validation-next` | [Reusable validation](docs/reusable-validation.md) |
| Validate an existing Entra endpoint without rebuilding | `mcp-session-plan` / `mcp-session` | [Existing-endpoint workflow](docs/reusable-validation.md#choose-the-entry-point) |
| Export private hosting HTML and architecture files | `mcp-handover-schema` / `mcp-handover-plan` / `mcp-handover-bundle` | [Deployment handover](docs/deployment-handover.md) |
| Choose FCC, Microsoft 365 / Cowork plugin, or None | `mcp-onboard-schema`, then terminal-only `mcp-onboard` | [Consumer onboarding](docs/consumer-onboarding.md) |
| Export an endpoint and observed tools without FCC or a plugin starter | `mcp-consumer-handoff-schema` / `mcp-consumer-handoff-plan` / `mcp-consumer-handoff-bundle` | [Private JSON handoff](docs/consumer-handoff.md) |
| Export consumer HTML and a plugin starter from prepared inputs | `mcp-consumer-schema` / `mcp-consumer-plan` / `mcp-consumer-bundle` | [Consumer exports](docs/consumer-onboarding.md) |

These are command names, not complete execution commands. Read the matching
schema/guide and review the exact plan before any effect. App Service/Functions
deployment and ACA OAuth/OBO pilot hosting remain manual. Consumer onboarding
can also be offered after interactive execution completes; selecting a consumer
does not authorize registration, publication or another proof.

## FSI demo idea: public exchange rates

A simple starting point is a fixed, read-only EUR/USD reference-rate endpoint:

```text
https://api.frankfurter.dev/v2/rate/eur/usd
```

In New setup, choose **REST API > Anonymous / no authentication > One fixed GET
endpoint** and enter the URL. The toolkit generates the minimal OpenAPI
definition for that one operation; it does not fetch the endpoint during setup.
For more complex APIs, supply a local OpenAPI 3.0.x JSON file and select operations.

Backend authentication and caller access are separate choices. Keep Entra
authentication for restricted callers, or explicitly choose public anonymous
access only after confirming the data is public and the operation is read-only.
Public mode requires request limits and exposes both the MCP and backing REST
routes; it is not suitable for licensed research or private customer data.
Azure management still requires sign-in, and APIM hosting is not free.

After separate deployment, testing and consumer onboarding, a demo prompt could be:

> Retrieve the latest available EUR/USD reference rate and its date. Calculate
> the indicative USD value of EUR 100,000 and explain why a bank's settlement
> amount may differ.

This is reference data, not a real-time trading quote. This recipe is not a
claim of completed end-to-end qualification. See the
[demo runbook](docs/fcc-demo.md) and [public-access limits](docs/scenarios.md#public-anonymous-apim).
Repository examples use fictional identifiers; replace them only with explicitly
selected values for your environment.

## What is supported

| Scenario | Current boundary |
| --- | --- |
| REST API through APIM | Selected operations with supported anonymous, Key Vault API-key or limited Entra authentication patterns. Not every API can be converted. |
| Public anonymous APIM | Explicit public-data/read-only declarations, anonymous backend, parameter-free fixed GETs and aggregate rate limits. Not anonymous access to private/key-protected APIs. [Public profile](docs/scenarios.md#public-anonymous-apim). |
| Container Apps, without APIM | SDK server, Entra sign-in, reviewed fixed GETs, Docker/ARM files and reviewed release preparation. [Recipe 1](docs/container-apps-recipe.md). |
| Container Apps behind APIM | Same SDK server; APIM proxies requests rather than generating tools. Signed gateway identity prevents direct-host bypass. [Recipe 2](docs/apim-gateway-recipe.md). |
| App Service | Same container on an existing Linux Basic-or-higher plan, with managed-identity image pull. [Recipe 3](docs/app-service-recipe.md). |
| Azure Functions | SDK custom handler on Linux Flex Consumption, with managed-identity storage. **Public preview.** [Recipe 4](docs/functions-recipe.md). |
| Existing MCP server | Anonymous and Entra references with separate discovery and eligible testing. API-key proxy compatibility depends on the provider. |
| Third-party OAuth MCP | Reference and authentication-registration preparation; integrated provider login, tool discovery and runtime proof are not supported on this path. |
| OAuth/OBO REST backends on ACA | Explicit application OAuth, hosted user PKCE and same-tenant OBO runtime pilots on direct/gateway ACA. Key Vault secret/certificate references; memory-only user connections. [Contracts and limits](docs/backend-oauth.md). Not named-provider/live qualification. |
| REST Basic / username-password backend | Design-only; not implemented on any host. OAuth token-endpoint client-secret authentication is not REST Basic support. |
| Microsoft 365 custom federated connector (FCC) | Prepare onboarding fields and observed tool metadata. Administrator registration and consumer verification are separate. |
| FCC / Microsoft 365-Cowork plugin / None selection | Implemented terminal onboarding with separately reviewed shared SSO registration or reference reuse. None leaves the endpoint and evidence unchanged. [Consumer journey](docs/consumer-onboarding.md). |
| Cowork plugin starter export | Local v1.28 manifest starter, observed tool descriptions and HTML guide, with explicit metadata placeholders. Not a complete WIQD project/package, publication or consumer-acceptance proof; automatic end-to-end toolkit-to-WIQD handoff remains unimplemented. |

For a new direct Container Apps setup, the [operator workflow](docs/hosting-recipes.md)
now includes prerequisite templates, immutable operation records, preserving-update
reviews, real-terminal handoffs and separate cost/cleanup planning. Container
Dockerfiles require reviewed builder/runtime image digests; no mutable base image
is selected automatically. Those operator commands prepare and record work, not deploy it.
Separate [host operations](docs/hosting-recipes.md#environment-diagnostics-and-private-image-pulls)
can diagnose Docker/npm connectivity or pull an exact private image without
shared Docker login. An opt-in terminal session can reuse one in-memory sign-in
across discovery and a separately approved proof; it never skips that approval.

For fewer interruptions, the separate opt-in
[bounded execution runner](docs/reusable-validation.md#bounded-execution-separate-contract-version-1)
accepts one reviewed, expiring grant for a fresh creation journey, then checks and
runs its authorized phases without repeated approval questions. It covers the
five existing validation families, including bounded Container Apps host
automation. Genuine sign-in and unsupported/manual acceptance gates remain
explicit; failed or uncertain work is never retried. Legacy validation and
terminal-session commands retain their separate approvals.

For the practical two-stage flow, [choose the runner entry point](docs/reusable-validation.md#choose-the-entry-point):
deploy without opening runtime sign-in, then continue when the owner is ready.
An independently reviewed existing-endpoint session needs no rebuild or new app;
it preserves previous failures and keeps one sign-in through discovery and proof.

The four SDK recipe commands generate source, deployment review files
and local release bundles; **generation itself never deploys to Azure.** App
Service and Functions still require separately performed deployment. Real
hosting behavior and Copilot Read-only labels still need live validation.
All four accept anonymous or [Key Vault API-key REST backends](docs/hosting-recipes.md#api-key-backends)
with a dedicated header or reviewed query parameter and a separate secret-reading
identity. Callers still require Entra; tools use fixed GET paths with bounded
declared query arguments, including explicit calendar-date range rules.
See [query arguments](docs/hosting-recipes.md#query-arguments-and-date-ranges).
Use the [shared workflow](docs/hosting-recipes.md) to connect a separately
deployed endpoint to the existing discovery and FCC steps.

API keys belong in Azure Key Vault, referenced by configuration, never stored
as values in toolkit JSON. [Native Windows SSO registration](docs/auth-registration.md#native-windows-sso-user-managed-profile)
uses an explicitly reviewed normal ATK profile; Linux/WSL is optional for SSO
and remains the isolated execution option. Custom OAuth execution still uses
the Linux adapter. Neither Docker nor Linux is required for the local quick start.
Testing support is narrower than generation support. Read the
[scenario matrix](docs/scenarios.md) before choosing a production use case.

## Learn more and contribute

| Goal | Guide |
| --- | --- |
| Follow the guided setup or use Copilot CLI | [Copilot CLI guide](docs/copilot-cli.md) |
| Choose an SDK server host or APIM gateway | [Four hosting recipes](docs/hosting-recipes.md) |
| Resume existing direct ACA validation or fresh direct ACA / ACA+APIM / native REST APIM / existing MCP and proxy journeys | [Reusable validation](docs/reusable-validation.md) |
| Connect through a custom federated connector | [FCC onboarding](docs/federated-connectors.md) |
| Understand sign-in and registration options | [Authentication guide](docs/auth-registration.md) |
| Use explicit commands and approvals | [CLI reference](docs/cli-contract.md) |
| See completed work, limitations and backlog | [Repository progress tracker](https://github.com/svarukala/Copilot-MCP-Toolkit/blob/main/docs/progress-tracker.md) |
| Develop, test or contribute fixes | [Development guide](docs/development.md) |
| Use the library from code | [Library API](docs/api.md) |
| Continue toolkit integration development | Repository [handoff](https://github.com/svarukala/Copilot-MCP-Toolkit/blob/main/docs/handoff.md) and [WIQD proposal](https://github.com/svarukala/Copilot-MCP-Toolkit/blob/main/docs/wiqd-handoff.md) |

Contributions should include relevant tests and contain only synthetic examples,
not real customer data or credentials. Tests are offline and do not contact
Azure, Microsoft 365 or data providers. Passing them does not establish live
service compatibility.

MIT; original attribution is retained in [LICENSE](LICENSE). Dependency notices
are in [THIRD-PARTY-NOTICES.md](THIRD-PARTY-NOTICES.md).
