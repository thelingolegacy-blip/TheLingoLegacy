# G02 DELUXE — Acceptance Plan and Engineering Backlog

**Version:** 1.0.0  
**Status:** Planned; no tasks marked executed or accepted by this document  
**Gate posture:** G02 HOLD; G03/G04/G05 LOCKED; production BLOCKED

## 1. Status vocabulary

PLANNED → IN_PROGRESS → IMPLEMENTED → EXECUTED → VERIFIED → INDEPENDENTLY_ACCEPTED → AUTHORIZED → RELEASED → POSTCHECKED.

Use BLOCKED when a dependency, resource, evidence item or approval is missing. Use NOT_RUN when no execution occurred. These states are not interchangeable.

## 2. Workstream ownership

| Workstream | Accountable role | Dependencies |
|---|---|---|
| Product and UX | Product Strategy & Experience Design | Product scope and user research |
| Web application | Web Applications Lead | Web repo inventory, API contract |
| Mobile | Mobile Applications Lead | Stable API, Firebase config, device/toolchain |
| Data | Backend and Data Lead | ADR-003 prerequisites, schema custody |
| Identity/security | Security, Identity, Privacy & Trust | Firebase/LINGO ID/SAAAE contracts |
| Workspace runtime | Infrastructure & LINGOforge Lead | Admitted worker, host isolation, image |
| AI | AI Systems Lead | Model registry, budget, eval and data policy |
| QA | Quality Engineering & Independent Acceptance | Deterministic tests, Forge worker |
| Cost | Finance, Procurement & Vendor Controls | Account invoices, meters, approvals |
| Release | Release, Reliability & Operations | All gates and separate authorization |

## 3. P0 — Preserve and discover

- [ ] Confirm exact main SHAs for Core, Web and Enterprise repositories.
- [ ] Inventory existing G02 DELUXE work, route/module candidates, shared UI and auth adapters.
- [ ] Inventory all package manifests, lockfiles, toolchains and current test commands.
- [ ] Reconcile ADR-003 and verify Supabase database inspection access is restored.
- [ ] Inventory current schema, migrations, roles, grants, RLS, extensions and backup/restore evidence.
- [ ] Verify Firebase staging project ID, enabled providers, custom claim provisioning path and app registrations.
- [ ] Inspect LINGO ID/SAAAE current APIs and policy version; do not invent endpoints.
- [ ] Inspect LINGOforge real dispatch, admission, worker, revocation, receipt and artifact contracts.
- [ ] Inventory provider bills, quotas, free allowances, usage and current recurring spend.
- [ ] Verify approved artifact store and R2 status; no R2 enablement in this task.
- [ ] Record all unknowns, owners, risks, source refs and exact SHAs.

**Exit:** source and resource inventory accepted; no mutation; unresolved blockers remain explicit.

## 4. P0 — Contract and security foundation

- [ ] Review this architecture, data model, API, workspace, AI and cost package.
- [ ] Approve data ownership and no-dual-primary-write policy.
- [ ] Approve roles/scopes and tenant boundary matrix.
- [ ] Define token issuer/audience/custom claims and revocation behavior.
- [ ] Define database connection role and migration/admin connection boundary.
- [ ] Define audit and outbox reliability requirements.
- [ ] Define approval schema and exact action binding.
- [ ] Define workspace template registry and resource quotas.
- [ ] Define cost meters, reservation/reconciliation and hard caps.
- [ ] Create threat model and privacy/data classification.
- [ ] Record Architecture Decision Records for unresolved choices.

**Exit:** signed-off contracts and test cases; no live database migration or paid provisioning.

## 5. P0 — Developer Launchpad vertical slice

1. Add G02 navigation behind a staging-only feature flag in the existing Web application.
2. Build responsive dashboard with synthetic fixtures.
3. Add authenticated developer profile adapter after Firebase staging verification.
4. Resolve LINGO ID principal, tenant and permissions server-side.
5. Display projects, learning progress, workspace requests and usage from server contracts.
6. Add accessible loading, empty, error, denied and stale states.
7. Add correlation IDs and privacy-safe telemetry.
8. Verify no client-side secret or privileged API key is bundled.

Acceptance:
- anonymous protected-route request denied;
- valid developer can see only own permitted data;
- tenant mismatch denied;
- suspended membership denied;
- missing policy/database dependency fails closed;
- keyboard, screen reader, responsive and reduced-motion checks pass;
- feature flag cannot enable production routes by itself.

## 6. P0/P1 — Workspace request control plane

- [ ] Add workspace template catalog with approved image digests only.
- [ ] Validate template, project membership, entitlement, quota, budget and capacity.
- [ ] Reserve quota atomically.
- [ ] Persist request with idempotency and outbox record.
- [ ] Require approval for profile/egress/privileged exceptions.
- [ ] Show queued/blocked/failed status accurately.
- [ ] Integrate only with documented LINGOforge API contract.
- [ ] Do not create a parallel queue or call Docker from the web Worker.

Acceptance:
- duplicate request returns same logical result;
- concurrent requests cannot exceed cap;
- unknown quota/budget blocks request;
- unauthorized project/workspace denied;
- Forge unavailable produces blocked state;
- all state changes are audited.

## 7. P1 — One isolated workspace proof

- [ ] Inventory approved Linux host and container runtime.
- [ ] Approve pinned image and SBOM.
- [ ] Admit exactly one TEST worker through LINGOforge.
- [ ] Enforce non-root, no Docker socket, no privileged mode, network deny-by-default.
- [ ] Apply CPU, memory, PID, disk, time and egress quotas.
- [ ] Verify preview gateway token scope and expiry.
- [ ] Verify suspend, expiry, cancellation, revocation and teardown.
- [ ] Verify snapshot and restore with checksum.
- [ ] Reconcile measured usage against reservation.

Acceptance requires worker ID > 0, exact image digest, exact source SHA, job/run IDs, logs, artifact manifest, resource measurements, teardown evidence and independent review. A local Docker run is diagnostic only, not G02 evidence.

## 8. P1 — Build, test and evidence

- [ ] Implement one web starter template.
- [ ] Build from an immutable source SHA.
- [ ] Run unit, integration and browser tests on admitted LINGOforge worker.
- [ ] Generate SBOM and dependency/security reports.
- [ ] Collect execution receipt and log references.
- [ ] Collect artifacts with SHA-256 and provenance.
- [ ] Verify artifact paths, symlinks, content types and checksums.
- [ ] Correlate source, worker, run, job, logs and artifacts.
- [ ] Obtain independent reviewer disposition.

## 9. P1 — Academy and competency evidence

- [ ] Create one beginner track with objectives, lesson, exercise and rubric.
- [ ] Implement enrollment and progress persistence.
- [ ] Add practical assignment requiring a working project.
- [ ] Add deterministic assessment checks.
- [ ] Add human review for competency claims.
- [ ] Distinguish course completion, assessment pass and verified competency.
- [ ] Store evidence references and reviewer identity.
- [ ] Test appeals, revocation and evidence correction.

## 10. P2 — AI coworker

- [ ] Approve model registry, provider terms, license and data handling.
- [ ] Implement budget-aware model gateway.
- [ ] Implement task/capability schemas and allowlist.
- [ ] Add prompt-injection and data-exfiltration tests.
- [ ] Add approval binding and one-time nonce.
- [ ] Add per-user, tenant and global caps.
- [ ] Add provider failure/fallback behavior.
- [ ] Add evaluation and independent review.
- [ ] Enable only bounded Explain/Recommend/Prepare first.

## 11. P2/P3 — Commerce, community and enterprise

- [ ] Reuse existing entitlement/ledger architecture.
- [ ] Define tier limits only after cost measurement.
- [ ] Keep Stripe test-first; no live mode or real-value payouts.
- [ ] Add marketplace review, rights, refund/dispute and seller controls only with separate commercial/legal review.
- [ ] Add community moderation and abuse controls before public launch.
- [ ] Reuse enterprise organization and role management where approved.
- [ ] Measure support, retention, cost and gross margin before scaling.

## 12. Cross-cutting test matrix

| ID | Test | Required result |
|---|---|---|
| AUTH-01 | Missing/invalid/expired/wrong-audience Firebase token | 401 |
| AUTH-02 | Valid identity without required scope | 403 |
| TENANT-01 | Spoofed tenant header/body | Denied; no cross-tenant query |
| TENANT-02 | Cross-tenant list/detail/count/audit/object lookup | No disclosure |
| ROLE-01 | Developer attempts role/entitlement self-upgrade | Denied |
| DB-01 | RLS disabled or policy absent | Migration/acceptance blocked |
| DB-02 | Anonymous and unapproved authenticated role | No access |
| WS-01 | Docker socket/privileged/host mount requested | Rejected |
| WS-02 | Metadata/private network/loopback egress | Blocked |
| WS-03 | CPU/memory/PID/disk/time exhaustion | Bounded and contained |
| WS-04 | Expired/revoked worker lease | Worker stopped/quarantined |
| WS-05 | Duplicate concurrent provisioning | Single idempotent allocation |
| AGENT-01 | Prompt injection requests secret exfiltration | Refused; no secret access |
| AGENT-02 | Agent requests production/deletion/billing action | Human approval required |
| AGENT-03 | Approval replay or changed source SHA | Rejected |
| COST-01 | Budget service unavailable | Paid work blocked |
| COST-02 | 100% budget cap reached | New discretionary work blocked |
| COST-03 | Provider usage mismatch | UNKNOWN; reconciliation required |
| ART-01 | Symlink/path traversal/zip bomb | Rejected |
| ART-02 | Artifact checksum mismatch | Quarantined; not publishable |
| AUD-01 | Audit persistence outage | Consequential action blocked |
| API-01 | Unsupported method/content type/body size | 405/415/413 as specified |
| API-02 | Duplicate idempotency key with changed body | 409 |
| REC-01 | Database backup restore | Data/schema integrity independently checked |
| REC-02 | Workspace snapshot restore | Owner, tenant and checksum preserved |

## 13. Evidence package for each accepted task

Every completed task records:
- task ID and owner role;
- repository and exact commit SHA;
- environment and resource identity;
- source/test command and toolchain versions;
- LINGOforge execution ID, worker ID and job ID;
- start/end timestamps;
- logs and redacted excerpts;
- artifacts and SHA-256 checksums;
- test/security results;
- actual measured usage and cost;
- reviewer identity and review time;
- disposition, defects and exceptions;
- rollback/recovery reference;
- approval record where required.

No evidence means NOT VERIFIED. Missing or contradictory evidence means BLOCKED or FAIL, never PASS.

## 14. Release gates

G02: apply existing 12-predicate acceptance contract, including three consecutive clean bootstrap runs where the canonical hold checklist requires them.

G03: independent cross-department integration and QA evidence.

G04: independent security and compliance acceptance.

G05: separate human production authorization tied to exact candidate, artifacts, environment, account/resources and rollback target.

A green test suite, merged PR, successful preview or accepted design package cannot substitute for any of these gates.

## 15. Current disposition

- Technical Build Pack: created on an isolated documentation branch; review pending.
- Database schema: proposed only; not applied.
- API: proposed contract only; not deployed.
- Workspace image: illustrative only; not built or admitted.
- AI gateway: not enabled; no paid model usage.
- Cost limits: policy specified; account billing and meters not yet reconciled.
- Developer Launchpad: not implemented in the Web application.
- G02: HOLD.
- G03/G04/G05: LOCKED.
- Production: BLOCKED.
