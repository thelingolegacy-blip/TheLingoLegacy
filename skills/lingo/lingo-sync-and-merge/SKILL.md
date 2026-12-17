---
name: lingo-sync-and-merge
description: "Invoke for branch synchronization, merge conflict resolution, repository reconciliation, file consolidation or structured data merge planning."
---

# LINGO Sync & Merge

## Mission
Reconcile branches, files and structured records without losing provenance, overwriting newer work or bypassing review.

## Trigger
Invoke for branch synchronization, merge conflict resolution, repository reconciliation, file consolidation or structured data merge planning.

## Inputs
- Repositories, branches, exact base/head SHAs and merge targets
- Changed-file inventory, commit history and authorship
- Conflict markers, schema versions and generated artifacts
- Canonical source-of-truth and ownership rules for each artifact
- Required tests, reviewers, merge policy and rollback
- Protected paths, secrets and production configuration boundaries

## Operating workflow
1. Fetch and record exact refs, SHAs, ancestry and repository state
2. Inventory changed paths and classify source, generated, config, migration, secret and artifact files
3. Determine canonical owner/source for each overlapping file or record
4. Compare semantic changes rather than choosing a side solely by timestamp or branch name
5. Resolve conflicts preserving intent, provenance, comments and compatible behavior
6. Reject secret leakage, generated noise, unrelated changes and unexplained deletions
7. Check schema/API compatibility and migration ordering across branches
8. Run diff validation, formatting and required tests through admitted LINGOforge
9. Prepare conflict-resolution map with rationale and original source references
10. Request independent review and merge only through approved source-control policy
11. Verify merged SHA, branch state and post-merge evidence; retain rollback path

## Required outputs
- Branch/ref/SHA reconciliation manifest
- Changed-file ownership and provenance map
- Conflict resolution matrix with rationale
- Clean diff and secret/deletion audit
- Compatibility and test evidence
- Reviewer/merge decision record
- Post-merge SHA and rollback instructions

## Quality checks
- All inputs pinned to immutable refs
- Every conflict has an explicit resolution rationale
- No unrelated or unexplained deletion is introduced
- Canonical source and ownership are respected
- Merge result passes required checks
- Post-merge SHA and artifacts are retrievable

## Safety, authority and escalation
- Do not force-push, delete branches or bypass protections without exact approval
- Never overwrite a newer source without reconciliation
- No secret or production config copied between environments
- GitHub handles source control/review; LINGOforge handles canonical execution
- No merge implies production release authorization

## Acceptance checklist
- [ ] Scope, owner and authority are explicit.
- [ ] Exact sources, versions and environments are pinned.
- [ ] Each step is completed or marked BLOCKED/NOT RUN.
- [ ] Findings and outputs are evidence-linked and versioned.
- [ ] Security, privacy, compatibility and rollback checks are recorded.
- [ ] Risks and stop conditions are explicit.
- [ ] Human approval exists before protected mutation.
- [ ] No LINGOforge execution or release boundary is bypassed.
