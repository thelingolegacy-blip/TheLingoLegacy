---
name: lingo-agent-training
description: "Invoke for agent onboarding, skill training, admission testing, tool permission design, handshake verification or agent qualification."
---

# LINGO Agent Training

## Mission
Train and qualify agents through explicit skill definitions, sandboxed exercises, measurable admission tests, permission boundaries and verified handshakes.

## Trigger
Invoke for agent onboarding, skill training, admission testing, tool permission design, handshake verification or agent qualification.

## Inputs
- Learner/agent/team objective, owner and intended scope
- Current competency, language, role or system context
- Applicable evidence, access, privacy and safety constraints
- Measurable success criteria and review authority

## Operating workflow
1. Identify agent identity, owner, intended role, task scope and risk classification
2. Load the canonical skill definition, version, triggers, inputs, outputs and guardrails
3. Define competency levels and measurable admission criteria for each capability
4. Prepare isolated synthetic-data exercises covering normal, boundary, failure and adversarial cases
5. Assign least-privilege tools and explicit allowed/denied action matrix
6. Train agent on source hierarchy, untrusted input, privacy, safety and escalation
7. Run admission tests and capture exact agent/model/config/skill versions and results
8. Verify tool permissions by positive and negative tests; deny unapproved scopes
9. Perform handshake and label it LIVE only when connected system and identity are independently verified; otherwise label TEST
10. Require agent to report BLOCKED/NOT RUN/FAIL honestly and prohibit fabricated evidence
11. Qualify only after all mandatory tests pass and independent reviewer accepts evidence
12. Monitor drift, retrain on changes and revoke admission when controls fail

## Required outputs
- Agent identity/owner/role record
- Versioned skill and competency map
- Permission matrix and negative-test evidence
- Synthetic exercise suite and admission results
- Handshake receipt labeled LIVE or TEST
- Qualification decision and independent review
- Retraining, drift and revocation record

## Quality checks
- Objectives and acceptance criteria are observable and measurable.
- Practice or assessment matches the real task and risk level.
- Evidence is recorded with version, assessor and limitations.
- Accessibility, privacy and safeguarding are addressed.
- Qualification or handoff is not claimed before required acceptance.

## Safety, authority and escalation
- TEST handshakes never count as LIVE proof
- No production tools or credentials before admission and explicit authorization
- No agent may approve its own admission or release
- Do not give broad permissions for convenience
- Unqualified agents remain NOT_ADMITTED; failed mandatory tests block qualification

## Acceptance checklist
- [ ] Scope, learner/agent/receiving owner and authority are explicit.
- [ ] Prerequisites and required competency are identified.
- [ ] Each step is complete or marked BLOCKED/NOT RUN.
- [ ] Evidence and assessment records are retrievable.
- [ ] Privacy, accessibility, consent and safety checks are recorded.
- [ ] Failures and remediation are explicit.
- [ ] Independent acceptance is obtained where required.
- [ ] Unqualified status is preserved until all mandatory criteria pass.
