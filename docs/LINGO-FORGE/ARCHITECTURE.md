# LINGO Forge — Reference Architecture

## 1. Architectural intent

Forge coordinates multiple product teams and technical stacks without collapsing their trust boundaries. It must be modular, API-first, observable, auditable, and fail-closed. The Forge control plane is not itself the production runtime for LINGO products.

**Execution authority correction:** LINGOforge is the canonical build, engineering, automation, testing, orchestration, and release platform. GitHub is source control and may provide event/PR metadata, but GitHub-hosted runners are not the trusted execution foundation for G02/G03. AppDeploy is excluded. Local shells, direct local Wrangler commands, and workflow definitions do not establish trusted execution provenance.

## 2. Logical planes

### Experience plane
- Forge Home: portfolio status, active initiatives, blockers, recent evidence and authorized actions.
- Department workspaces: backlog, owner, charter, service metrics, risks, decisions and deliverables.
- Product workspaces: per-app requirements, design, builds, test matrix, release status and documentation.
- Evidence explorer: immutable references to source commit, LINGOforge execution, worker identity, runtime image, logs, artifact, checksum, reviewer and decision.

### Control plane
- Work intake and routing.
- Department ownership and RACI.
- Policy evaluation and approval records.
- Workflow orchestration and event routing.
- Environment registry and deployment manifests.
- Audit event ledger.
- Integration adapters with least-privilege credentials.
- Worker admission, lifecycle, isolation and revocation.
- Release-request validation and human-authorization enforcement.

### Execution plane
- LINGOforge-admitted isolated workers for web, Flutter, games, AI evaluation, backend, security and infrastructure tasks.
- Pinned runtime images, toolchains, dependency locks and worker identities.
- Isolated build/test sandboxes with scoped, short-lived credentials.
- Artifact packaging, immutable storage, checksum verification and protected signing where configured.
- Non-production test environments separated from production.
- LINGOforge-controlled deployment and recovery executors requiring separate authorization.
- GitHub-hosted workflows and local runs may be used only as explicitly labeled untrusted diagnostics where policy permits; they cannot satisfy trusted G02/G03 evidence.

### Data plane
- GitHub repository and commit SHA for source-of-truth code and reviewed versioned configuration.
- LINGOforge metadata store for projects, worker admissions, jobs, execution records, artifacts, approvals and release records.
- Governed object storage for immutable build artifacts and test evidence.
- Product databases remain product-owned and environment-specific.
- Audit records are append-only or tamper-evident with independent integrity verification.

## 3. System of record

| Data | Authority |
|---|---|
| Source code and reviewed configuration | GitHub repository + commit SHA |
| Trusted build/test execution | LINGOforge worker admission and execution records |
| Untrusted diagnostic execution | explicitly labeled local/GitHub workflow record; never G02/G03 acceptance |
| Build output | immutable LINGOforge artifact reference + SHA-256 + provenance |
| Digital signature | protected signing identity, signature, trust policy and verifier; checksum alone is not a signature |
| Product requirements | approved PRD/spec with version |
| Design source | approved Figma/design artifact reference |
| API contract | versioned OpenAPI/schema |
| Data migrations | reviewed migration file + non-production rehearsal and backup/restore evidence |
| Identity/authorization | server-side LINGO ID/SAAAE policy |
| Financial balance | LINGO-owned double-entry ledger |
| Release decision | attributable, scoped, expiring human approval record |
| Runtime health | exact environment/resource/version probes and observability |

No dashboard cache, chat message, agent summary, manually typed status, or workflow badge may override the underlying system of record.

## 4. Repository topology

- Core repository: shared platform contracts, portfolio-wide policy, canonical documentation and shared services.
- Web repository: web app experience, UI, preview environment, web-specific workflows.
- Enterprise repository: enterprise control plane, governance services, integrations and admin experience.
- Product repositories: product-specific source when split is justified by ownership, release cadence or security boundary.
- Forge-specific modules should be isolated from production runtime code until architecture and security reviews approve integration.

Cross-repository changes must identify source and target commit SHAs and use linked PRs. Do not copy a repository wholesale into another repository without license, history, secret, ownership, and dependency review. A separate Client Spine repository or package requires an explicit repository-registry decision and source-custody review.

## 5. Canonical technology boundaries

- Web/product runtime: Next.js, React, TypeScript, OpenNext on Cloudflare Workers where approved.
- Edge: Cloudflare Workers/Pages; production Worker identity and routes remain protected.
- Mobile: Flutter; Firebase Auth/Core/Firestore/AI Logic only where dependencies, rules, environments and data flows are verified.
- Backend: typed API contracts, server-side authorization, isolated data services.
- Financial workflows: server-authoritative ledger; Stripe test mode until staging acceptance and separate live approval.
- AI: model adapters behind service boundaries; policy-aware tool gateway; eval harness and audit logs.
- Source control: GitHub; pull requests and branch policy remain authoritative for source changes.
- Execution: LINGOforge isolated worker pools, not GitHub-hosted runners or AppDeploy.
- Hosting: no new Vercel production dependency; paid infrastructure requires cost and security review plus explicit apply authorization.

## 6. Environment model

| Environment | Purpose | Data | Allowed actions |
|---|---|---|---|
| Local | developer iteration | synthetic fixtures | untrusted diagnostics and local tests; no production secrets |
| LINGOforge verification | deterministic trusted verification | synthetic/test data | admitted build, lint, unit, contract, static security and integration checks |
| Preview | review UI and integration | synthetic or approved masked data | isolated preview, scoped test credentials |
| Staging | production-like acceptance | non-production data | end-to-end tests, migration rehearsal, payment sandbox |
| Production | live customer workloads | production data | only separately authorized release operations |

Environment promotion is one-way through a reviewed immutable artifact; do not rebuild a different artifact for production and claim it is the same tested candidate. Production secrets are never copied into local, preview, or general verification environments. A local or hosted workflow pass is not LINGOforge execution acceptance.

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
Read/write only within approved repositories and scoped branches. PR-based changes; protected branch policy remains authoritative. GitHub is not the trusted worker, artifact, release, or recovery authority.

### LINGOforge
Admit workers through canonical policy; pin worker image and toolchain; scope credentials; record worker ID, execution ID, command, timestamps, exit code, logs, artifact references and provenance. Revoke workers and credentials on policy failure or incident. Only LINGOforge-controlled executors may perform authorized promotion or recovery.

### Cloudflare
Inventory and inspect first. Production routes, DNS, Workers, D1, R2 and secrets are protected. A staging-only deployment requires exact account/resource identity, an isolated target and a scoped authorization record. An uploaded version or workers.dev URL does not prove which version serves traffic.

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
- redaction of tokens, credentials and sensitive user data;
- immutable incident snapshots and release/rollback linkage.

Define SLOs only after baseline measurements. Alerts need an owner, severity, runbook and actionable threshold.

## 9. Non-functional requirements

- Security: least privilege, default deny, MFA for privileged access, secrets management, dependency provenance.
- Privacy: data minimization, retention limits, purpose limitation, export/deletion processes where applicable.
- Accessibility: WCAG 2.2 AA target for user-facing web/mobile surfaces, validated by automated and manual checks.
- Performance: documented budgets per product and device class.
- Resilience: tested backups, recovery objectives, retry/idempotency and separate Worker/D1 recovery procedures.
- Maintainability: typed contracts, tests, ownership, docs and reproducible builds.
- Cost: per-environment budget, cost alerts, teardown plans for temporary resources.
- Evidence: no status is promoted without exact candidate identity and independently retrievable proof.

## 10. Architectural decisions required before implementation

ADRs are required for: Forge control-plane persistence; artifact/object storage; identity federation; event bus; multi-tenant authorization model; agent runtime; worker admission and lifecycle; environment provisioning; deployment executor; protected signing identity; audit retention; and integration credential brokerage. Select providers only after capability, cost, security, and portability review.

## 11. Client Spine v2.1 implementation reference

The controlled pipeline, release, recovery, 15-department ownership, evidence-field contract, failure-injection matrix and definition of done are specified in [CLIENT-SPINE-v2.1-CONTROLLED-PIPELINE-RELEASE-RECOVERY.md](./CLIENT-SPINE-v2.1-CONTROLLED-PIPELINE-RELEASE-RECOVERY.md). The machine-readable acceptance matrix is [CLIENT-SPINE-v2.1-ACCEPTANCE-MATRIX.json](./CLIENT-SPINE-v2.1-ACCEPTANCE-MATRIX.json).

The specification does not alter canonical gate states. Current production hold and G02–G05 dispositions remain governed by `.forge/manifest.yaml`.
