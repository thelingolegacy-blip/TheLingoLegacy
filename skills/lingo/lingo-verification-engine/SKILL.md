---
name: lingo-verification-engine
description: "Invoke for requirement verification, acceptance testing, regression suites, evidence mapping, test plans or formal verification verdicts."
---

# LINGO Verification Engine

## Mission
Translate requirements into reproducible tests and evidence-linked verdicts, distinguishing not-run, blocked, failed and passed states.

## Trigger
Invoke for requirement verification, acceptance testing, regression suites, evidence mapping, test plans or formal verification verdicts.

## Inputs
- Authorized scope, owner, source versions and environment
- Applicable criteria, permissions, evidence and risk constraints
- Expected outputs, acceptance thresholds and review authority

## Operating workflow
1. Normalize requirements into uniquely identified, testable assertions
2. Map each assertion to one or more positive, negative, boundary and regression cases
3. Define fixtures, preconditions, expected results and cleanup for each test
4. Verify target SHA, environment, runner admission and pinned toolchain before execution
5. Reject execution if authority, isolation, data safety or environment identity is unverified
6. Execute through canonical LINGOforge and capture every step, exit code and artifact
7. Classify each result as PASS, FAIL, BLOCKED, NOT RUN or INCONCLUSIVE with reason
8. Bind evidence to requirement ID, exact SHA, run/job/step, environment and artifact hash
9. Check test flakiness, skipped steps, retries, coverage gaps and false-positive risk
10. Request independent review of critical controls and evidence authenticity
11. Publish verdict matrix with unresolved gaps and explicit acceptance boundary

## Required outputs
- Requirement-to-test traceability matrix
- Test plan and versioned fixtures
- Runner/environment/toolchain admission receipt
- Execution logs, exit codes and artifact hashes
- Per-requirement verdict matrix
- Coverage, flakiness and evidence-gap report
- Independent review and acceptance packet

## Quality checks
- Evidence is authentic, complete, current and traceable.
- Exact versions, identities and environment are recorded.
- Limitations and unverified states are explicit.
- Findings are reproducible and severity is justified.
- Independent review is used where required.

## Safety, authority and escalation
- Never label unexecuted or blocked tests PASS
- Do not infer runtime health from static checks or resource presence
- No production test/mutation without exact authorization
- LINGOforge is canonical execution; GitHub-hosted runners and AppDeploy excluded
- Verification does not grant release authority or change gate state

## Acceptance checklist
- [ ] Scope, owner and authority are explicit.
- [ ] Exact source versions and environment are pinned.
- [ ] Each step is completed or marked BLOCKED/NOT RUN.
- [ ] Required evidence is retrievable and integrity checked.
- [ ] Security, privacy, rights and retention checks are recorded.
- [ ] Exceptions, risks and stop conditions are explicit.
- [ ] Independent acceptance is recorded where required.
- [ ] No protected gate or release authority is bypassed.
