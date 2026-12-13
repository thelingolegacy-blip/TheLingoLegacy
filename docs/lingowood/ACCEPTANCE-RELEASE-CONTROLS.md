# LINGOWOOD Acceptance, Evidence and Release Controls
## Status vocabulary
PLANNED — specified, not implemented.  
IMPLEMENTED — source/configuration exists.  
TESTED — test actually executed with inspectable result.  
VERIFIED — independent evidence confirms stated behavior in stated environment.  
ACCEPTED — designated reviewer accepts against criteria.  
AUTHORIZED — explicit decision grants a specific action/scope.  
LIVE — deployed and independently probed in named production environment.

OBSERVED is not PROVEN. TEST is not LIVE. A successful build is not product acceptance. A preview is not production.

## Evidence record
Every material claim records requirement ID, repository/path, branch, commit SHA, workflow/run/job/step, logs, artifact/checksum, environment, data classification, reviewer, result, timestamp, risk and rollback.

## Required gates
1. Scope and product acceptance criteria.
2. Source review and dependency/security scan.
3. Exact-head tests with retrievable logs.
4. Preview/browser/device validation.
5. Identity, permission and privacy verification.
6. Accessibility and content-safety review.
7. Legal/IP review where content, marketplace, prizes, payments or minors are involved.
8. Operations, observability, backup and rollback readiness.
9. Independent acceptance.
10. Separate human release authorization.

## Current global hold
G02 = FAIL / UNVERIFIED. Production = PROTECTED HOLD. This program does not change either status. Do not activate quarantined runners, bypass G02, merge protected drafts, promote previews, mutate production DNS/routes/Workers, rotate secrets, migrate production data, activate payments or incur paid provisioning through this program.

## TEST/LIVE integration rules
Every handshake, event and evidence item declares TEST or LIVE. TEST records never prove LIVE. Provider health is provider-derived, timestamped and environment-specific. Fixtures and local simulations are visibly labeled. Unknown or stale state is UNKNOWN, not healthy.

## Security and safety
Default deny; least privilege; server-side authorization; scoped expiring grants; secret management; data minimization; audit trail; abuse prevention; secure defaults for minors; content rights and moderation; incident response.

## Rollback
Every deployment candidate documents prior known-good version, rollback trigger, rollback owner, tested reversal procedure, data compatibility and post-rollback verification. Irreversible migrations require separate design and approval.

## Release decision template
- Candidate and commit:
- Environment:
- Scope:
- Test evidence:
- Security/privacy/accessibility:
- Legal/IP:
- Independent reviewer:
- Known risks:
- Rollback:
- Human authorization:
- Decision: HOLD / ACCEPT FOR NEXT GATE / AUTHORIZE SPECIFIC RELEASE
