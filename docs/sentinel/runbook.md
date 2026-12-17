# Sentinel Operations Runbook

## Evidence package triage
1. Preserve the original package bytes and record intake time.
2. Require all nine canonical artifacts by exact filename.
3. Bind execution_id, job_id, environment, runner_id, image_digest, commit_sha, and target_resource across all attestations.
4. Retrieve execution and job records directly from the authoritative LINGOforge registry; do not trust self-reported JSON fields.
5. Verify runner and image attestations against externally managed trust roots.
6. Recompute SHA-256 for every artifact covered by sha256-manifest.txt; require exactly the other eight package artifacts in that manifest.
7. Verify test exit code 0 and map every acceptance assertion to actual test IDs/output.
8. Check uniqueness, expiration, revocation/supersession, and environment binding.
9. Verify independent reviewer signature and separation of duties.
10. Preserve logs, attestations, verification results, and reviewer decision as immutable audit evidence.

## Decision handling
- Missing evidence or unavailable authoritative trust source: UNKNOWN; block acceptance.
- Invalid signature, hash, identity, environment, or assertion linkage: REJECTED; quarantine and investigate.
- Duplicate IDs: INVESTIGATION_REQUIRED; preserve both records and block acceptance.
- Expired evidence: require fresh execution and package.
- Superseded/revoked evidence: INVALIDATED; do not reuse.
- Successful technical verification: ELIGIBLE FOR ACCEPTANCE only after independent review.
- Acceptance never authorizes deployment.

## Release separation
Execution -> Verification -> Independent Acceptance -> Human Release Authorization -> Controlled Deployment -> Post-deploy Verification/Rollback Check.

Production release authorization must bind exact environment, target resource/routes, commit SHA, image digest, change scope, approver identity, timestamp, expiration, and rollback plan. No wildcard/bulk release authorization.

## Existing infrastructure gates
- G02: real LINGOforge runner execution, authoritative IDs, raw logs, exit 0, integrity and independent review.
- G03: runner lifecycle and three clean pinned-image Docker executions.
- G04: R2 enablement/access verification and all required D1 migrations/schema checks.
- G05: separate scoped human authorization.
Preserve last-known-good production services and routes while any gate is blocked.

## Prohibited shortcuts
Do not convert TEST/SIMULATED/REPLAY evidence to LIVE. Do not infer runtime health from source code or deployment presence. Do not use GitHub Actions or AppDeploy as execution authority. Do not accept locally self-asserted identity/signature fields without trusted adapters. Do not deploy from a validator PASS.
