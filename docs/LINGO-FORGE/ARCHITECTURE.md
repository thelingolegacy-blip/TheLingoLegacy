# LINGO Forge — Reference Architecture

## 1. Architectural intent

Forge coordinates multiple product teams and technical stacks without collapsing their trust boundaries. It must be modular, API-first, observable, auditable, and fail-closed. The Forge control plane is not itself the production runtime for LINGO products.

## 2. Logical planes

### Experience plane
- Forge Home: portfolio status, active initiatives, blockers, recent evidence and authorized actions.
- Department workspaces: backlog, owner, charter, service metrics, risks, decisions and deliverables.
- Product workspaces: per-app requirements, design, builds, test matrix, release status and documentation.
- Evidence explorer: immutable references to commit, workflow run, job, logs, artifact, checksum, reviewer and decision.

### Control plane
- Work intake and routing.
- Department ownership and RACI.
- Policy evaluation and approval records.
- Workflow orchestration and event routing.
- Environment registry and deployment manifests.
- Audit event ledger.
- Integration adapters with least-privilege credentials.

### Execution plane
- GitHub-hosted CI runners for safe baseline checks.
- Explicitly admitted self-hosted runner pools for workloads that require them.
- Isolated build workers for web, Flutter, games, AI evaluation and backend.
- Artifact packaging and signing.
- Test environments separated from production.
- Deployment executors that require a separate authorization gate.

### Data plane
- Git as source-of-truth for code and versioned configuration.
- Metadata store for projects, jobs, artifacts, approvals and run records.
- Object storage for build artifacts and test evidence.
- Product databases remain product-owned and environment-specific.
- Audit records are append-only or tamper-evident.

## 3. System of record

| Data | Authority |
|---|---|
| Source code and reviewed configuration | GitHub repository + commit SHA |
| Build execution | GitHub Actions run/job/step records |
| Build output | immutable artifact reference + SHA-256 |
| Product requirements | approved PRD/spec with version |
| Design source | approved Figma/design artifact reference |
| API contract | versioned OpenAPI/schema |
| Data migrations | reviewed migration file + rehearsal evidence |
| Identity/authorization | server-side LINGO ID/SAAAE policy |
| Financial balance | LINGO-owned double-entry ledger |
| Release decision | signed/attributable approval record |
| Runtime health | environment-specific probes and observability |

No dashboard cache, chat message, agent summary, or manually typed status may override the underlying system of record.

## 4. Repository topology

- Core repository: shared platform contracts, portfolio-wide policy, canonical documentation and shared services.
- Web repository: web app experience, UI, preview environment, web-specific workflows.
- Enterprise repository: enterprise control plane, governance services, integrations and admin experience.
- Product repositories: product-specific source when split is justified by ownership, release cadence or security boundary.
- Forge-specific modules should be isolated from production runtime code until architecture and security reviews approve integration.

Cross-repository changes must identify source and target commit SHAs and use linked PRs. Do not copy a repository wholesale into another repository without license, history, secret, ownership, and dependency review.

## 5. Canonical technology boundaries

- Web/product runtime: Next.js, React, TypeScript, OpenNext on Cloudflare Workers where approved.
- Edge: Cloudflare Workers/Pages; production Worker identity and routes remain protected.
- Mobile: Flutter; Firebase Auth/Core/Firestore/AI Logic only where dependencies, rules, environments and data flows are verified.
- Backend: typed API contracts, server-side authorization, isolated data services.
- Financial workflows: server-authoritative ledger; Stripe test mode until staging acceptance and separate live approval.
- AI: model adapters behind service boundaries; policy-aware tool gateway; eval harness and audit logs.
- CI: GitHub Actions; no assumption that a queued workflow executed.
- Hosting: no new Vercel production dependency; paid infrastructure requires cost and security review plus explicit apply authorization.

## 6. Environment model

| Environment | Purpose | Data | Allowed actions |
|---|---|---|---|
| Local | developer iteration | synthetic fixtures | local tests; no production secrets |
| CI | deterministic verification | synthetic/test data | build, lint, unit, contract, static security checks |
| Preview | review UI and integration | synthetic or approved masked data | isolated preview, scoped test credentials |
| Staging | production-like acceptance | non-production data | end-to-end tests, migration rehearsal, payment sandbox |
| Production | live customer workloads | production data | only approved release operations |

Environment promotion is one-way through a reviewed artifact; do not rebuild a different artifact for production and claim it is the same tested candidate. Production secrets are never copied into CI or preview.

## 7. Integration contracts

Each integration adapter must declare:
- owner department and service owner;
- provider, account/project, environment and resource identifier;
- authentication method and minimal scopes;
- inbound/outbound data classification;
- timeout, retry, idempotency and rate-limit policy;
- audit event and failure behavior;
- test fixture and contract test;
- decommission and credential revocation procedure.

### GitHub
Read/write only within approved repositories and scoped branches. PR-based changes; protected branch policy remains authoritative.

### Cloudflare
Inventory and inspect first. Production routes, DNS, Workers and secrets are protected. Staging-only deployment requires an isolated target and approval record.

### Firebase
Separate project/app identifiers for dev, preview, staging and production. Verify Auth providers, App Check, Firestore rules, indexes, retention and AI Logic quotas before enabling a feature.

### Supabase
Use only when a verified service depends on it. Confirm project identity, database auth, network access, schema, RLS, backups and migration path before integration. No assumption of production dependency from a project existing.

### External AI/model providers
Use a server-side gateway where practical. Record model/version, prompt version, safety policy, data sent, cost envelope and evaluation result. Client-side AI SDKs must not expose privileged secrets.

## 8. Reliability and observability

Required telemetry for each service:
- structured logs with correlation/request IDs;
- metrics for latency, errors, throughput and saturation;
- traces across service boundaries where supported;
- dependency health and queue depth;
- security audit events;
- redaction of tokens, credentials and sensitive user data.

Define SLOs only after baseline measurements. Alerts need an owner, severity, runbook and actionable threshold.

## 9. Non-functional requirements

- Security: least privilege, default deny, MFA for privileged access, secrets management, dependency provenance.
- Privacy: data minimization, retention limits, purpose limitation, export/deletion processes where applicable.
- Accessibility: WCAG 2.2 AA target for user-facing web/mobile surfaces, validated by automated and manual checks.
- Performance: documented budgets per product and device class.
- Resilience: tested backups, recovery objectives, retry/idempotency and rollback.
- Maintainability: typed contracts, tests, ownership, docs and reproducible builds.
- Cost: per-environment budget, cost alerts, teardown plans for temporary resources.

## 10. Architectural decisions required before implementation

ADRs are required for: Forge control-plane persistence; artifact/object storage; identity federation; event bus; multi-tenant authorization model; agent runtime; environment provisioning; deployment executor; audit retention; and integration credential brokerage. Select providers only after capability, cost, security, and portability review.
