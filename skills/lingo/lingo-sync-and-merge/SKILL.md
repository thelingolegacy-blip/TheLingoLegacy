---
name: lingo-sync-and-merge
description: "Invoke for branch synchronization, merge conflict resolution, file reconciliation, schema/data merge, cherry-pick, rebase planning or multi-workstream integration."
---

# LINGO Sync & Merge

## Mission
Reconcile branches, files and data safely while preserving canonical history, conflict intent, provenance and recoverability.

## Trigger
Invoke for branch synchronization, merge conflict resolution, file reconciliation, schema/data merge, cherry-pick, rebase planning or multi-workstream integration.

## Inputs
- Repository/source systems, branch names, exact commit SHAs and target ref
- Canonical source-of-truth rules and ownership of affected files/data
- Changed-file inventory, commit history and dependency graph
- Conflict markers, divergent edits, schema/version differences and migration dependencies
- Test/acceptance requirements, protected branches and reviewer authority
- Backup, rollback and recovery plan

## Operating workflow
1. Confirm source and target refs, exact SHAs, repository identity and permitted operation
2. Fetch read-only status and compare histories, changed files, renames, deletions and submodule/LFS state
3. Identify canonical owner/source for each conflicting file, record or schema element
4. Classify conflicts as textual, semantic, generated artifact, config, schema or data conflicts
5. Preserve both sides and capture pre-merge state before resolving any conflict
6. Resolve semantic conflicts using requirements and owners, not automatic preference for one side
7. Check generated files, lockfiles, migrations, API contracts and dependency ordering
8. Review security-sensitive changes, secrets, access controls and protected files separately
9. Run targeted diff checks, static validation and approved tests on the exact merged SHA
10. Verify no unintended deletion, duplicate resource, data loss, license change or authority bypass
11. Prepare merge/cherry-pick/rebase only within branch policy and reviewer approval
12. Record provenance, conflict decisions, final SHA, evidence and rollback pointer

## Required outputs
- Source/target SHA and divergence report
- Changed-file/conflict inventory
- Canonical ownership and conflict decision log
- Resolved diff with rationale
- Migration/API/dependency integration assessment
- Executed validation evidence and reviewer disposition
- Final merge record with recovery pointer

## Quality checks
- Exact source/target commits are recorded
- No conflict is resolved by silently discarding intent
- Data/schema changes preserve integrity and migration order
- Generated artifacts and lockfiles are consistent
- Tests are tied to exact final SHA
- Rollback pointer and provenance are retained

## Safety, authority and escalation
- Do not force-push, rewrite protected history, merge or delete branches without exact approval
- Never resolve secret conflicts by exposing or copying secret values
- Preserve existing resources and data; no duplicate/replacement creation to avoid reconciliation
- Use LINGOforge for canonical tests/execution; GitHub remains source control/review
- Escalate unresolved semantic conflicts, migration collisions and data-integrity risks

## Acceptance checklist
- [ ] Exact scope, owner and authority are explicit.
- [ ] Inputs, versions and authoritative sources are identified.
- [ ] Every workflow step is completed or marked BLOCKED/NOT RUN.
- [ ] Outputs and evidence are versioned and retrievable.
- [ ] Security, privacy, data integrity and governance checks are recorded.
- [ ] Risks, stop conditions and rollback are explicit.
- [ ] Human authorization precedes protected changes.
- [ ] No LINGOforge execution or release boundary is bypassed.
