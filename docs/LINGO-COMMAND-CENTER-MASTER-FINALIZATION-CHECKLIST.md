# LINGO Command Center — Master Finalization Checklist

**Snapshot:** 2026-11-30 UTC  
**Source of truth:** GitHub PR #697 and the Cloudflare staging resources listed below.  
**Release posture:** staging infrastructure deployed; authenticated acceptance pending; production unchanged.

## Executive disposition

The five-mode workbench and its isolated SAAAE/askLINGO staging service are deployed. The service is protected by Cloudflare Access, validates Access JWTs in the Worker, checks staging-only D1 grants, writes audit metadata, maintains session metadata in a SQLite Durable Object, and uses Cloudflare Workers AI with a free-quota request cap.

This is **not yet staging acceptance**: interactive operator login and authenticated end-to-end request verification have not been completed. GitHub Actions still fails before creating jobs. Device QA and independent security review remain outstanding.

## Workstream status

| ID | Workstream | Owner | Status | Evidence / next action |
|---|---|---|---|---|
| MC-01 | Five-mode UI (ASK, BUILD, ENGINEER, GAME STUDIO, COMMAND) | Studio engineering | DEPLOYED | studio/lingo-ai/index.html; staging hostname below |
| MC-02 | Cloudflare Access staging policy | Cloudflare owner | CONFIGURED | App 32ebd30f-3edf-4b42-9e59-23372bcadd59; policy fb069644-812c-4a6f-ac2e-3977ef42d6fc; login still needs human completion |
| MC-03 | Staging DNS + Worker route | Cloudflare owner | DEPLOYED | DNS 5a19f3333c773e7ee47b8207585921de; route 621e2628f2434d2096031639f90352c4 |
| MC-04 | SAAAE staging Worker | Platform engineering | DEPLOYED | lingo-saaae-staging, version 3, deployment 16abaee9-b263-4e65-9ff9-2bc4213ffee7 |
| MC-05 | D1 staging schema | Data/platform engineering | DEPLOYED | DB asklingo-v2-staging-isolated-20261130, ID 4c71de27-8d07-442b-9e44-530455b9b46a; migration 0001_saaae_staging.sql |
| MC-06 | D1 principal/grants/audit bootstrap | Security owner | CONFIGURED | One staging principal, two time-limited grants, one bootstrap audit event; no prompt data |
| MC-07 | Durable Object session metadata | Platform engineering | DEPLOYED | SQLite namespace 1b79c4619cf84194ac5f3c6304374f23; metadata only |
| MC-08 | Workers AI provider | AI/platform owner | MODEL PROBE PASS | @cf/openai/gpt-oss-20b; direct smoke probe returned STAGING_MODEL_READY; 2.6272701 neurons |
| MC-09 | ASK endpoint end-to-end | QA/security | NOT VERIFIED | Complete Access login, call /api/v1/ask-lingo/query, verify D1 audit + DO metadata |
| MC-10 | Prompt privacy | Product/security | CONFIGURED | No chat-body persistence; content digest only; UI warns against secrets and sensitive data |
| MC-11 | Rate/cost limits | Platform engineering | CONFIGURED | 20 requests/operator/UTC day; max 384 output tokens; Free Workers AI daily allocation |
| MC-12 | Node focused tests | Engineering | NOT RUN | Actions startup failure occurs before jobs; run locally or on a healthy runner |
| MC-13 | Aggregate npm test | Engineering | NOT RUN | Same runner blocker; do not mark passed |
| MC-14 | Independent security review | Independent reviewer | NOT RUN | Review JWT validation, D1 grants, audit integrity, DO, prompt/data handling |
| MC-15 | iOS / Android / tablet / LG webOS QA | Device QA | NOT RUN | Execute device matrix |
| MC-16 | Production Access app | Security/platform | PREPARE ONLY | No dedicated production SAAAE app found; production hostname and operators must be confirmed |
| MC-17 | Production D1 / DO isolation | Data/platform | PREPARE ONLY | Separate resources and migrations; no staging-to-production data copy by default |
| MC-18 | Production DNS / routes / Worker | Release engineering | NOT TOUCHED | Existing production routes remain unchanged |
| MC-19 | Production secrets / provider limits | Security/finance | NOT TOUCHED | No secrets or paid plan changes |
| MC-20 | PR #697 merge / tag | Release owner | DRAFT | Keep draft until all staging acceptance gates pass |

## Staging endpoints and resources

- Workbench + backend: https://saaae-staging.thelingolegacy.com/
- Health: https://saaae-staging.thelingolegacy.com/_health
- ASK API: POST https://saaae-staging.thelingolegacy.com/api/v1/ask-lingo/query
- Access app: LINGO SAAAE Staging Privileged Executor
- Worker: lingo-saaae-staging
- D1: asklingo-v2-staging-isolated-20261130
- Durable Object: SAAAEControlSession

## Mandatory staging acceptance gates

1. Operator completes Cloudflare Access sign-in using an allowed identity.
2. Authenticated /_health returns staging status, D1 connected, DO connected, inference configured, prompt persistence false, command execution false, production access false.
3. Submit a non-sensitive synthetic prompt; verify a valid model response.
4. Verify one D1 rate-limit row and correlated audit start/outcome events; verify no prompt body or transcript was stored.
5. Verify DO session metadata is scoped to the authenticated principal and contains no prompt text.
6. Verify missing/invalid JWT, wrong audience, unprovisioned principal, missing grant, cross-tenant context, audit outage, rate limit, and model quota exhaustion fail closed.
7. Run both focused Node test files and aggregate npm test on a healthy runner.
8. Complete independent security review and device QA.

## Production readiness gates

Production remains separate from staging. Before any promotion:

- Confirm the production hostname and business owner.
- Create a dedicated production Access application with explicit operator identities, MFA requirement, short session, no Bypass, and no broad account-wide access.
- Provision dedicated production D1 and Durable Object resources; do not bind staging databases or namespaces.
- Create a production Worker from the reviewed release SHA; do not promote staging Worker bindings or staging grants.
- Provision production secrets only through approved secret storage; never copy secrets into Git.
- Verify backup/restore and D1 Time Travel recovery; establish DO export/restore and retention procedures.
- Run full authenticated E2E, abuse, security, performance, privacy, and device QA.
- Deploy with a canary strategy only after acceptance; retain a verified rollback target.
- Record an explicit production promotion authorization immediately before any production DNS, route, Worker, data, or secret change.

## Evidence discipline

Use only these states: **PASS**, **FAIL**, **BLOCKED**, **NOT RUN**, **NOT VERIFIED**, **DEPLOYED**, **CONFIGURED**. A deployed Worker is not proof of an authenticated request. A source assertion is not proof that Node tests ran. A direct model probe is not proof that the authenticated ASK endpoint works.


---

## Live recovery addendum — 2026-12-03

**This addendum supersedes stale status labels above where they conflict.** The original checklist remains as historical evidence of the staging implementation and acceptance contract.

### Source and deployment reconciliation

- PR #697 is **MERGED**. Its earlier PR description and the original checklist's “DRAFT” wording are historical and must not be treated as current PR state.
- Core main at this checkpoint: `feb04c608d25b5db4288665f6cd771cd79a35159`.
- PR #737 is **MERGED**. It replaces unsupported `runner.id` expressions in three protected workflows with a GitHub Actions Jobs API lookup. Source inspection confirms the intended changes; it does not prove runtime success.
- The separate Cloudflare Worker `lingo-studio-control-center-staging` remains deployed at 100% on version `19b7ac37-cad2-4347-8122-ce976a3cd998`, deployment `dc80bc9e-3412-40f8-9bfc-a07dc3958372` (2026-11-30). Its currently served HTML explicitly labels itself **LOCAL DEMO ONLY**, **NO LIVE PROVIDER**, and **NO PRODUCTION ACCESS**. It is a static workbench prototype, not a connected live operations console.
- Do not infer that the separate static workbench is protected by the dedicated SAAAE Access application. The dedicated app protects `saaae-staging.thelingolegacy.com`; the generic `All Workers` Access app has no MFA requirement and must not be used as the security basis for confidential control-plane operations.

### Updated live gate state

| Gate | Current disposition | Evidence / remaining work |
|---|---|---|
| Core source repair | MERGED / SOURCE VERIFIED | PR #737 merged to Core main; exact main SHA above. |
| Core Actions job admission | FAIL / UNVERIFIED | Post-merge run `47039572836` failed. Its only job `143244013770` had zero steps, runner_id 0, and no runner assignment. No test executed. |
| Web Actions | FAIL / UNVERIFIED | Latest observed main run `46761941491` ended `startup_failure`; no healthy execution evidence. |
| Enterprise Actions | FAIL / UNVERIFIED | Latest observed main run `46815086303` ended `startup_failure`; CircleCI hosted execution still requires separate evidence. |
| G02 runner | BLOCKED / QUARANTINED | No positive provider runner assignment or successful sentinel execution; preserve disabled guards. |
| SAAAE Access MFA | POLICY CONFIGURED; INTERACTIVE ACCEPTANCE PENDING | 2026-12-06: organization `mfa_required_for_all_apps=true`, global MFA session 24h. SAAAE policy `fb069644-812c-4a6f-ac2e-3977ef42d6fc` now explicitly sets `allowed_authenticators=[security_key,totp]`, `session_duration=1h`, `mfa_disabled=false`; API write and GET read-back verified. Original two-operator allowlist, Allow decision, empty exclude/require and precedence preserved; app token session remains 1h. Owner confirmed enrollment/recovery, but inspected Access user API did not expose authenticator inventory. Interactive security-key/TOTP, expired-session, unauthorized/no-factor tests and separate Cloudflare dashboard/account-member MFA verification remain NOT VERIFIED. See `docs/security/LINGO-CLOUDFLARE-ACCESS-INDEPENDENT-MFA-STANDARD-v1.md`. |
| SAAAE interactive auth | NOT VERIFIED | Still requires successful allowed-operator logins and explicit unauthorized/non-MFA denial evidence. |
| SAAAE API, audit and authorization | NOT VERIFIED | Complete authenticated synthetic request, D1 audit correlation, DO metadata isolation, fail-closed abuse tests, hash-chain/checkpoint verification, and independent security review. |
| Unified Control Space | PROTOTYPE DEPLOYED / LIVE INTEGRATION NOT VERIFIED | Extend the existing Command Center work in place. Connect evidence-backed read-only status for Core, Web, Enterprise, Cloudflare, SAAAE, CI, staging, incidents and release gates. Provide drill-down to immutable source/run/job/step/log/artifact/deployment identifiers. |
| Production Worker parity | BLOCKED / P0 OPEN | Build and validate an immutable isolated staging candidate from canonical source; compare route-level assets and payment-disabled copy. Do not change production Worker, DNS, routes, secrets or data. |
| D1 inventory | METADATA DISCREPANCY DOCUMENTED | Direct read-only SQLite catalog inspection confirms tables despite unreliable inventory `num_tables` values. No writes. |
| Device QA | NOT RUN | Real iOS, Android, tablet and LG webOS checks remain outstanding. |
| Production release | PROTECTED HOLD | No production promotion, payment activation, production data migration, secret change or route change is authorized by this checklist. |

### One-control-space target architecture

The authoritative operator experience is the existing **LINGO Command Center / SAAAE staging surface**, not a new dashboard or duplicated Worker. Consolidate these views behind the dedicated SAAAE Access boundary:

1. **REVIEW** — read-only portfolio inventory, repository/branch/PR state, Cloudflare resources, provenance, configuration drift and evidence.
2. **SENTINEL** — continuous health, CI admission, runner, route, deployment, policy, data-integrity and cost/capacity observations; alert without mutating.
3. **REPAIR** — proposed changes, diffs, risk classification, preconditions, rollback plan and explicit approvals; no autonomous production mutation.
4. **RELEASE** — immutable staging candidates, test attestations, security/device acceptance, artifact checksums and release-readiness evidence.
5. **PRODUCTION CONTROL** — separate human-authorized operations only; least privilege, MFA, dual control for high-impact actions, signed exact-payload approvals, idempotency, append-only audit and verified rollback.

Every displayed status must link to its source revision, environment, run/job/step, log/artifact, resource ID, timestamp and verifier. Missing evidence must display **NOT VERIFIED**, never green. Browser clients must not hold provider credentials or call privileged provider APIs directly. The existing local-demo Worker remains a prototype until authenticated integration and security tests pass.

### Execution order and dependency rule

Run independent lanes in parallel: (A) provider Actions startup diagnosis across Core/Web/Enterprise, (B) G02 host provisioning and runner attestation, (C) SAAAE interactive/API/audit/security acceptance, (D) Command Center read-only evidence integration, (E) production asset parity candidate, (F) repository protection and PR disposition, and (G) device QA preparation. A lane may advance only when its prerequisites are evidenced. Do not activate G02, bypass failed CI, or promote a production candidate to compensate for another blocked lane.

**Final acceptance remains:** Preserve → Repair → Verify → Accept → Authorize → Release. This addendum records current status; it does not certify completion or authorize production release.


### Additional Access and routing evidence — 2026-12-03 05:12 UTC

Read-only Cloudflare checks now establish:
- The dedicated SAAAE staging app protects `saaae-staging.thelingolegacy.com`; zone Worker route `saaae-staging.thelingolegacy.com/*` targets `lingo-saaae-staging`, and DNS is proxied. This is the currently verified custom-host routing chain for SAAAE staging.
- The SAAAE staging Worker has workers.dev subdomain disabled and previews disabled. Its latest deployment remains version `4f9665fb-5e76-4a6e-9613-d1602ec2700f` at 100% (deployment `16abaee9-b263-4e65-9ff9-2bc4213ffee7`).
- The Command Center Worker `lingo-studio-control-center-staging` is deployed at 100% on version `19b7ac37-cad2-4347-8122-ce976a3cd998`; workers.dev is enabled and preview URLs are enabled. No matching zone Worker route was returned for its name or control-center patterns.
- The zone DNS inventory includes proxied `studio-preview.thelingolegacy.com` (AAAA `100::`), but the current Access app inventory did not return an Access application for that hostname. Its complete origin binding (Worker route versus Pages/custom-host integration) is not established by these reads.
- The generic Cloudflare Access application `All Workers` (`23f8af94-4573-46af-8774-e245d01d6ece`) has a 168-hour session and two allow policies with no MFA requirement: account-member inclusion and a single named operator email. It governs the generic Workers preview URL surface, not the dedicated SAAAE custom-host policy.

**Security disposition:** do not put privileged command operations, secrets, production mutations or confidential evidence behind the generic Workers preview policy. Do not broaden the existing SAAAE app to cover unrelated Worker previews. Before live Command Center integration, establish a dedicated staging hostname, dedicated Access application, exact operator allowlist, required MFA, short session, and fail-closed routing; then validate allowed and denied sessions. Keep the present local-demo Worker non-privileged until that boundary is proven. No Access policy, DNS, Worker route, Worker deployment or production resource was modified by this audit.


### Preview build routing evidence — 2026-12-03 05:14 UTC

The documentation branch is included by two existing Cloudflare Pages preview projects:
- `lingo-execution-center-preview` builds from `studio-sites/execution-center/**`, with preview branch include `feat/execution-center-hq-preview-2026-11-19`; its latest deployment record now references this branch commit, but the deployment stage is still `queued` / `idle` (no build or deploy stage started).
- `lingo-flutter-firebase-preview` also includes the documentation branch through its broad preview-branch and path filters; its latest deployment record is likewise `queued` / `idle`.
- Both projects have `production_deployments_enabled=false`; these are preview-only project configurations.

This demonstrates that a documentation-only commit is triggering preview deployment records in unrelated Pages projects because their branch/path filters are broad. No production deployment occurred. Review the path filters so the Command Center source path is isolated from unrelated Flutter previews and documentation-only changes do not enqueue unnecessary builds. Do not change Pages project settings in this audit.


### Staging runtime binding and observability inventory — 2026-12-03

Read-only Worker settings:
- `lingo-saaae-staging`: compatibility date `2026-11-30`; bindings are AI `AI`, D1 `SAAAE_DB` → `4c71de27-8d07-442b-9e44-530455b9b46a`, and Durable Object namespace `SAAAE_SESSIONS` → `1b79c4619cf84194ac5f3c6304374f23`, class `SAAAEControlSession`.
- `lingo-studio-control-center-staging`: compatibility date `2026-11-02`; returned bindings array is empty. This is consistent with its local-only UI prototype status; it is not wired to the SAAAE service, D1, or Durable Objects.
- Production Worker `thelingolegacyv-5`: returned bindings remain only ASSETS, CANONICAL_DOMAIN and PUBLIC_SITE_URL; no production runtime change was made.
- All three returned settings show `logpush=false` and no tail consumers. Centralized Worker telemetry / tail-based evidence collection is therefore not configured in these settings. This is an observability gap to address in staging with privacy-safe structured logs and redaction before any production design is proposed.

Do not copy SAAAE staging database or Durable Object bindings into the UI Worker. The Command Center should call a narrowly scoped, authenticated SAAAE control API through the dedicated Access boundary; no browser-side provider secrets or direct privileged D1/DO access.


### Correction: Execution Center Pages Function exists

A deeper source-tree inspection found `studio-sites/execution-center/functions/api/snapshot.js` on the existing Execution Center preview branch. This corrects the earlier provisional statement that no backend route had been established. The Pages Function does provide a server-side `GET /api/snapshot` endpoint.

Its current contract is deliberately public/read-only: it fetches the public GitHub API for Core main, recent Actions runs and open PRs, and probes public GET endpoints on `thelingolegacy.com` (`/healthz`, `/api/v1/platform/status`, `/api/v1/platform/gates`); it also reads public `firebase.json` and `.firebaserc`. It uses no GitHub token, Cloudflare account API credentials, SAAAE Access JWT, or private repository/runner administration. Failed requests are retained as explicit source errors.

**Updated disposition:** Execution Center HQ is more than a static mockup: it has an existing public, read-only Pages Function and can serve as the unified portfolio overview shell. It is still not a privileged control plane and cannot independently verify Cloudflare account resources, private runner assignments, SAAAE authorization/audit, MFA login outcomes, or production release approvals. Preserve this read-only endpoint and add privileged evidence only through a separately authenticated server-side SAAAE API after Access and authorization acceptance. Do not move provider secrets to the browser or expose privileged mutations through `/api/snapshot`.
