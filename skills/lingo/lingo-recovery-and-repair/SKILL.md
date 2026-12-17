---
name: lingo-recovery-and-repair
description: "Invoke for broken service recovery, failed migrations, corrupted data, infrastructure incidents, backup restoration, repair planning or post-recovery verification."
---

# LINGO Recovery & Repair

## Mission
Restore service or data integrity through preservation-first diagnosis, controlled repair, validated recovery and evidence-backed return-to-service decisions.

## Trigger
Invoke for broken service recovery, failed migrations, corrupted data, infrastructure incidents, backup restoration, repair planning or post-recovery verification.

## Inputs
- Incident scope, affected resources, severity and incident owner
- Exact resource IDs, versions, environment and change history
- Current health, logs, traces, metrics and failure reproduction
- Backup/snapshot identifiers, timestamps, integrity and restore-point objectives
- Data-integrity, privacy, security and customer-impact constraints
- Repair authority, rollback, recovery objectives and acceptance criteria

## Operating workflow
1. Declare scope and incident authority; identify affected systems, users and critical data
2. Preserve logs, snapshots, current state and forensic evidence before changing anything
3. Confirm exact resource identity, environment, versions, dependencies and last known good state
4. Assess backup integrity, age, completeness, restore point and recovery time objectives
5. Reproduce or isolate root cause in a safe environment using sanitized data where possible
6. Choose minimal repair or restore path with data-loss, downtime and dependency impact documented
7. Obtain exact approval for destructive, irreversible, production or provider-cost actions
8. Execute repair through canonical LINGOforge or authorized provider workflow with stepwise logs
9. Validate data integrity, reconciliation, service health, permissions and dependent integrations
10. Compare restored state with pre-incident evidence and identify missing/duplicate records
11. Monitor stability through defined observation window and rollback trigger
12. Produce recovery report, root cause, residual risk and prevention actions

## Required outputs
- Incident scope and preservation record
- Resource/version and dependency inventory
- Backup/restore-point integrity assessment
- Root-cause and repair options
- Approved recovery procedure and rollback plan
- Execution logs, checksums and reconciliation evidence
- Post-recovery validation and monitoring report
- Corrective/preventive action register

## Quality checks
- Evidence preserved before mutation
- Restore point meets stated RPO/RTO or gap is approved
- Repair is scoped and reproducible
- Data reconciliation and access controls are verified
- Service health is monitored beyond immediate restart
- Residual data loss and risk are disclosed

## Safety, authority and escalation
- No destructive restore, overwrite, deletion, migration or production mutation without exact approval
- Never overwrite the only known-good backup or original evidence
- Preserve existing resources and identities; no replacement infrastructure by convenience
- No claim of recovery from service restart or status indicator alone
- Escalate suspected compromise, financial ledger inconsistency and unreconciled data loss

## Acceptance checklist
- [ ] Scope, source versions and decision authority are explicit.
- [ ] Evidence requirements and owners are mapped.
- [ ] Each workflow step is completed or marked BLOCKED/NOT RUN.
- [ ] Outputs are versioned and retrievable.
- [ ] Privacy, security, rights, data integrity and operational controls are recorded.
- [ ] Residual risks, stop conditions and rollback are explicit.
- [ ] Independent review and exact human approval are recorded where required.
- [ ] No protected gate or release authority is bypassed.
