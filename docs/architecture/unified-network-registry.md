# Unified LINGO × THE LINGO LEGACY Network Registry
**Registry class:** Initial verified infrastructure baseline  
**Inspection date:** 2026-12-06  
**Status:** PARTIAL — read-only inventory completed for the connected GitHub organization and Cloudflare account; application-level ownership, agent runtime, and cross-repository reconciliation remain open.  
**Canonical enterprise:** THE LINGO LEGACY  
**Platform and product identity:** LINGO  
**Canonical headquarters:** https://thelingolegacy.com/

## 1. Authority and operating model

- THE LINGO LEGACY is the parent enterprise and governance authority.
- LINGO is the platform, product, technology, community, and network identity operated within the enterprise.
- `thelingolegacy.com` is the canonical enterprise headquarters and gateway; it does not replace the LINGO identity.
- Product applications may remain separately deployed when this preserves isolation, ownership, reliability, or security. "One roof" means one governed network and coordinated operating model, not one monolithic application.
- No production release is implied by this registry.

## 2. Cloudflare account baseline

**Account display name:** THE LINGO LEGACY  
**Zone:** `thelingolegacy.com`  
**Account-level two-factor enforcement:** `enforce_twofactor = true` (direct account API read on 2026-12-06). This does not prove that every member has completed enrollment or recovery validation.

### 2.1 Worker inventory

The account inventory returned these Worker scripts:

| Worker | Registry classification |
|---|---|
| `thelingolegacyv-5` | Existing primary public-site Worker; production routes target it |
| `lingo-ecosystem-atlas` | Atlas-specific Worker; atlas hostname route |
| `lingo-flagship-root` | Separate flagship Worker exists; no canonical production route assignment established in this inspection |
| `lingo-flagship-site-preview` | Preview Worker |
| `lingo-integration-config-404` | Restricted integration-configuration response Worker |
| `lingo-saaae-staging` | SAAAE staging Worker |
| `lingo-studio-control-center-staging` | Staging control-center Worker |
| `lingo-unified-control-tower-preview` | Preview control-tower Worker |
| `lingo-static-backup-proxy` | Static backup route Worker |
| `lingo-resilience-gateway` | Resilience Worker; route/operational acceptance not established here |
| `lingo-execution-staging` | Staging execution Worker |
| `asklingo-v2-staging` | askLINGO staging Worker |
| `lingo-liquidator-runtime-staging` | Liquidator staging Worker; no financial authority inferred |
| `thelingolegacy-web` | Separate web Worker exists; production route assignment not established here |
| `lingo-sentinel-staging` | Staging sentinel Worker |

**Important:** inventory presence is not proof of health, deployment currency, bindings, application functionality, or agent authorization. Every Worker still requires version, environment, binding, route, log, and health verification.

### 2.2 Observed Worker routes

The current route inventory includes:

- `thelingolegacy.com/*` → `thelingolegacyv-5`
- `thelingolegacy.com/` → `thelingolegacyv-5`
- `www.thelingolegacy.com/*` → `thelingolegacyv-5`
- `lingo.thelingolegacy.com/*` → `thelingolegacyv-5`
- `thats-my-lingo.thelingolegacy.com/*` → `thelingolegacyv-5`
- `theriseofzavione.thelingolegacy.com/*` → `thelingolegacyv-5`
- `therealzavione.thelingolegacy.com/*` → `thelingolegacyv-5`
- `cyber.thelingolegacy.com/*` → `thelingolegacyv-5`
- `solar.thelingolegacy.com/*` → `thelingolegacyv-5`
- `drip.thelingolegacy.com/*` → `thelingolegacyv-5`
- `site.thelingolegacy.com/*` → `thelingolegacyv-5`
- `luxe.thelingolegacy.com/*` → `thelingolegacyv-5`
- `web.thelingolegacy.com/*` → `thelingolegacyv-5`
- `hub.thelingolegacy.com/*` → `thelingolegacyv-5`
- `ai.thelingolegacy.com/*` → `thelingolegacyv-5`
- `blog.thelingolegacy.com/*` → `thelingolegacyv-5`
- `atlas.thelingolegacy.com/*` → `lingo-ecosystem-atlas`
- `launch.thelingolegacy.com/*` → `lingo-static-backup-proxy`
- `saaae-staging.thelingolegacy.com/*` → `lingo-saaae-staging`
- Restricted `/integration-configurations` patterns on apex and www → `lingo-integration-config-404`

More-specific route patterns exist for integration-configuration paths. Route precedence and behavior must be included in the next routing test.

### 2.3 DNS and hostname observations

Observed product/service hostnames include:

`admin`, `ai`, `app`, `atlas`, `blog`, `casino`, `cyber`, `drip`, `hub`, `launch`, `lingo`, `luxe`, `resilience`, `saaae-staging`, `site`, `solar`, `sparkling-rain`, `studio-preview`, `thats-my-lingo`, `therealzavione`, `theriseofzavione`, `v3`, `v4`, `web`, plus apex and `www`.

Specific observations:
- `app.thelingolegacy.com` is a CNAME to `my-flutter-app.pages.dev`, with Cloudflare proxy disabled.
- `admin.thelingolegacy.com` is a CNAME to a Firebase Hosting hostname, with proxy disabled.
- `atlas.thelingolegacy.com` is proxied and routed to `lingo-ecosystem-atlas`.
- `launch.thelingolegacy.com` is proxied and routed to `lingo-static-backup-proxy`.
- `casino.thelingolegacy.com` is proxied to `proxy-v2.appdeploy.ai`; an enabled 301 redirect rule targets the canonical `/thats-my-lingo` path while preserving the incoming path and query string. Public HTTP behavior and nested-path validity remain unverified.
- `www` is a proxied CNAME to the apex and has an explicit Worker route.

DNS existence does not prove the hostname's application is healthy or accepted.

### 2.4 Pages projects

| Pages project | Current registered Pages hostname | Custom domain observed |
|---|---|---|
| `my-flutter-app` | `my-flutter-app.pages.dev` | `app.thelingolegacy.com` |
| `thelingolegacy-static-backup` | `thelingolegacy-static-backup.pages.dev` | none in current project metadata |
| `lingo-legacy-github-integration-test` | `lingo-legacy-github-integration-test.pages.dev` | none |
| `lingo-storyworlds-verification-20261205` | `lingo-storyworlds-verification-20261205.pages.dev` | none |
| `lingo-flutter-firebase-preview` | `lingo-flutter-firebase-preview.pages.dev` | none |
| `lingo-execution-center-preview` | `lingo-execution-center-preview.pages.dev` | none |
| `lingo-enterprise-verification` | `lingo-enterprise-verification.pages.dev` | none |
| `lingo-web-worker-verification` | `lingo-web-worker-verification.pages.dev` | none |

The preview projects are not production acceptance. Project source, build settings, access policies, current deployment SHA, and test evidence must be checked per project.

## 3. GitHub repository inventory

The connected GitHub account exposed 39 repositories under `thelingolegacy-blip` at inspection time:

- `-the-lingo-legacy-master`
- `thelingolegacy-hub`
- `LingoLegacy-MasterBlueprint`
- `thelingolegacy-hub-`
- `-the-lingo-legacy-hub`
- `ZavioneLingo`
- `kottens-code-engine`
- `LINGO_LEGACY_HQ`
- `thelingolegacy-blip-REPO-`
- `TheLingoLegacy`
- `Kotton-code-engine`
- `Loyaltylaneapparel`
- `Lingolegends`
- `Devontray`
- `Theriseofzavione`
- `Github`
- `Tricia-escape-`
- `LingoLegacy-`
- `thats_my_lingo_app`
- `lingo_backend`
- `lingo_admin_console`
- `lingo_website`
- `lingo_documentation`
- `lingo_assets`
- `codemagic-docs`
- `THATS-MY-LINGO`
- `nextjs-boilerplate`
- `chatbot`
- `angular`
- `django`
- `TheLingoLegacy-Web`
- `nextjs`
- `lingo-legacy-`
- `Spades_is_my-lingo`
- `Spades-is-my_Lingo`
- `Tv-os`
- `Backend`
- `Games`
- `Lingo-enterprise`

This is an account-visible inventory, not proof that all repositories are canonical, current, production-connected, or safe to merge. The next reconciliation step is to assign each repository a canonical role, owner, lifecycle status, source-of-truth relationship, and disposition. Do not delete or merge repositories solely because their names appear duplicative.

## 4. Active release candidates and known gates

### PR #754 — public-surface safety candidate
- Repository: `thelingolegacy-blip/TheLingoLegacy`
- Branch: `release/public-surface-safety-current-main-20261204`
- Current observed head at registry creation: `dd6409e3d7f53d485350e1adbdc519d24caf1ddb`
- Status: OPEN / DRAFT / UNMERGED.
- Current-head GitHub Actions pull_request runs: none returned; combined status checks: none returned.
- G02 remains FAIL / UNVERIFIED. G02 runner and sentinel workflows remain guarded; do not remove their protection without qualifying evidence and separate acceptance.
- Candidate includes removal of the retired retired house identity archive files and legacy public pages; the PR diff contains deletions of retired references and no added retired-name references. This does not prove all repositories, branches, assets, Pages projects, and public routes are clean.
- Candidate preview deployments have succeeded, but preview success is not production acceptance or proof of GitHub Actions/G02 runner qualification.
- Keep draft and production protected until all release gates are satisfied.

### PR #760 — identity/data architecture ADR
- Repository: `thelingolegacy-blip/TheLingoLegacy`
- Branch: `architecture/firebase-auth-supabase-postgres-adr003`
- Status at inspection: OPEN / DRAFT / UNMERGED.
- Intended architecture: Firebase Authentication for identity; Supabase PostgreSQL as primary application database only after acceptance; Firestore is legacy scaffolding, not a new-write target.
- Supabase API reports project ACTIVE_HEALTHY, but database inspection failed PostgreSQL authentication (28P01) and additional checks were unavailable while the project reported hibernated.
- Firebase staging project/app registration and build-time platform identifiers remain unverified.
- No production data writes or database schema changes are authorized by this record.

## 5. Unified agent and automation registry

The following names are designated by the enterprise operating brief, but runtime existence, deployment, connectivity, and permissions have not yet been independently established:

| Agent / identity | Intended role | Current evidence status |
|---|---|---|
| Eliza | Chief AI orchestrator | Designated; runtime/connector status unverified |
| LLG / LINGO LEGACY GANG | Coordinated AI workforce | Operating model designated; runtime unverified |
| Leona | Assigned operations and coordination | Designated; runtime unverified |
| Lindsay | Research, documentation, communications, coordination | Designated; runtime unverified |
| London | Engineering support and system coordination | Designated; runtime unverified |
| D’USSE | Approved house identity/workstream, not presumed to be an AI agent | Brand identity established; agent status not applicable unless a separate implementation is found |
| Other bots, agents, and liquidators | Discover and classify by actual implementation | Not yet comprehensively inventoried |

Do not report an agent as deployed, online, autonomous, or capable until its actual runtime, identity, permissions, tools, health, and successful test are verified. No agent may self-approve production releases, expand its own privileges, or execute restricted financial actions.

### 5.1 Read-only runtime inspection of selected staging Workers

The following conclusions come from inspecting deployed Worker source and the latest version metadata, not merely from script names:

| Worker | Latest observed version | Verified behavior | Remaining limitation |
|---|---:|---|---|
| `asklingo-v2-staging` | 1 | Tagged `disabled` / `no-inference`; exposes a health-only staging response stating no query or execution surface is enabled; version has an `ASKLINGO_DB` D1 binding | Not a functioning assistant or inference endpoint; no Eliza orchestration |
| `lingo-execution-staging` | 3 | Cloudflare Access JWT verification; allowlists only `staging.preview_probe`; records tasks with approval and idempotency controls; denies self-approval; version has a `SAAAE_DB` D1 binding | Staging-only probe workflow, not a general autonomous agent or production executor |
| `lingo-sentinel-staging` | 1 | Read-only scheduled probe; current target list contains one preview target; health response explicitly sets repair, acceptance, and release authority to false | Monitoring coverage is narrow; no autonomous repair or release |
| `lingo-liquidator-runtime-staging` | 1 | GET-only health/heartbeat host; reports `host_online_agent_unregistered`, `readiness: scaffold_only`, `execution_enabled: false`, and `default_deny: true`; no bindings | No registered supervisor or liquidator agent; no task execution or financial authority |
| `lingo-studio-control-center-staging` | 8 | Staging control-center/workbench UI exists | Source inspection did not establish an agent registry, Eliza orchestrator, or authenticated agent handshake |
| `lingo-unified-control-tower-preview` | 3 | Preview dashboard exists | Snapshot data is dated 2026-11-16 and references older release evidence; refresh and source binding are required before it can be treated as current command-center status |

The Sentinel Worker has a configured five-minute cron trigger (`*/5 * * * *`); the liquidator, execution, and askLINGO staging Workers have no cron schedules. Sentinel observability logs are enabled, but its current monitored target list remains one preview endpoint. The target URL could not be retrieved through the inspection browser, so public reachability remains unverified.\n\nThe selected Worker source inspections did not find Eliza, Leona, Lindsay, or London runtime implementations. GitHub code search also returned no indexed code hits for those agent names. This is evidence that these named agents are not yet verified as deployed—not proof that no implementation exists in unindexed repositories, external systems, or connected services.

No Worker was modified or redeployed during this inspection. The next safe engineering step is to define and implement the missing authenticated agent registry and handshake contract in staging, beginning with a least-privilege Eliza coordinator, then registering Leona, Lindsay, London, and other agents only when their actual runtime and tool permissions are verified.

## 6. Data and application architecture status

- Firebase Authentication is the intended identity provider in the current ADR candidate.
- Supabase PostgreSQL is the intended primary application database after security, schema, RLS, tenant isolation, backup, restore, and credential acceptance.
- Firestore remains legacy scaffolding; no new primary writes are intended.
- The Flutter repository currently contains Firebase Core/Auth and Firestore dependencies and does not yet include the Supabase Flutter client.
- No dual-primary writes are authorized.
- No production database writes, payment activation, SMS activation, or user-data migration are authorized by this registry.

### 6.1 Read-only inspection of the staging execution database

The latest deployed `lingo-execution-staging` version has a `SAAAE_DB` D1 binding to database `asklingo-v2-staging-isolated-20261130` (database ID `4c71de27-8d07-442b-9e44-530455b9b46a`). Read-only schema inspection confirmed the expected tables exist: `principals`, `grants`, `approvals`, `audit_events`, `execution_tasks`, `idempotency_keys`, and `rate_limit_buckets`.

Read-only row counts at inspection:
- `principals`: 1
- `grants`: 4
- `audit_events`: 1
- `approvals`: 0
- `execution_tasks`: 0
- `idempotency_keys`: 0
- `rate_limit_buckets`: 0

All inspection queries reported zero rows written. This confirms that the staging execution database has a real schema and a small amount of bootstrap identity/grant/audit state; it does not establish end-to-end execution acceptance, successful approval flow, populated operational activity, production data readiness, or agent workforce readiness. Do not expose principal or grant identity details in public documentation.

## 7. Retired identity cleanup requirement

The superseding enterprise directive is to remove all retired retired house identity / retired identity identity references and materials across active and archived repositories, documentation, websites, legal/brand materials, creative assets, and historical archives. Do not preserve a separate retired-identity archive. Use approved D’USSE naming where applicable.

The current PR #754 candidate removes identified archive files and legacy pages in its own branch. A GitHub default-branch code search still identifies old references in the current main branch and in at least one separate repository, `LINGO_LEGACY_HQ`. Therefore portfolio-wide cleanup is NOT COMPLETE. Continue repository-by-repository inspection and remove or replace references only after determining the file's role and preserving unrelated legal or technical records that do not contain the retired identity.

## 8. Required next actions

1. Reconcile all 39 repositories into a canonical repository map; identify duplicates, archived projects, and source-of-truth ownership before any merge or deletion.
2. Inspect all branches and default branches for retired identity references and stale enterprise naming; reconcile the separate `LINGO_LEGACY_HQ` findings.
3. Inspect every Cloudflare Worker version, route, binding, secret name (never expose secret values), deployment, and health signal.
4. Resolve overlapping Worker ownership and route precedence, especially the apex root, wildcard apex, www, `app`, `atlas`, `launch`, and staging hostnames.
5. Verify the casino redirect publicly, including nested paths; do not assume route suffix compatibility.
6. Establish the actual Eliza/LLG/Leona/Lindsay/London runtime registry and test authenticated agent handshakes.
7. Resolve GitHub Actions startup failure without weakening G02 or creating duplicate runners.
8. Resolve Supabase database credential/hibernation access through approved credential recovery; never request secrets in chat.
9. Verify Firebase project ownership, web/iOS/Android app registrations, and staging claims without exposing credentials.
10. Complete preview browser/device/accessibility/privacy acceptance and record evidence.
11. Keep production protected until independent acceptance, rollback readiness, and explicit release authorization.

## 9. Public production route and asset drift — live inspection

A live public-page inspection on 2026-12-06 found that the currently served production surface does not match the safer repository candidate:

| Public route | Live observed condition | Candidate/source condition | Disposition |
|---|---|---|---|
| `/drop/` | Live page advertises Stripe-ready checkout, $10–$50 paid founder packs, and a request form | Candidate removes the checkout client and makes the page browse-only with disabled preview controls | Production asset drift; do not activate payments |
| `/full-entity-simulcast/` | Live page displays the retired house identity, phone-number collection, beacon-alert opt-in, and broadcast/ignition controls | Candidate is a noindex static planning preview with the beacon path hard-disabled | Critical public-surface drift; do not activate SMS, geolocation, broadcasting, or monetization |
| `/thats-my-lingo/` | Live page displays dollar-denominated jackpot figures, a Bet control, and founder-checkout messaging despite virtual-only disclaimers | Current repository source uses Demo Coins, labels the amount as Total Spin Stake, and keeps purchases/checkout inactive | Production Worker is serving stale assets relative to repository source; reconcile the Worker asset bundle before release |

The live page observations are supported by the public routes inspected during this review. The current production Worker remains version 137 at 100% traffic, while the candidate has not been promoted. The casino subdomain redirect is configured in Cloudflare but its public HTTP response could not be retrieved by the inspection browser; redirect behavior remains UNVERIFIED.

This is a production-critical source-of-truth and asset-provenance mismatch. Before promotion, verify the exact Worker asset manifest and commit provenance, ensure all three routes resolve to the accepted candidate assets, run route-level regression tests, prepare rollback, obtain independent acceptance, and secure separate production authorization. Do not solve this by directly mutating production assets or routes during the protected hold.

## 10. Status vocabulary

Use only evidence-backed statuses: `VERIFIED PASS`, `VERIFIED FAIL`, `UNVERIFIED`, `BLOCKED`, `IN PROGRESS`, `ACCEPTED`, `AUTHORIZED`, and `DEPLOYED`.

A configured resource is not necessarily working. A successful preview is not production. A passing test is not human acceptance. Human confirmation to continue engineering is not production release authorization.

**Master sequence:** Preserve → Reconcile → Repair → Restore → Integrate → Verify → Test → Accept → Authorize → Deploy → Monitor → Improve.
