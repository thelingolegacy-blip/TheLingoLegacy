---
name: lingo-release-acceptance
description: "Invoke for release candidate readiness, acceptance packets, go/no-go reviews, gate evidence mapping, deployment eligibility or formal release disposition."
---

# LINGO Release Acceptance

## Mission
Assemble and independently evaluate release-candidate evidence while keeping technical acceptance, human authorization and release execution separate.

## Trigger
Invoke for release candidate readiness, acceptance packets, go/no-go reviews, gate evidence mapping, deployment eligibility or formal release disposition.

## Inputs
- Release candidate name, exact SHA, environment and target resources
- Approved scope, requirements, acceptance criteria and gate predicates
- Build/test logs, artifacts, checksums, SBOM/provenance and execution identities
- Security, privacy, accessibility, rights, financial and operational reviews
- Rollback/restore plan, monitoring, support readiness and incident contacts
- Independent reviewer, human authorizer, change window and expiry

## Operating workflow
1. Pin release candidate identity, full SHA, target environment, resource versions and exact scope
2. Enumerate all requirements and gate predicates from authoritative governance records
3. Map every predicate to evidence, owner, reviewer, freshness and retrieval location
4. Verify LINGOforge execution identity, run/job/step IDs, logs, exit codes and artifact checksums
5. Check reproducibility, skipped steps, retries, interventions and missing evidence
6. Review security, privacy, accessibility, rights, financial reconciliation, operations and disaster recovery
7. Verify rollback/restore, monitoring, support coverage, incident escalation and change window
8. Classify each criterion PASS, FAIL, BLOCKED, NOT RUN or NOT EVIDENCED; no silent aggregation
9. Obtain independent acceptance and record dissent, exceptions and residual-risk owner
10. Prepare exact-scope human authorization request with SHA, environment, resources, evidence, rollback, window and expiry
11. Release only after separate human authorization; verify post-release state and preserve audit record

## Required outputs
- Release candidate identity and scope record
- Requirement/gate evidence matrix
- Execution identity and artifact integrity report
- Domain acceptance reviews and unresolved findings
- Rollback/restore and operations readiness record
- Independent acceptance disposition
- Exact-scope human authorization packet
- Post-release verification and audit record

## Quality checks
- All evidence maps to exact SHA/environment/resource version
- Missing or inaccessible evidence is not PASS
- Independent review is distinct from implementation owner
- Rollback and incident readiness are demonstrated
- Exceptions have owner, expiry and accepted residual risk
- Human authorization is separate and exact-scope

## Safety, authority and escalation
- Acceptance does not itself authorize release
- Never fabricate run evidence, signatures, approvals, checksums or test outcomes
- Keep G02 FAIL/UNVERIFIED until runner/host admission predicates pass
- Keep G03/G04/G05 locked until their own criteria and independent acceptance pass
- Production remains PROTECTED_HOLD absent exact human authorization
- No deployment, migration, payment activation, DNS/route change or hold removal by implication

## Acceptance checklist
- [ ] Scope, source versions and decision authority are explicit.
- [ ] Evidence requirements and owners are mapped.
- [ ] Each workflow step is completed or marked BLOCKED/NOT RUN.
- [ ] Outputs are versioned and retrievable.
- [ ] Privacy, security, rights, data integrity and operational controls are recorded.
- [ ] Residual risks, stop conditions and rollback are explicit.
- [ ] Independent review and exact human approval are recorded where required.
- [ ] No protected gate or release authority is bypassed.
