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
