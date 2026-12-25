---
name: lingo-disaster-recovery
description: "Invoke for disaster recovery planning, backup policy, restore testing, failover architecture, business continuity or recovery objective validation."
---

# LINGO Disaster Recovery

## Mission
Design and validate backup, restore, failover and continuity capabilities against measurable recovery objectives and verified dependencies.

## Trigger
Invoke for disaster recovery planning, backup policy, restore testing, failover architecture, business continuity or recovery objective validation.

## Inputs
- Authorized scope, owner, exact resources and versions
- Applicable legal, technical, security and business criteria
- Evidence, dependencies, risk limits and acceptance thresholds

## Operating workflow
1. Identify critical services, data stores, dependencies, owners and business impact
2. Define approved RTO/RPO, availability objectives and maximum tolerable outage
3. Inventory backups, replicas, snapshots, retention, encryption, locations and access controls
4. Verify backup schedules, completion status, immutability and integrity evidence
5. Map recovery dependencies including identity, DNS, keys, networks, storage and third parties
6. Design restore sequence, isolation, failover criteria, communication and decision authority
7. Test restore and failover in isolated environment using representative data
8. Measure actual RTO/RPO, data loss, consistency, dependencies and manual steps
9. Validate security controls, credential recovery and protection against ransomware
10. Document rollback/failback, split-brain prevention and data reconciliation
11. Run tabletop and technical exercises on approved cadence
12. Track gaps to closure and re-test until acceptance criteria are met

## Required outputs
- Business impact and critical-service inventory
- Approved RTO/RPO matrix
- Backup inventory and integrity evidence
- Dependency and recovery sequence map
- Restore/failover test plan and measured results
- Failback/reconciliation and communications plan
- Gap register, owner and retest schedule

## Quality checks
- Scope and authority are explicit and bounded.
- Evidence is current, traceable and independently reviewable.
- Exceptions and missing prerequisites are visible.
- Risk, rollback and recovery are documented.
- No action is called accepted without the required owner/reviewer.

## Safety, authority and escalation
- A backup listing is not proof of a successful restore
- No destructive failover, restore-overwrite or production test without exact approval
- Protect backup credentials and immutable copies
- No RTO/RPO claim without measured exercise evidence
- Escalate missing backups, untested recovery paths and key dependencies

## Acceptance checklist
- [ ] Exact scope, owner and authority recorded.
- [ ] Required evidence is complete and retrievable.
- [ ] Every step is complete or BLOCKED/NOT RUN.
- [ ] Security, privacy, rights and data integrity are checked.
- [ ] Risks, exceptions and rollback are explicit.
- [ ] Independent review is completed where required.
- [ ] Human authorization is recorded before protected action.
- [ ] Release holds and gate sequence remain intact.
