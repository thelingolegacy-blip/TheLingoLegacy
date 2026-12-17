# G02 DELUXE — Architecture Specification

**Version:** 1.0.0  
**Status:** Proposed / review required  
**Applies to:** Web, mobile, APIs, data, workspace control, AI, verification and enterprise modules

## 1. System context

G02 DELUXE is a product application within THE LINGO LEGACY. It reuses shared portfolio identity, security, execution, data, observability, and release capabilities. It is not a replacement for LINGOforge, LINGO ID, SAAAE, LINGOtrace, or the existing web application.

### System context diagram

```mermaid
flowchart TB
  DEV["Developer / Learner / Instructor"]
  WEB["Existing Web App: Next.js + React + TypeScript"]
  MOB["Flutter Companion (later phase)"]
  ID["Firebase Authentication"]
  LID["LINGO ID + SAAAE Policy"]
  API["G02 Application API"]
  PG["Supabase PostgreSQL (after acceptance)"]
  FORGE["LINGOforge Control Plane"]
  WORKER["Admitted Isolated Worker"]
  TRACE["LINGOtrace"]
  ART["Governed Artifact Store"]
  DEV --> WEB
  DEV --> MOB
  WEB --> ID
  MOB --> ID
  WEB --> API
  MOB --> API
  API --> LID
  API --> PG
  API --> FORGE
  FORGE --> WORKER
  WORKER --> ART
  API --> TRACE
  FORGE --> TRACE
```

The diagram is conceptual. It does not establish that any component is currently connected, provisioned, accepted, or authorized for G02.

## 2. Deployment topology

### Web application
- Implement the G02 experience within the existing private TheLingoLegacy-Web repository after inspecting its current app router, shared components, auth boundary, API clients, and deployment workflow.
- Use Next.js App Router, React, TypeScript, and the already approved OpenNext/Cloudflare application path.
- Keep G02 routes and modules behind a feature flag and staging-only access until acceptance.
- Do not modify the canonical production Worker, DNS, routes, or public surfaces as part of this specification.
- Avoid creating a second app shell or separate hosting product.

### API and edge
- Use the existing approved Cloudflare Workers architecture for narrowly scoped API entrypoints after source/resource inventory.
- API handlers are adapters: authenticate, authorize, validate, call domain logic, persist through approved data access, and emit audit/trace records.
- Do not use the production public-site Worker as an assumed G02 backend.
- No Cloudflare resource IDs, bindings, routes, secrets, or account settings are inferred by this document.

### Data
- Supabase PostgreSQL is the target authoritative relational store under ADR-003, but application writes remain blocked until the ADR acceptance checklist is satisfied.
- Firebase Authentication remains the sole user credential/session provider.
- RLS and server-side authorization are both mandatory.
- D1 is not a second primary data store. Existing D1 resources require domain-specific ownership and migration-custody approval before reuse.
- R2 remains unavailable/unapproved for this G02 purpose until account-side enablement, ownership, access, cost, retention, and security are verified.

### Execution
- LINGOforge owns admission, worker lifecycle, workspace execution, build/test jobs, artifact creation, and trusted execution evidence.
- G02 application APIs submit bounded job requests and read status/evidence references; they do not run shell commands or start Docker directly.
- Workers run pinned images with explicit capabilities, quotas, leases, and cleanup.
- No GitHub-hosted runner or AppDeploy execution path is permitted.

## 3. Runtime components and ownership

| Component | Responsibility | Must not do |
|---|---|---|
| Web UI | Render pages, collect user intent, display server state | Decide roles, entitlements, budgets, or approval |
| Auth adapter | Verify Firebase token and resolve LINGO identity | Treat client claims as sufficient authorization |
| Policy adapter | Resolve tenant, role, scope, status, approval | Fail open when policy is unavailable |
| Domain API | Validate and orchestrate business operations | Directly control host/container runtime |
| PostgreSQL | Authoritative application records after acceptance | Store raw secrets or duplicate runtime truth |
| LINGOforge | Admit and execute isolated workloads | Bypass G02 or accept untrusted dispatch |
| Worker supervisor | Enforce container limits, lease and teardown | Expose Docker socket to workload |
| Artifact adapter | Store and retrieve authorized artifacts | Trust caller paths or public object URLs |
| LINGOtrace | Correlated logs, traces, metrics and audit references | Record tokens, secrets, or unnecessary PII |

## 4. Request flow

1. Client obtains a Firebase Authentication ID token.
2. API verifies token signature, issuer, audience, expiry, not-before, subject and revocation expectations.
3. API maps the authenticated principal to LINGO ID.
4. SAAAE resolves tenant membership, status, role, scopes, policy version and action constraints.
5. API validates route schema, body size, idempotency key and resource ownership.
6. Entitlement service checks feature access and current quota.
7. Budget service reserves a bounded amount before paid or resource-consuming work.
8. Approval policy determines whether human authorization is required.
9. Domain transaction persists the request and outbox/audit reference atomically.
10. LINGOforge receives a signed, scoped, expiring job request.
11. LINGOforge validates worker admission, policy, capacity and source identity before execution.
12. Worker produces logs, test results, artifact manifest and execution receipt.
13. Verification service correlates all evidence against exact source SHA, environment and run identity.
14. API reconciles final status and measured usage; UI renders the authoritative state.

## 5. Trust boundaries

- Browser/mobile client → API: untrusted network and input.
- API → identity/policy: authenticated service-to-service boundary.
- API → database: least-privilege connection, tenant-scoped queries and RLS.
- API → LINGOforge: authenticated dispatch with signed, expiring job envelope.
- LINGOforge supervisor → workspace container: hostile workload boundary.
- Workspace → internet: deny by default; explicit egress policy.
- Workspace → artifact store: scoped, short-lived upload capability.
- Agent → tools: allowlisted capabilities, approval gates, output validation.
- Artifact → reviewer: untrusted content until type, path, checksum, provenance and scan checks pass.

## 6. Environment separation

| Environment | Data | Credentials | Execution | External effects |
|---|---|---|---|---|
| Local | Synthetic fixtures | Local test-only | Developer machine; diagnostic only | None |
| CI diagnostic | Synthetic fixtures | No production secrets | Not G02 authority | No production effects |
| Forge TEST | Synthetic/non-sensitive staging data | TEST-scoped short-lived | Admitted LINGOforge TEST worker | Network allowlist; no payments |
| Staging | Approved staging data | Staging-only | Admitted Forge worker | No production mutation |
| Production | Production data | Production secrets | Separately authorized Forge release path | Only explicit release scope |

Environment names must be bound to actual provider resources and identities. A string variable saying production=false is not an isolation boundary.

## 7. Availability and failure behavior

- Identity or policy unavailable: deny protected action.
- Database unavailable: return dependency unavailable; do not claim persistence.
- LINGOforge unavailable: retain a queued/blocked request only if durable persistence is accepted; do not execute elsewhere.
- Worker lease expires: revoke job capability, quarantine if state is uncertain, and require reconciliation.
- Artifact store unavailable: retain result as incomplete/unverified; never claim artifact delivery.
- Audit write fails: block consequential operation or use an approved durable outbox; do not silently drop audit.
- Budget service unavailable: block paid/resource-consuming operation.
- Model provider unavailable: fall back only to an approved model with equivalent data policy and cost cap; otherwise stop.

## 8. Scalability strategy

1. Start with a modular monolith and explicit domain modules.
2. Use one shared database project/schema boundary after acceptance; do not create one database per module.
3. Keep web/API stateless where possible.
4. Use LINGOforge queues and leases for long-running jobs.
5. Apply per-tenant concurrency limits and fair scheduling.
6. Suspend idle workspaces and use ephemeral job containers.
7. Partition/archive high-volume event data only after measured need and tested retention.
8. Split services only when independent scaling, security isolation, or operational ownership justifies the extra cost.

## 9. Architecture decisions required before implementation

- Confirm the canonical Web repo branch and app-router location.
- Confirm LINGO ID token/claims contract and SAAAE policy adapter.
- Complete ADR-003 Supabase access, schema, RLS, backup, region, and cost acceptance.
- Confirm whether the approved Supabase connection uses Supavisor transaction pooling and the exact supported migration/admin connection path.
- Confirm the authoritative LINGOforge control-plane dispatch contract, worker admission, job receipt, revocation, and artifact interface. Do not invent endpoints or CLI commands.
- Approve the staging worker image, host isolation, network egress policy, and capacity.
- Identify an approved artifact store and retention/restore owner.
- Confirm LINGOtrace integration and audit retention.
- Approve the exact monthly incremental cost ceiling before paid usage.

## 10. Architecture acceptance

A reviewer must confirm:
- No duplicate identity or primary data authority.
- No production resource mutation.
- All trust boundaries and failure modes documented.
- All external interfaces are backed by an existing contract or explicitly marked TBD.
- Each data domain has one owner.
- All service identities are scoped.
- The runtime can fail closed without bypassing LINGOforge.
- Cost and capacity assumptions are measured or marked UNKNOWN.
