# G02 DELUXE — Technical Build Pack v1.0

**Date:** 2026-12-17  
**Status:** DESIGN BASELINE / REVIEW REQUIRED / NOT EXECUTED  
**Canonical governance repository:** thelingolegacy-blip/TheLingoLegacy  
**Application implementation repository:** existing private thelingolegacy-blip/TheLingoLegacy-Web, subject to source inventory and ownership confirmation  
**Execution authority:** LINGOforge  
**Gate posture:** G02 HOLD; G03/G04/G05 LOCKED; production BLOCKED

> This pack is an implementation specification. It does not claim that G02 DELUXE code, database migrations, workspace images, model gateways, cloud resources, or production services have been implemented or executed. It does not authorize paid provisioning, database writes, production changes, gate clearance, or release.

## 1. Executive objective

G02 DELUXE is THE LINGO LEGACY's developer growth and engineering ecosystem: academy, AI engineering coworker, secure workspace manager, project studio, verification center, developer portfolio, collaboration, marketplace, and enterprise controls.

The platform must turn learning into demonstrable engineering outcomes. A learner progresses through guided education and practical assessments; a developer builds in an isolated workspace; LINGOforge executes bounded jobs; tests and security checks produce inspectable evidence; the developer can publish a reviewed portfolio record. AI-generated output is assistance, not independent proof of competency.

**Product promise:** Learn. Build. Execute. Verify. Advance.  
**Tagline:** Your Skills. Your Workspace. Your Future.  
**Brand:** THE LINGO LEGACY — One Legacy. Many Worlds.

## 2. Governing constraints

1. Preserve existing repositories, source, configuration, secrets, migrations, evidence, and last-known-good state.
2. LINGOforge is the only canonical build, engineering, automation, testing, orchestration, and release execution platform.
3. GitHub is source control and review. GitHub-hosted runners are not trusted LINGOforge execution evidence or the execution foundation.
4. AppDeploy is excluded.
5. No new production Worker, route, DNS, D1, R2, database, secret, Firebase setting, payment configuration, or compute host is created or modified by this pack.
6. No database migration is applied until database identity, schema custody, backups, RLS, staging environment, and approval are verified.
7. No paid service, plan upgrade, model inference budget, dedicated host, or recurring spend is authorized by this pack.
8. All protected routes are default-deny. Identity is verified server-side; tenant, role, and scope are resolved from authoritative policy.
9. AI agents receive task-scoped tools and short-lived credentials. Consequential actions require explicit human approval.
10. No client-supplied user ID, tenant ID, role, entitlement, price, budget, or approval state is trusted.
11. No unverified test, build, security scan, workspace, or deployment is represented as passing.
12. G02 remains HOLD until every predicate in the existing docs/G02-ACCEPTANCE-CONTRACT.md is independently satisfied. G02 passage does not clear G03/G04/G05 or authorize production.
13. Release sequence remains PRESERVE → BUILD → VERIFY → ACCEPT → AUTHORIZE → RELEASE.

## 3. Existing architecture decisions that this pack inherits

### 3.1 Application and repository boundaries

- Core repository: thelingolegacy-blip/TheLingoLegacy — portfolio source of truth, shared governance, architecture decisions, product contracts, security policy, and release evidence.
- Web application: existing private thelingolegacy-blip/TheLingoLegacy-Web — canonical Next.js / React / TypeScript application using Cloudflare Workers / OpenNext. Inventory before adding routes or modules.
- Enterprise repository: existing thelingolegacy-blip/Lingo-enterprise — enterprise governance/integration surface; inventory before reuse or modification.
- Do not create a new G02 repository or duplicate an existing application shell unless an architecture decision explicitly authorizes it.

### 3.2 Identity, data, and edge

- Firebase Authentication is the sole user identity provider. Do not introduce Supabase Auth as a competing identity system.
- LINGO ID is the portfolio identity, SSO, and authorization integration boundary; it must not create a second credential store.
- Supabase PostgreSQL is the accepted architectural direction for authoritative relational application data under ADR-003. It is NOT ACCEPTED FOR APPLICATION WRITES until credentials, project identity, schema, migrations, extensions, RLS, roles, backup/restore, region, cost, and Firebase third-party-auth integration are verified.
- Cloudflare Workers provide edge routing and narrowly scoped orchestration. They are not a second identity registry or competing primary database.
- Cloudflare D1 is not selected as a second primary G02 data store. Reuse an existing D1 resource only when ownership, schema, bindings, data classification, migration custody, and approval are proven for the specific G02 domain.
- Cloudflare R2 is not currently an approved G02 artifact store. The existing inventory records an enablement/access blocker; do not create or enable buckets or infer bucket IDs. Use an approved, access-controlled existing artifact store only after verification; otherwise keep artifacts in the LINGOforge governed artifact boundary and mark external storage BLOCKED.
- LINGO-owned ledger remains authoritative for financial records. Stripe is test-first and is not part of the first Developer Launchpad slice.

### 3.3 Execution and governance

- LINGOforge controls workspace provisioning, worker admission, container lifecycle, builds, tests, scans, artifacts, logs, evidence, and release preparation.
- Existing G02 acceptance contract and .forge/manifest.yaml remain authoritative. Do not rewrite, weaken, or replace them.
- Existing docs/LINGO-FORGE/WORKER-SECURITY-CONTRACT-v1.md is inherited security policy, not proof of an implemented runtime.
- Existing staging candidates (including the ASK LINGO staging Worker) are not G02 backends and are not approved for reuse merely because they exist.

## 4. Product modules

| Module | P0/P1 responsibility | Data owner |
|---|---|---|
| Developer Command Center | Profile, tasks, workspace state, progress, usage | Developer / project domains |
| Academy | Courses, lessons, assessments, enrollment | Academy domain |
| AI Coworker | Conversations, bounded tasks, approvals, evaluations | Agent domain |
| Workspace Manager | Template catalog, lifecycle, quotas, runtime status | Workspace domain |
| Project Studio | Projects, members, tasks, repository links | Project domain |
| Verification Center | Tests, findings, artifacts, evidence references | Verification domain |
| Skill Passport | Competency claims and reviewed evidence | Competency domain |
| Community | Groups, collaboration, moderation | Community domain; defer |
| Marketplace | Listings, approval, settlement integration | Commerce domain; defer |
| Enterprise Console | Organization policies, roles, quotas, reporting | Organization domain; reuse Enterprise capabilities |

### MVP exclusions

Do not implement public marketplace payments, real-money services, unrestricted AI agents, always-on personal virtual machines, public code hosting, child-directed social features, or enterprise billing in the first vertical slice.

## 5. Architecture pattern

Start with a modular monolith and a small number of edge/API entrypoints. Service names are logical boundaries, not a requirement to deploy twelve separate servers.

- Web: Next.js App Router, React, TypeScript, OpenNext on the existing approved Cloudflare application path.
- Mobile: Flutter/Dart companion only after web/API contracts stabilize; do not block the web vertical slice on native release.
- API: versioned REST contracts under /api/v1; long-running work returns job IDs and status resources.
- Identity: Firebase Authentication token verification plus LINGO ID policy/identity mapping; server-derived tenant and scopes.
- Relational data: Supabase PostgreSQL only after ADR-003 acceptance prerequisites.
- Execution: LINGOforge control plane and admitted isolated workers.
- Artifact storage: approved governed object store after inventory and approval; R2 is not presumed available.
- Observability: LINGOtrace integration; redact secrets and minimize personal data.
- Billing: entitlement and usage accounting first; payment collection later and separately approved.

### Logical components

1. identity adapter
2. developer profile module
3. academy module
4. project module
5. workspace control API
6. agent orchestration gateway
7. execution dispatch adapter
8. verification/evidence index
9. entitlement and usage ledger
10. audit and notification adapters

All privileged operations must cross the same authorization and audit policy boundary.

## 6. Data ownership and transaction rules

Each domain has exactly one authoritative write owner. Cross-domain references use stable IDs and documented APIs/events, not duplicated mutable state.

- Identity credentials and sessions: Firebase Authentication.
- LINGO identity, roles, approvals, policy: existing LINGO ID / SAAAE authorities.
- Developer profile, organizations, projects, academy, workspace metadata, tasks, entitlements and usage: approved PostgreSQL schema after ADR-003 prerequisites.
- Execution runtime state: LINGOforge; application database stores references and reconciled status, not a shadow worker scheduler.
- Artifacts: LINGOforge artifact provenance plus approved artifact storage; database stores metadata/checksum/ACL references.
- Financial balances and transactions: LINGO-owned ledger; never browser state or Stripe as ledger.
- Audit: append-only/tamper-evident evidence path with explicit retention and independent integrity verification.

Do not dual-write PostgreSQL and D1 for the same domain. If an event/outbox pattern is needed, one database transaction owns the state change and outbox record; downstream consumers are idempotent.

## 7. Security architecture

- Verify Firebase ID token signature, issuer, audience, expiry, not-before, subject, revocation policy, and expected custom claims.
- Follow ADR-003's Supabase third-party Firebase auth requirements; ordinary Firebase ID tokens do not automatically provide the required Postgres authenticated role claim. No client may set its own role.
- Resolve tenant membership and roles server-side; RLS is mandatory for tenant-scoped PostgreSQL data.
- Apply tenant filters in SQL queries and RLS, not only in UI or post-fetch filtering.
- Use default-deny RBAC + ABAC, explicit scopes, policy versioning, and short-lived service identities.
- Separate developer, organization admin, operator, reviewer, approver, and release-executor roles.
- Human approvals bind actor, action, resource, environment, source SHA, artifact digest, policy version, expiry, and one-time nonce.
- Secrets never enter browser bundles, source control, build artifacts, agent context, or unredacted logs.
- Workspace containers have no Docker socket, no host mounts beyond explicit scoped mounts, no privileged mode, no ambient cloud credentials, and no default outbound network.
- Validate archive extraction, path traversal, symlinks, image provenance, dependency lockfiles, and artifact checksums.
- Add abuse controls: rate limits, resource quotas, concurrency limits, tenant budgets, and automatic quarantine.
- Security/control-plane failure is fail-closed. Liveness is not readiness; readiness is not G02 evidence.

## 8. Cost policy

The current portfolio BOM sets a $0 incremental development-spend target and classifies unknown provider entitlements as UNKNOWN-BLOCKED. This pack does not replace that policy with a paid monthly budget.

Cost hierarchy:
1. Existing approved resources with verified available capacity.
2. Free/open-source tooling on already-approved hardware.
3. Ephemeral compute only for bounded jobs.
4. Paid usage only after written cost estimate, owner, budget cap, billing account, alert thresholds, and separate approval.

Every paid resource must record vendor, exact plan/SKU, region, unit price, allowance, overage, measured usage, retention, owner, and exit plan. No unlimited entitlements.

Cost attribution:
- workspace CPU-seconds and memory-seconds
- workspace storage GB-days
- artifact storage GB-days and egress
- build/test job duration
- AI input/output tokens and model price version
- external API calls
- support/operational overhead allocation

At 50/75/90/100% of an approved budget, emit alerts. At 100%, block new discretionary paid work; keep security, audit, backup, and recovery functions operating. No overage without explicit opt-in.

## 9. Delivery stages

### Stage 0 — Preserve and reconcile (P0)
Inventory the Web and Enterprise repositories, existing G02/Client Spine contracts, database/identity decisions, resource registry, secrets boundary, and cost BOM. Record exact SHAs. No mutations.

### Stage 1 — Contract foundation (P0)
Approve data ownership, role matrix, API contract, workspace policy, cost model, evidence schema, and migration review plan. No database apply.

### Stage 2 — Developer Launchpad (P0)
Implement a non-production dashboard using synthetic fixtures first; connect to approved staging identity only after configuration and authorization checks. No production data.

### Stage 3 — Workspace request/control plane (P0)
Implement request validation, quota checks, approval state, job references, and lifecycle UI. Do not dispatch real containers until LINGOforge worker admission and runtime are independently accepted.

### Stage 4 — One isolated workspace (P1)
Provision one bounded staging workspace on an admitted LINGOforge worker, with pinned image, non-root user, no Docker socket, network deny-by-default, CPU/memory/disk/time limits, and verified teardown.

### Stage 5 — Build/test/evidence slice (P1)
Run one sample application build and deterministic tests; collect run identity, source SHA, worker identity, logs, artifact manifest, SHA-256, test output, and independent review.

### Stage 6 — Academy and skill evidence (P1)
Implement course catalog, one learning path, assessment, practical project, reviewer rubric, and evidence-backed skill record.

### Stage 7 — AI coworker (P2)
Enable only after gateway budget, model license, data retention, prompt-injection defenses, tool permissions, eval suite, and human approval flows are accepted.

### Stage 8 — Commerce/community/enterprise expansion (P2/P3)
Add only after product usage, cost per active developer, support burden, safety, and margin are measured. Stripe remains test-first.

## 10. Definition of done for this pack

- All referenced architecture decisions and existing controls reconciled.
- No competing identity or database authority introduced.
- No production resource or secret mutated.
- API, data model, workspace, agent, and cost contracts are reviewable.
- Each requirement has an owner role, dependency, test, evidence, and acceptance condition.
- Implementation PRs remain isolated and reviewable.
- G02/G03/G04/G05 status and production hold remain unchanged until independently accepted.

## 11. Document index

- Architecture (ARCHITECTURE.md)
- Data model and proposed migration (DATA-MODEL.md)
- API contract (OPENAPI.yaml)
- Workspace and execution security (WORKSPACE-SECURITY.md)
- AI coworker governance (AI-GOVERNANCE.md)
- Cost controls (COST-CONTROLS.md)
- Acceptance and backlog (ACCEPTANCE-PLAN.md)

**Disposition:** TECHNICAL DESIGN PACKAGE — REVIEW REQUIRED. No runtime execution, database write, cloud provisioning, paid consumption, gate clearance, or production authorization is claimed.
