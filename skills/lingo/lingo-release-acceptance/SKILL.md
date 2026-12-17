---
name: lingo-release-acceptance
description: "Invoke for release-candidate review, go/no-go packets, production readiness, gate acceptance or final release evidence reconciliation."
---

# LINGO Release Acceptance

## Mission
Evaluate release candidates against complete evidence, independent acceptance, human authorization and rollback readiness without self-authorizing release.

## Trigger
Invoke for release-candidate review, go/no-go packets, production readiness, gate acceptance or final release evidence reconciliation.

## Inputs
- Authorized scope, owner, exact resources and versions
- Applicable legal, technical, security and business criteria
- Evidence, dependencies, risk limits and acceptance thresholds

## Operating workflow
1. Confirm exact release scope, product, version/SHA, environment and change window
2. Verify requirement baseline and map every acceptance criterion to evidence
3. Check build provenance, admitted runner identity, pinned toolchain and reproducibility receipts
4. Review functional, integration, security, privacy, accessibility, financial and rights evidence
5. Verify migrations, data reconciliation, backup/restore and rollback readiness where relevant
6. Check monitoring, incident response, support ownership, capacity and customer communications
7. Inspect failed, skipped, blocked, flaky and inconclusive tests; never hide exceptions
8. Obtain independent reviewer findings and resolve or formally accept residual risks by authority
9. Confirm G02/G03/G04 prerequisites and exact G05 human authorization for scoped change
10. Prepare go/no-go recommendation with evidence, limitations, rollback and expiry
11. Release only when the designated human authorizer approves exact scope; otherwise maintain hold
12. After authorized release, verify actual version/state and preserve release receipt

## Required outputs
- Release scope and SHA/environment manifest
- Requirement-to-evidence acceptance matrix
- Build/test/reproducibility and security review
- Migration/reconciliation/backup/rollback packet
- Independent acceptance and exception register
- Exact-scope G05 authorization record
- Go/no-go recommendation and post-release receipt

## Quality checks
- Scope and authority are explicit and bounded.
- Evidence is current, traceable and independently reviewable.
- Exceptions and missing prerequisites are visible.
- Risk, rollback and recovery are documented.
- No action is called accepted without the required owner/reviewer.

## Safety, authority and escalation
- Acceptance assessment is not authorization to release
- Never pass a gate on source edits, incomplete tests or self-asserted evidence
- G02 remains FAIL/UNVERIFIED; G03/G04/G05 remain locked until criteria pass
- Production remains PROTECTED_HOLD absent exact G05 human authorization
- No deploy, migration, payment activation, DNS change or hold removal without approval

## Acceptance checklist
- [ ] Exact scope, owner and authority recorded.
- [ ] Required evidence is complete and retrievable.
- [ ] Every step is complete or BLOCKED/NOT RUN.
- [ ] Security, privacy, rights and data integrity are checked.
- [ ] Risks, exceptions and rollback are explicit.
- [ ] Independent review is completed where required.
- [ ] Human authorization is recorded before protected action.
- [ ] Release holds and gate sequence remain intact.
