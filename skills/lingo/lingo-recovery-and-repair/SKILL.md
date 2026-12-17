---
name: lingo-recovery-and-repair
description: "Invoke for incident recovery, service restoration, failed deployment repair, corrupted configuration, data recovery or operational continuity."
---

# LINGO Recovery & Repair

## Mission
Restore service or data safely by preserving evidence, identifying failure scope, repairing root causes and verifying recovery against explicit criteria.

## Trigger
Invoke for incident recovery, service restoration, failed deployment repair, corrupted configuration, data recovery or operational continuity.

## Inputs
- Authorized scope, owner, exact resources and versions
- Applicable legal, technical, security and business criteria
- Evidence, dependencies, risk limits and acceptance thresholds

## Operating workflow
1. Establish incident commander, severity, impact, affected systems and recovery objective
2. Freeze destructive activity and preserve logs, snapshots, configuration and exact versions
3. Verify backup identity, age, integrity, scope and restore prerequisites before relying on it
4. Determine failure boundary, root cause hypotheses, dependencies and data-loss exposure
5. Choose least-destructive recovery path with explicit owner, change window and rollback
6. Restore into isolated environment first where feasible and verify integrity/reconciliation
7. Repair underlying cause and validate configuration, identity, networking and dependencies
8. Execute approved recovery through authorized LINGOforge/provider controls with full evidence
9. Run smoke, integration, security and data consistency checks against acceptance criteria
10. Reconcile transactions/events and identify gaps, duplicates or partial writes
11. Return service only with explicit owner acceptance and separately authorized release decision
12. Complete incident review, recovery time/objective analysis and prevention actions

## Required outputs
- Incident/recovery scope and command record
- Preservation and backup-integrity manifest
- Root-cause and recovery option assessment
- Restore/repair execution log and artifact hashes
- Data reconciliation and service verification report
- Rollback and residual-risk record
- Owner acceptance and post-incident actions

## Quality checks
- Scope and authority are explicit and bounded.
- Evidence is current, traceable and independently reviewable.
- Exceptions and missing prerequisites are visible.
- Risk, rollback and recovery are documented.
- No action is called accepted without the required owner/reviewer.

## Safety, authority and escalation
- Never overwrite or restore over production without exact human approval
- Do not assume backups are valid until restore-tested
- Preserve original evidence and avoid deleting data during diagnosis
- No gate bypass; G02/G03/G04/G05 remain held until evidence and acceptance
- Escalate suspected compromise, data loss or safety impact immediately

## Acceptance checklist
- [ ] Exact scope, owner and authority recorded.
- [ ] Required evidence is complete and retrievable.
- [ ] Every step is complete or BLOCKED/NOT RUN.
- [ ] Security, privacy, rights and data integrity are checked.
- [ ] Risks, exceptions and rollback are explicit.
- [ ] Independent review is completed where required.
- [ ] Human authorization is recorded before protected action.
- [ ] Release holds and gate sequence remain intact.
