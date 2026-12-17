# THE LINGO LEGACY — Live Production Observation

**Observation date:** 2026-12-16  
**Record class:** Read-only provider and public-surface observation  
**Status:** PARTIAL LIVE INVENTORY — PRODUCTION ACCEPTANCE NOT ESTABLISHED  
**Repository base:** `main` at `544e495e497f1007c3eb0188616e90e4b147a954`  
**Execution authority:** LINGOforge admitted workers only  
**Source-control authority:** GitHub  
**Provider/runtime mutation:** None. Source changes are isolated to the review branch.

## 1. Executive finding

The public domain and several Cloudflare services exist and respond, but the evidence does not support the claim that the complete LINGO LEGACY stack is operational or production-accepted. The public apex currently resolves through a production Worker that sends visitors to a page explicitly labeled a staging preview. The production Worker has a D1 binding to a database containing only Cloudflare's internal `_cf_KV` table, while a separate `lingo-production` D1 database contains application tables but is not the binding currently attached to that Worker. R2 is not enabled. LINGOforge's trusted Linux/Docker execution host has not been demonstrated through a connected execution interface.

## 2. Public surface and routing

- Cloudflare zone `thelingolegacy.com` is `active`.
- Live Workers Routes readback shows `thelingolegacy.com/` and `thelingolegacy.com/*` routed to `thelingolegacyv-5`; the wildcard also serves the configured public subdomains. The root route is not assigned to the separate `lingo-flagship-root` Worker.
- The current `thelingolegacyv-5` deployment is version **379** at **100%**. The version was uploaded from the Cloudflare dashboard (`source=dash`) and has no repository commit SHA in its version metadata, so source-to-deployment provenance is not established. Its version metadata records a D1 binding named `Binding 1` to database `My-binding`.
- The public apex redirects to `/studio-hub/`. The returned Studio Hub page explicitly identifies itself as a staging preview and states shared identity, account and wallet services are not connected; it also states payments and other gated services are not enabled.
- The production route inventory still includes `thats-my-lingo.thelingolegacy.com/*`. This conflicts with the remembered deployment-canceled decision. No route was removed; reconcile the route's intended status and rollback plan before changing it.
- The live route inventory also includes a dedicated `lingo-integration-config-404` Worker on integration-configuration paths. Confirm whether this is intentional and aligned with the public navigation contract.
- A public `/healthz` request returned `ok` in a crawl dated last week. This is a shallow liveness response, not proof of application readiness.
- The independent resilience gateway's `/healthz` and `/readyz` returned healthy/ready, but its own page states it does not represent the health of other LINGO services. Its embedded observation timestamp is 2026-11-23.

## 3. Cloudflare Workers and execution scaffolds

| Resource | Current observation | Interpretation |
|---|---|---|
| `thelingolegacyv-5` | Version 379, 100%; apex and multiple subdomain routes; D1 binding `Binding 1` → `My-binding`; logs enabled at 10% sampling; traces disabled. | Public production Worker is deployed, but this does not establish full product/backend readiness. |
| `lingo-execution-staging` | Version 3, 100%; tags `staging`, `default-deny`, `no-production-release`; binds `SAAAE_DB` to isolated staging D1; logs enabled; traces disabled; workers.dev subdomain enabled; no production route. | Staging execution scaffold only. Its tags and code contract prohibit treating it as production execution authority. |
| `lingo-liquidator-runtime-staging` | Version 1, 100%; annotation says read-only health and default-deny task execution; no resource bindings; no observability configuration; workers.dev subdomain enabled. | A health/runtime placeholder, not an admitted liquidator execution worker. |
| `asklingo-v2-staging` | Tags include `disabled` and `no-inference`; workers.dev subdomain disabled; D1 binding points to the 2026-11-22 staging database. | Do not activate until identity, inference, persistence, policy and acceptance are independently verified. |
| `lingo-saaae-staging` | Staging route exists; binds isolated D1, Durable Object session metadata and Workers AI; subdomain disabled; version annotations state no command execution and no production access. | A bounded staging SAAAE/askLINGO surface, not a production command executor. |

No Worker or route was modified. No worker was admitted or activated by this observation.

## 4. D1 schema readback

The D1 inventory endpoint's `num_tables` metadata returned zero for all seven databases. Direct read-only SQL against each database's `sqlite_master` contradicted that metadata for six databases. Therefore the inventory field must not be used alone to conclude that all databases are empty.

| Database | Direct read-only catalog observation | Current relationship |
|---|---|---|
| `My-binding` | Only `_cf_KV`; no application tables. | Bound to current production Worker version 379. |
| `asklingo-v2-staging-isolated-20261130` | 8 tables including approvals, audit events, execution tasks, grants, principals and idempotency keys. | Bound to staging execution/SAAAE worker. |
| `asklingo-v2-staging-20261122` | 7 tables including approvals, audit events, grants, principals and idempotency keys. | Bound to disabled askLINGO staging Worker. |
| `lingo-game-engine-staging-20261107` | 7 tables including game accounts, progression, sessions, wallets and ledger. | Staging database. |
| `lingo-loyalty-staging` | 5 tables plus `loyalty_wallet_balances` view. | Staging database. |
| `world-engine-db` | 11 application tables plus `_cf_KV`. | World engine database; binding ownership requires reconciliation. |
| `lingo-production` | 17 application tables plus `_cf_KV` and SQLite sequence metadata. | Separate production-named database; not the current production Worker binding. |

This is schema-name evidence only. It does not validate row integrity, RLS/authorization, backups, restore, data ownership or application compatibility. The main-branch repository contains only one SQL migration file, `migrations/0001_saaae_staging.sql`, and that file explicitly creates a staging-only SAAAE schema. A read-only catalog check found no `d1_migrations` tracking table in any of the seven databases. This does not prove that no manual migrations ever occurred; it means an authoritative migration ledger was not found. Preserve every database. Do not repoint the production Worker or run migrations until the canonical binding, schema source, migration ledger, backup and rollback plan are reconciled.


## 5. Cloudflare Pages and device-surface observations

- Nine Pages projects were returned by the account inventory.
- `lingo-webos-tv-preview` has an active custom-domain record for `tv.thelingolegacy.com`. Its most recent preview deployment for `feat/webos-tv-foundation-2026-12-16` completed successfully, while its latest production-environment deployment is queued/idle and has not started. The public URL could not be retrieved by the external web inspection service, so live device-surface health remains UNVERIFIED.
- `my-flutter-app` has an active custom-domain record for `app.thelingolegacy.com` and a historical production deployment marked successful from 2026-08-30. Its deployment metadata has no commit SHA; the public URL could not be retrieved. Treat it as an existing deployment with unverified provenance and current health, not as an accepted current mobile release.
- `lingo-web-worker-verification` has a successful preview deployment from 2026-12-15; it has no custom domain and is not a production release.
- The skill-system review branch triggered automatic Pages preview records in several connected projects. Those records are queued/idle with no deployment stage started. They are preview records only and do not satisfy LINGOforge G02/G03.
- Other inspected projects, including the Flutter/Firebase preview, storyworlds verification, execution-center preview, static backup and enterprise verification, had queued/idle preview deployments or no verified live domain. No Pages production deployment was started by this work.

These Pages records are separate from the Cloudflare Workers apex deployment. A configured active custom-domain record does not prove the destination is currently serving a healthy application.

## 6. Storage, database and identity providers

- Cloudflare R2 bucket listing returned HTTP 403 / error 10042: R2 must be enabled through the Cloudflare Dashboard. No bucket could be verified. No subscription or paid plan was activated.
- Supabase project readback reports `ACTIVE_HEALTHY` and PostgreSQL 17.6.1. Migration listing and table listing timed out. Supabase issue checks reported security, performance and health checks as unavailable because the project was reported hibernated by the check service. This is contradictory provider evidence, not a clean audit.
- No Firebase-specific connector or direct LINGOforge execution-host connector was exposed in the current tool session. This does not prove those resources do not exist; it means they could not be independently inspected or operated here.
- No secret values were requested or exposed.
- External probes of the staging Worker `workers.dev` endpoints and the SAAAE staging health endpoints could not be retrieved by the web inspection service. These endpoints remain UNKNOWN / UNVERIFIED, not confirmed down.

## 7. GitHub source and CI evidence

- The Core repository `main` head at the start of this audit was `544e495e497f1007c3eb0188616e90e4b147a954` (merged PR #859).
- The latest inspected Actions runs on `ops/execution-acceleration-2026-12-16` completed with failed checks/jobs. Job logs returned 404 from the log retrieval endpoint and the job-step endpoint returned no steps. This is failed/insufficient execution evidence, not proof that tests ran successfully.
- PR #820 (Liquidators sharding) remains open and draft.
- The Core repository tree contains the deterministic `lingoassister/repair-engine.mjs` and its test file, but no canonical skill registry or training engine. The new skill system is being added inside this existing module boundary rather than creating a new top-level architecture.

## 8. Gate disposition

| Gate | Disposition | Evidence still required |
|---|---|---|
| G01 | BASELINE REVIEW REQUIRED | Reconciled resource ownership, route/binding registry, canonical schemas and named accountable owners. |
| G02 | HOLD / FAIL-UNVERIFIED | Admitted LINGOforge Linux/Docker worker, pinned runtime, isolation proof, three clean executions, exact source/run/job/artifact correlation and independent verification. |
| G03 | LOCKED | Exact release candidate, staging-to-production separation, route ownership, release controls, rollback rehearsal and live acceptance. |
| G04 | LOCKED | R2 enablement and bucket policy; D1/Supabase schema and migration reconciliation; backup/restore and access-control evidence. |
| G05 | LOCKED | Human authorization record bound to the exact candidate, environment, operation, timing and accepted risk. This conversation records broad authorization to proceed, but does not supply missing release evidence or a signed, exact-scope gate record. |

## 9. Immediate execution order

1. Preserve current production routes and databases; reconcile the root route, wildcard route and public staging-preview behavior.
2. Establish the canonical LINGOforge host and worker admission lifecycle. A Cloudflare Worker stub is not a Linux/Docker build host.
3. Resolve R2 enablement through the account owner's approved dashboard/billing path; maintain free-tier-first constraints.
4. Reconcile the current production Worker D1 binding against the intended database and source migrations. Do not mutate production data during this reconciliation.
5. Complete staging schema, migration, backup/restore and authorization tests.
6. Restore inspectable CI evidence through the canonical LINGOforge execution plane; do not substitute GitHub-hosted runners.
7. Admit, train and evaluate agents, liquidators and workers using the new skill registry and independent tests; keep TEST and LIVE handshakes separate.
8. Complete independent security, QA and release acceptance before any production promotion.

## 10. Scope and limitations

This record is a read-only observation and a source-level skill-system implementation plan. It is not a deployment, release, activation, training completion, certification or production acceptance. No DNS, Worker route, Worker version, D1 row/schema, R2 subscription, Supabase schema, Firebase resource, payment setting, secret, runner host or customer record was changed.


## 11. PR #865 exact-head CI dispatch observation

A fresh read-only check of PR #865 head `eaf66c94ec6e1934f9368b1bf6b1b2547cfa0a93` found three associated GitHub Actions workflow runs, all completed with `failure`:

| Workflow run | Workflow | Job ID | Job conclusion | Runner ID | Runner name | Steps | Artifacts |
|---|---|---:|---|---:|---|---:|---:|
| 49930402920 | LINGO Forge - Bootstrap Baseline (Non-G02) | 153892154965 | failure | 0 | empty | 0 | none |
| 49930402979 | LINGO Legacy CI Validation | 153892152109, 153892152440, 153892152628 | failure (all three jobs) | 0 for all jobs | empty | 0 for all jobs | none |
| 49930402847 | Crimson Smoke UI — static validation | 153892152720 | failure | 0 | empty | 0 | none |

The authoritative Actions job API returned `runner_id: 0`, empty `runner_name`, and empty `steps` for every job inspected. No artifacts were returned. Job-log retrieval was not available through the connected GitHub interface. Therefore these are **dispatch/assignment failures with no test execution evidence**; they do not establish that the Node, Python, registry, training-engine or UI tests passed or failed at the code level.

These hosted workflows are not accepted as LINGOforge execution evidence and cannot satisfy G02. Do not rerun or change runner labels to manufacture a green result. Preserve the run IDs and resolve runner dispatch only through the canonical, admitted LINGOforge execution plane. After admission, execute the exact PR head in an isolated environment, retain logs and artifact checksums, and obtain independent verification.

**Updated disposition:** PR #865 remains open and Draft. The skill engine's 17 test cases remain NOT RUN. The three GitHub Actions runs above are FAILED / NO ASSIGNMENT, not successful execution.


## 12. Post-audit commit CI dispatch recheck

After recording section 11, the audit-document commit advanced PR #865 to `f2aaf38ef1ffb030ed796e307ac2c3b8ba7fa64c`. The resulting three workflow runs were checked again:

| Workflow run | Workflow | Job IDs | Result |
|---|---|---|---|
| 49943778834 | LINGO Legacy CI Validation | 153938213450, 153938213918, 153938213952 | All three jobs completed as failure; each has runner ID 0, empty runner name and zero steps. |
| 49943778810 | LINGO Forge - Bootstrap Baseline (Non-G02) | 153938212409 | Failure; runner ID 0, empty runner name and zero steps. |
| 49943778833 | Crimson Smoke UI — static validation | 153938212839 | Failure; runner ID 0, empty runner name and zero steps. |

The CI run was initially observed as queued, but its subsequent job readback showed all jobs completed as failures without runner assignment or instantiated steps. This does not provide test execution evidence. No retry or runner-policy change was made. G02 remains HOLD / FAIL-UNVERIFIED.
