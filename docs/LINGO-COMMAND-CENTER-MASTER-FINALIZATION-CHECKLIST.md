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
