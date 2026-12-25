# LINGO Forge — Definition of Done & Acceptance Matrix

A Forge capability is done only when all applicable criteria below are met and linked to exact evidence.

| Domain | Required acceptance evidence |
|---|---|
| Requirements | Approved versioned brief, user outcomes, scope/non-goals, measurable criteria |
| Design | Reviewed flows, responsive states, accessibility annotations, approved source |
| Source | PR, review, exact commit SHA, ownership and dependency review |
| Build | Executed workflow, runner identity, job/step logs, toolchain versions |
| Artifact | Retrievable artifact, checksum/digest, size, provenance, retention |
| Tests | Unit, integration, contract, E2E, device/browser and performance results as applicable |
| Security | Threat model, access review, scans, remediation or documented accepted risk |
| Privacy | Data inventory, purpose, retention, consent/notice and deletion/export handling as applicable |
| Accessibility | Automated and manual checks, keyboard/screen-reader/device evidence |
| Operations | Health checks, logs/metrics, alert owner, runbook, backup/restore and rollback |
| Documentation | Setup, architecture, API, runbook, known limitations, version alignment |
| Acceptance | Independent reviewer, criteria-by-criteria disposition, defects and timestamp |
| Authorization | Correct human approver, explicit scope, target, window and expiry |
| Release | Promotion record, deployed version, smoke tests, observation and rollback readiness |

## Critical failure conditions

Any of the following blocks acceptance or promotion:
- exact source commit cannot be established;
- workflow did not execute actual jobs/steps;
- logs or required artifacts cannot be retrieved;
- artifact digest does not match the candidate;
- unresolved critical/high security issue without approved exception;
- data migration lacks verified backup and rollback;
- required accessibility or privacy criteria are untested;
- production target or authority is ambiguous;
- acceptance is performed by the implementer;
- authorization is missing, stale, or broader than the requested change.

## Status vocabulary

Use only: NOT STARTED, IN PROGRESS, IMPLEMENTED, EXECUTED, VERIFIED, ACCEPTED, AUTHORIZED, RELEASED, BLOCKED, FAILED, UNKNOWN. Each status must include an evidence link or a reason it cannot yet be evidenced.
