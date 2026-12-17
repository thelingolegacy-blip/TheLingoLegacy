# THE LINGO LEGACY — Portfolio Test & Establishment Register

**Snapshot:** 2026-12-16
**Status:** Initial acceptance register; no production gate is cleared by this document.
**Release posture:** Fail-closed / production protected hold.

## Status vocabulary

NOT-INVENTORIED, INVENTORIED, DESIGNED, IMPLEMENTED, TESTED-PASS, TESTED-FAIL, ACCEPTED, ESTABLISHED-NONPRODUCTION, PRODUCTION-AUTHORIZED, BLOCKED / UNKNOWN.

A document, source file, test script, workflow badge, PR merge, local assertion or agent summary is not test evidence. TESTED-PASS requires exact execution, retrievable logs, outputs and environment evidence. ACCEPTED requires independent review.

## Portfolio gate baseline

| Gate | Current baseline | Required exit evidence |
|---|---|---|
| G01 — Source/dependency integrity | BASELINE REVIEW REQUIRED | Repo/branch/commit map, dependency lock integrity, license/SBOM, secrets scan, source provenance |
| G02 — Trusted build execution | HOLD / FAIL-UNVERIFIED | Forge-admitted worker, exact source SHA, pinned image/toolchain, real execution, logs, artifact bytes/checksums, provenance, independent review |
| G03 — Cross-department integration and QA | LOCKED | Department contract tests, API compatibility, E2E flows, mobile/web/game tests and integration evidence |
| G04 — Security/compliance acceptance | LOCKED | Threat model, SAAAE tests, authz matrix, secrets/data controls, dependency/container scans, privacy/accessibility/legal review and independent acceptance |
| G05 — Human release authorization | LOCKED | Exact artifact digest, target environment, change record, rollback plan, release scope, approver identity and time-bounded approval |

## Department acceptance matrix

| Department | Minimum test suite | Establishment proof |
|---|---|---|
| Core / WARP | Routing, task state, permissions, audit, recovery | Reproducible orchestration in isolated test environment |
| Forge / execution | Worker admission, isolation, pinned toolchain, cancellation, revocation, provenance | Three clean independent executions against pinned source/runtime |
| Trace / security | Trace propagation, log integrity, redaction, alerting, incident reconstruction | Correlated traces and independently verified audit chain |
| Web | Unit, typecheck, lint, build, route/API, browser E2E, accessibility, performance smoke | Preview deployment, health probes, rollback |
| Mobile | Flutter analyze/test, Android build, iOS build where macOS tooling is available, device smoke, auth/deep-link tests | Reproducible local builds; store signing/distribution separately approved |
| Games | Engine validation, gameplay state, save/load, economy integrity, input/accessibility, performance, platform builds | Repeatable game package and headless/device QA |
| AI / agents | Golden-set evals, prompt-injection, tool permissions, leakage, trace review, fallback | Versioned eval report, model/license record, human-reviewed criteria |
| Backend / data | OpenAPI compatibility, unit/contract tests, migration dry-run, backup/restore, idempotency, tenant isolation | Environment-specific DB evidence and recovery rehearsal |
| Identity / SAAAE | Authentication, session lifecycle, RBAC/ABAC, default-deny, tenant isolation, revocation, audit | Server-side enforcement on every protected route/data boundary |
| Finance / ledger | Double-entry invariants, idempotency, webhook signature/replay, reconciliation, refunds, race tests | Test-mode end-to-end reconciliation; live payments separately authorized |
| Studios / media | Asset provenance, rights/license checks, export integrity, render QA, captions/accessibility | Reproducible asset package with rights and checksum manifest |
| Library / education | Content schema, search, accessibility, COPPA/privacy where applicable, publishing | Approved nonproduction catalog with content/rights records |
| Commerce / loyalty | Cart/order/loyalty invariants, inventory, privacy, refunds, abuse cases | Staging flows with server-authoritative entitlement and ledger |
| Operations / marketing | Domain/site inventory, consent, forms, analytics opt-out, email, incident workflow | Verified preview and rollback; publication separately approved |
| TV / device surfaces | Platform build, remote/navigation, media lifecycle, accessibility, device smoke | Target-device evidence; certification remains separate |

## Minimum evidence packet per test run

Record repository and full commit SHA; workflow/test command and run ID; worker/host admission identity for remote execution; runtime/container digest, toolchain and lockfile digest; environment and sanitized config fingerprint; UTC timestamps; exit code and pass/fail counts; retrievable logs and machine-readable reports; artifact URI/ID, byte size and SHA-256 computed from downloaded bytes; SBOM and scans where applicable; failures/skips/waivers; independent reviewer, timestamp and disposition.

## Repository facts requiring reconciliation

The current main-branch package.json includes a forge:verify script invoking npm test, Forge CLI tests and forge verify --gate G02. The current README text still says forge:verify is absent and cites an older startup-failure run. Reconcile against the exact current commit and actual execution evidence before relying on either statement.

The current .forge/manifest.yaml requires a GitHub self-hosted runner name/labels for G02. The portfolio architecture requires LINGOforge to own worker admission, isolation, execution records and provenance. GitHub runner identity alone cannot satisfy Forge admission. Resolve this authority boundary through a reviewed architecture decision record before changing G02 acceptance predicates.

Historical runner startup failures with zero jobs or artifacts are not G02 evidence. A source-level verifier or successful local test does not replace a trusted Forge execution receipt.

## Initial implementation state

| Area | State | Reason |
|---|---|---|
| Portfolio zero-cost mandate | PROPOSED | Draft policy on this branch; owner ratification/merge pending |
| Portfolio BOM | INVENTORIED-PARTIAL | Architecture-derived rows drafted; account bills, licenses and usage not reconciled |
| Portfolio test matrix | DESIGNED | Acceptance criteria drafted; department execution evidence not attached |
| LINGOforge | IMPLEMENTED-PARTIAL / BLOCKED | Source/CLI present; trusted worker and three clean executions not proven |
| LINGOtrace | UNKNOWN-BLOCKED | Required capability; deployment and evidence integrity not verified |
| LINGOcloud | UNKNOWN-BLOCKED | No verified cost-free governed runtime established |
| G02 | HOLD / FAIL-UNVERIFIED | Mandatory execution/evidence predicates not satisfied |
| G03 | LOCKED | G02 prerequisite and integration evidence missing |
| G04 | LOCKED | Independent security/compliance acceptance missing |
| G05 | LOCKED | Explicit human release authorization absent |
| Production | PROTECTED HOLD | No production release authority |

## Establishment sequence

1. Inventory repositories, default branches, active projects, domains, provider resources and account bills.
2. Reconcile canonical master repository and child-repository ownership; classify each repository ACTIVE, MERGE, REFERENCE or ARCHIVE.
3. Generate SBOMs, license inventory, secrets findings and dependency lockfile checks.
4. Implement and verify local zero-cost development path.
5. Implement Forge-owned worker admission, isolation, execution and artifact provenance.
6. Run three clean reproducible Forge executions and independently verify them.
7. Restore CI dispatch and cross-department contract tests without weakening gate predicates.
8. Establish per-department nonproduction environments and test evidence.
9. Complete G03 and G04 independent acceptance.
10. Obtain exact-scope G05 human authorization before production mutation.
11. Verify live probes, observability, backups, rollback and domain/runtime consistency after separately authorized release.

## Stop conditions

Stop and report BLOCKED if a provider requires billing activation; account ownership/scope/authorization is unclear; a secret would be needed in chat/source/logs; execution requires an unadmitted worker; tests cannot be reproduced or artifacts independently retrieved; a migration, deletion, DNS change, payment activation or production deployment lacks separate approval; or evidence conflicts with the canonical manifest or protected production state.

This register is a working acceptance instrument, not release approval.
