# LINGO Forge — Operational Runbooks

## Runbook 01 — New project onboarding
1. Confirm product name, owner, target platforms and business outcome.
2. Select canonical repository or request a new repo with ownership rationale.
3. Record data classification, environment needs, integrations and threat boundaries.
4. Create product brief, technical design, acceptance criteria and initial risk register.
5. Assign departments and cross-functional reviewers.
6. Create issue/PR templates, CODEOWNERS and documentation entry.
7. Establish local setup and deterministic CI checks.
8. Mark onboarding complete only when a fresh contributor can reproduce setup from docs.

## Runbook 02 — Repository readiness
- Verify default branch and latest commit.
- Inspect AGENTS.md, README, contribution guide, CODEOWNERS and existing CI.
- Confirm dependency lockfiles and supported runtime versions.
- Review branch rules, permissions and secret handling.
- Inventory workflows, runner labels, environments and artifacts.
- Record findings and unknowns; do not infer inaccessible controls.

## Runbook 03 — CI startup failure
1. Preserve failed run ID, exact commit, workflow ID and timestamp.
2. Determine whether a workflow run exists and whether jobs were instantiated.
3. Inspect runner availability, labels, admission policy, workflow syntax and permissions.
4. Distinguish admission/startup failure from app/test failure.
5. Reproduce on a safe isolated branch or approved hosted baseline when policy permits; do not substitute the protected G02 runner labels.
6. Capture actual runner ID, job assignment, steps, logs and artifacts.
7. Open a narrow repair PR; preserve the original failure as evidence.
8. Re-run exact commit and independently inspect the evidence.
9. Keep G02 blocked until every acceptance predicate passes.

## Runbook 04 — Firebase / Flutter validation
1. Identify app and Firebase project IDs for each environment.
2. Confirm Flutter/Dart versions and dependency lockfiles.
3. Inspect Auth provider setup, app integrity/App Check, Firestore rules and indexes.
4. Verify AI Logic provider/model configuration, quotas, safety and client/server trust boundary where used.
5. Run static analysis, unit/widget/integration tests and build.
6. Test on representative iOS and Android devices/emulators.
7. Record app bundle IDs, build numbers, artifact hashes and test matrix.
8. Do not alter production Firebase settings or publish store builds without separate approval.

## Runbook 05 — Cloudflare validation
1. Read current account, Worker, Pages, routes, DNS and Access inventory.
2. Identify staging resources separately from production.
3. Inspect wrangler configuration, bindings, compatibility date and build provenance.
4. Build and deploy only to approved isolated preview/staging resources.
5. Verify endpoints, logs, security headers, Access policy and rollback target.
6. Do not modify production DNS, Worker routes, production Worker or secrets during diagnostics.

## Runbook 06 — Data migration
1. Review schema and migration diff.
2. Verify backup freshness and restore procedure.
3. Run migration against disposable fixture database.
4. Run staging rehearsal with timing and lock analysis.
5. Verify row counts, constraints, indexes, RLS and reconciliation.
6. Obtain data owner, security and QA sign-off.
7. Require separate human approval for production migration.
8. Monitor and preserve rollback evidence.

## Runbook 07 — Release candidate
1. Freeze candidate commit and artifact.
2. Confirm all required CI jobs executed and passed.
3. Verify artifact checksum and provenance.
4. Confirm QA acceptance and security review.
5. Confirm migrations, backup, observability and rollback.
6. Assemble release packet and obtain explicit human approval.
7. Promote only the approved artifact to the approved target.
8. Run smoke tests and observation window; record results.
9. Close release only after all evidence is linked.

## Runbook 08 — Incident response
- Severity 1: active compromise, material data loss, widespread outage or safety-critical failure.
- Severity 2: major product impairment or significant security exposure.
- Severity 3: localized defect with workaround.
- Severity 4: minor defect or request.

For every incident: declare commander, record timeline, preserve evidence, identify blast radius, contain, recover, validate integrity, communicate, and produce postmortem. Severity labels are initial triage aids and may be revised with evidence.

## Runbook 09 — Vendor and spend control
1. Document need and alternatives.
2. Estimate monthly and one-time costs, usage assumptions and exit costs.
3. Review security, privacy, data residency, SLA and contract terms.
4. Identify owner, budget and renewal date.
5. Obtain explicit spend approval before purchase or provisioning.
6. Tag resources and define budgets/alerts.
7. Reconcile actual cost and decommission unused resources after approval.

## Runbook 10 — Department activation
A department is not “loaded” merely because a charter exists. To activate:
1. Approve charter and service boundaries.
2. Assign accountable lead and deputy.
3. Create work board/backlog and access groups.
4. Load only verified agents/skills and least-privilege permissions.
5. Publish workflows, templates, metrics and runbooks.
6. Seed real work items with owners and acceptance criteria.
7. Test routing, escalation and audit events.
8. Have Executive Governance and QA verify the department activation record.
