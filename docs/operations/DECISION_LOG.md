# LINGO Decision Log

## DEC-2026-12-16-001 — Establish isolated acceleration work branch
- Decision: initialize execution control artifacts on `ops/execution-acceleration-2026-12-16`, based on Core main commit `544e495e497f1007c3eb0188616e90e4b147a954`.
- Rationale: preserve mainline and production controls while preparing a verifiable execution board.
- Scope: documentation-only source-control change.
- Exclusions: no merge, deployment, provider mutation, migration, credential change, payment activation, or release.
- Status: branch created; artifacts committed on branch only.

## DEC-2026-12-16-002 — Treat zero-job Actions failures as startup/admission evidence
- Decision: do not classify the six inspected runs as code-test failures or passes.
- Evidence: all six workflow-job queries returned empty arrays; two run conclusions were startup_failure and four were failure.
- Status: provider/runner admission root cause remains unresolved.

## DEC-2026-12-16-003 — Treat D1 direct schema inventory as more informative than num_tables summary
- Decision: record direct read-only sqlite_master results and preserve the conflicting API metadata observation.
- Rationale: API list metadata returned num_tables=0 for all seven databases, while direct SQL found existing objects in six.
- Status: object presence recorded; migration, integrity, environment and recovery acceptance remain open.

## DEC-2026-12-16-004 — Maintain protected hold
- Decision: G02 remains FAIL / UNVERIFIED; production remains PROTECTED HOLD.
- Rationale: no admitted LINGOforge worker, no trusted run receipts, no complete independent acceptance package.
- Status: mandatory; no release authorization implied.


## DEC-2026-12-16-005 — Keep Lane 2 source review separate from execution acceptance
- Decision: record the LINGO ID/SAAAE/Firebase source inspection as read-only contract review only; do not claim tests passed.
- Rationale: no admitted LINGOforge worker is available to execute the existing test suites.
- Status: source inspection complete; runtime verification blocked.

## DEC-2026-12-16-006 — Do not use live Stripe account for test-mode wiring
- Decision: do not call Stripe account-specific APIs or use the exposed live-mode account for this task.
- Evidence: connected account inventory exposed only a live-mode account; no test-mode account was listed.
- Status: Lane 3 blocked pending authorized test-mode account access.


## DEC-2026-12-16-007 — Reconcile branch protection and repository ruleset signals
- Decision: record both the branch API `protected=false` response and the active main ruleset rather than infer a binary protection state.
- Evidence: active ruleset `Lingo - protect main` (ID `27403956`) enforces deletion, non-fast-forward and Copilot code review on push; required status checks and human PR approval were not present in the fetched rule set.
- Status: partial control verified; account-owner review remains open.

## DEC-2026-12-16-008 — Adopt agent identity and Responsible AI governance as mandatory controls
- Decision: add `LINGO_Agent_Identity_and_Responsible_AI_Governance.md` to the execution-control package.
- Scope: specification only; no runtime identity, policy, provider, content-filter, or compliance implementation claimed.
- Control: agent privileged operations remain READ-ONLY/DENIED until LAID, owner confirmation, scope, lifecycle, audit, revocation, and emergency-stop controls are independently implemented and tested.
- Human accountability: implementation owner and production approver must be explicitly assigned and recorded; this decision grants no write authorization.
