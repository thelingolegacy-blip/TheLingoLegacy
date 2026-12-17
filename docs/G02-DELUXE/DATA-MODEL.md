# G02 DELUXE — Data Model and Migration Plan

**Version:** 1.0.0  
**Status:** Proposed schema; NOT applied; NOT approved for application writes  
**Target:** Existing Supabase PostgreSQL project under ADR-003, after credential and schema acceptance

## 1. Database ownership

Supabase PostgreSQL is the accepted relational architecture direction, not yet accepted for application writes. Before any migration:
- verify the exact Supabase project ref, region, plan, owner and billing posture;
- restore authorized read-only schema inspection;
- inventory all schemas, extensions, roles, grants, RLS policies, triggers, functions and existing migrations;
- verify backup retention and complete restore rehearsal;
- confirm Firebase third-party-auth registration and custom claim mapping;
- reconcile current repository migration history against live schema;
- record baseline schema dump checksum and exact source commit;
- obtain separate staging migration approval.

Do not create a new Supabase project, reset the existing database, enable Supabase Auth, or apply this proposed migration to production.

## 2. Domain model

```mermaid
erDiagram
  DEVELOPERS ||--o{ ORGANIZATION_MEMBERS : joins
  ORGANIZATIONS ||--o{ ORGANIZATION_MEMBERS : contains
  DEVELOPERS ||--o{ PROJECT_MEMBERS : contributes
  PROJECTS ||--o{ PROJECT_MEMBERS : has
  ORGANIZATIONS ||--o{ PROJECTS : owns
  DEVELOPERS ||--o{ ENROLLMENTS : studies
  COURSES ||--o{ LESSONS : contains
  COURSES ||--o{ ENROLLMENTS : offers
  DEVELOPERS ||--o{ WORKSPACES : requests
  PROJECTS ||--o{ WORKSPACES : scopes
  WORKSPACES ||--o{ WORKSPACE_EVENTS : records
  PROJECTS ||--o{ AGENT_TASKS : scopes
  AGENT_TASKS ||--o{ AGENT_APPROVALS : requires
  PROJECTS ||--o{ EXECUTION_JOBS : builds
  EXECUTION_JOBS ||--o{ BUILD_ARTIFACTS : produces
  EXECUTION_JOBS ||--o{ TEST_RESULTS : reports
  DEVELOPERS ||--o{ SKILL_EVIDENCE : earns
  COMPETENCIES ||--o{ SKILL_EVIDENCE : demonstrates
  ORGANIZATIONS ||--o{ ENTITLEMENTS : grants
  DEVELOPERS ||--o{ USAGE_LEDGER : consumes
```

The ERD is conceptual; exact foreign keys and deletion rules are defined in the proposed SQL file.

## 3. Initial table groups

### Identity and tenancy
- developers: internal UUID and Firebase UID mapping; no credentials.
- organizations: tenant root.
- organization_members: developer membership, status and organization role.
- project_members: project-scoped membership and role.

### Learning
- courses, lessons, enrollments, assessments, assessment_attempts.
- competencies, skill_evidence, evidence_reviews.
- Course completion and competency attainment are distinct states.

### Project and workspace
- projects, project_members.
- workspace_templates, workspaces, workspace_events.
- Workspace row stores LINGOforge references and observed state; it does not own worker scheduling or credentials.

### Agent and execution
- agent_tasks, agent_approvals.
- execution_jobs, build_artifacts, test_results, security_findings.
- Execution rows bind exact source SHA, environment, worker/job identifiers, status, and evidence references.

### Commercial and cost
- subscriptions, entitlements, usage_ledger, budget_policies.
- No payment card data, bank credentials, Stripe secret, or wallet balance is stored in these tables.
- LINGO-owned ledger remains the authoritative financial record; usage_ledger is metering, not a financial ledger.

### Governance and integration
- audit_events, idempotency_keys, outbox_events, webhook_endpoints, webhook_deliveries.
- Audit rows are append-only to application identities.
- Idempotency records bind principal, tenant, operation, request digest, expiry and response reference.

## 4. Common columns and conventions

- UUID primary keys generated server-side.
- created_at and updated_at as timestamptz in UTC.
- tenant_id required for tenant-owned records.
- created_by / updated_by are references to internal developer or service principals where appropriate.
- status columns use constrained enums or CHECK constraints; no free-form status where a finite lifecycle exists.
- JSONB is reserved for versioned metadata, not core relationships or authorization state.
- Source SHAs are full 40-character Git commit IDs.
- SHA-256 values are lowercase 64-character hex.
- Money is not represented with floating point. Where commercial price snapshots are required, use integer minor units and ISO currency code.
- Store provider identifiers as opaque text, never as authorization credentials.
- Deletion policy is explicit per table; preserve audit/evidence and use retention/tombstone workflows where lawful.

## 5. Row-Level Security model

RLS is mandatory for every user- or tenant-scoped table. Initial schema creation enables RLS and intentionally installs no permissive policies; this means access remains denied until a separate, reviewed policy migration is approved.

Policy design:
- Resolve Firebase UID from the verified JWT subject, never request JSON or headers.
- Map Firebase UID to developers.id server-side.
- Resolve organization/project membership from authoritative membership rows.
- Enforce tenant scope in both RLS and application query predicates.
- Prevent users from self-assigning organization roles, entitlements, approvals, evidence-review status, usage adjustments or execution status.
- Only designated service identities may create execution receipts, security findings, usage reconciliation events and system audit records.
- Approval records are immutable after decision; reversal is a new event with a new approver and reason.
- No client-facing direct write policy for audit_events, execution_jobs final status, test_results, security_findings, usage_ledger adjustments, or entitlement grants.
- Security-definer helpers require explicit owner, fixed search_path, minimal grants, tests against role escalation and documented review.

## 6. Transactional consistency

- Workspace request and quota reservation must be atomic.
- Agent task creation and required approval request must be atomic.
- Execution dispatch uses an outbox or durable dispatch record; retries are idempotent.
- Usage reservation is separate from final measured usage; reconcile reserved vs actual and release unused reservation.
- Evidence metadata is persisted only after artifact creation and integrity checks are confirmed.
- Billing entitlements change only from verified server-side billing or administrator events.
- No dual-write to D1 and PostgreSQL for the same domain.

## 7. Proposed migration artifact

See proposed-migrations/0001_g02_core.sql.proposed. It is a non-runnable-by-default design artifact with RLS enabled and no permissive policies. It must be converted into the repository's approved migration format only after the live schema and migration custody are reconciled.

## 8. Migration test plan

1. Parse and lint SQL without connecting to a live database.
2. Apply to disposable local PostgreSQL only after test harness approval.
3. Verify table, constraint, index, FK and enum creation.
4. Verify all tenant tables have RLS enabled and FORCE ROW LEVEL SECURITY where appropriate.
5. Verify anonymous and authenticated-without-policy access is denied.
6. Verify tenant A cannot select, insert, update, delete, count or infer tenant B records.
7. Verify membership revocation takes effect within the documented session/policy cache window.
8. Verify client cannot modify roles, entitlements, approval decisions, execution status or usage adjustments.
9. Verify idempotency under concurrent duplicate requests.
10. Verify outbox recovery after simulated process crash.
11. Verify backup and restore to a disposable target and compare schema/data checksums.
12. Obtain independent database/security review before staging apply.

## 9. Explicitly deferred

- Marketplace settlement and payout tables.
- Real-money wallet/payment tables.
- Public community direct messaging.
- Arbitrary plugin installation.
- AI training data collection.
- Child learner accounts or child-level behavioral profiles.
- Cross-organization data sharing.
- Data warehouse/analytics replication.

Each requires separate product, privacy, security, cost and legal review.
