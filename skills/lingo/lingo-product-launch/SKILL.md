---
name: lingo-product-launch
description: "Invoke when preparing a new product, feature, app, service or portfolio release; planning beta/pilot, phased rollout, launch communications or post-launch review."
---

# LINGO Product Launch

## Mission
Coordinate product launch readiness, controlled rollout, customer communications, support, measurement and rollback without confusing readiness with authorization.

## Trigger
Invoke when preparing a new product, feature, app, service or portfolio release; planning beta/pilot, phased rollout, launch communications or post-launch review.

## Inputs
- Product owner, target users, value proposition and release scope
- Approved build/version, environments, dependency map and release notes
- Acceptance evidence for functionality, security, privacy, accessibility, performance and support
- Launch channel, audience eligibility, geography, date and rollout percentage
- Pricing, terms, rights, compliance, customer support and incident readiness
- Budget, operational capacity, rollback plan and exact release authority

## Operating workflow
1. Define launch objective, target cohort, value proposition, release scope and non-goals
2. Classify release as internal, sandbox, closed pilot, beta, staged production or general availability
3. Inspect build identity, source SHA, environment, dependencies, feature flags and data migration impact
4. Map launch gates to executed tests, security/privacy/accessibility reviews, support readiness and rollback evidence
5. Verify pricing, terms, customer disclosures, rights, age/region eligibility and legal review as applicable
6. Prepare release notes, onboarding, help content, support scripts, status communications and incident contacts
7. Confirm telemetry, KPI definitions, consent, data retention and alert thresholds before rollout
8. Run a go/no-go review with accountable owners and explicit residual-risk acceptance
9. Roll out only to approved cohort and percentage under exact human authorization; monitor health and customer impact
10. Pause or rollback on predefined thresholds, data integrity issues, security incidents or material customer harm
11. Reconcile actual adoption, reliability, support load, cost and feedback against launch objectives
12. Close with post-launch review, known issues, ownership, remediation and next expansion decision

## Required outputs
- Launch charter and release classification
- Readiness matrix mapped to version/SHA and evidence
- Cohort, rollout and communications plan
- Pricing/terms/rights/compliance checklist
- Support, incident and rollback playbook
- Go/no-go decision record with residual risks
- Post-launch metrics and review report

## Quality checks
- Launch scope and release classification are unambiguous
- Every gate maps to executed evidence for exact build/environment
- Support and incident response are staffed and tested
- Telemetry is privacy-conscious and actionable
- Rollout cohort and stop thresholds are predeclared
- Rollback is feasible and verified before production rollout

## Safety, authority and escalation
- A launch plan is not release authorization; no deployment, production migration, DNS/route change, payment activation or public availability without exact approval
- Keep current protected holds: G02 FAIL/UNVERIFIED, G03/G04/G05 locked, production PROTECTED_HOLD until evidence and human authorization
- Do not describe a prototype, draft or staging build as production-ready
- Preserve existing users, data, domains and resources; no duplicate/replacement infrastructure
- Stop on failed acceptance, missing rights, privacy/security incident, unsupported claims or unverified rollback

## Acceptance checklist
- [ ] Objective, audience and scope are explicit.
- [ ] Inputs, sources and approvals are identified.
- [ ] Each workflow step is completed or marked BLOCKED/NOT RUN.
- [ ] Required outputs are versioned and retrievable.
- [ ] Brand, rights, privacy, accessibility and compliance checks are recorded.
- [ ] Risks, stop conditions and rollback are explicit.
- [ ] Human authorization precedes spend, publication or release.
- [ ] No protected gate or authority boundary is bypassed.
