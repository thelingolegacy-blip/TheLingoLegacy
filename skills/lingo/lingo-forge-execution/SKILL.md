---
name: lingo-forge-execution
description: "Invoke for LINGOforge worker admission, build/test execution, runner lifecycle, sandboxing, artifact capture or execution evidence review."
---

# LINGOforge Execution

## Mission
Admit, isolate and execute reproducible engineering jobs with controlled workers, pinned toolchains, evidence capture and lifecycle governance.

## Trigger
Invoke for LINGOforge worker admission, build/test execution, runner lifecycle, sandboxing, artifact capture or execution evidence review.

## Inputs
- Approved job request, repository/ref/SHA and task scope
- Worker identity, host isolation profile and admission evidence
- Pinned immutable container/toolchain image digests
- Resource quotas, network policy, secrets scope and data classification
- Test/build commands, expected artifacts and acceptance criteria
- Human approval, audit requirements and cleanup policy

## Operating workflow
1. Verify request authority, repository, exact SHA, environment and permitted job actions
2. Confirm LINGOforge worker/host identity, isolation and admission status; reject unknown or GitHub-hosted runners
3. Verify immutable image digest, toolchain versions, resource quotas and network egress policy
4. Mount only approved source and scoped ephemeral credentials; prohibit ambient secrets
5. Create unique run/job/step IDs and capture start state, host identity and image digest
6. Execute declared steps without silent skips, manual intervention or unrecorded substitutions
7. Capture stdout/stderr, exit codes, timing, environment manifest and test results
8. Hash all artifacts and bind them to exact SHA, run/job/step IDs and environment
9. Destroy ephemeral credentials and workspace; verify cleanup and worker health
10. Repeat required reproducibility runs against same SHA/image when gate demands
11. Publish signed/retrievable evidence bundle for independent acceptance; do not self-accept

## Required outputs
- Admission and worker identity receipt
- Pinned image/toolchain manifest
- Run/job/step execution record
- Complete logs and exit-code map
- Artifact manifest with SHA-256
- Cleanup/credential destruction receipt
- Reproducibility and independent review packet

## Quality checks
- Worker identity and isolation are independently verified
- No unpinned images or mutable toolchains
- Every declared step has an execution record
- Artifacts are hashed and bound to exact source SHA
- No hidden skip, intervention or external runner substitution
- Cleanup and evidence retrieval are verified

## Safety, authority and escalation
- LINGOforge is sole canonical execution platform
- GitHub is source control/review only; GitHub-hosted runners and AppDeploy are excluded
- Do not provision host, register runner, enable paid storage or incur charges without exact approval
- G02 remains FAIL/UNVERIFIED until all required evidence and independent acceptance exist
- No production deploy/release or gate transition through execution alone

## Acceptance checklist
- [ ] Scope, owner and environment are explicit.
- [ ] Authoritative sources and exact versions are pinned.
- [ ] Every step is completed or marked BLOCKED/NOT RUN.
- [ ] Outputs and evidence are versioned and retrievable.
- [ ] Security, privacy and reliability checks are recorded.
- [ ] Risks, stop conditions and rollback are explicit.
- [ ] Human approval exists before protected mutation or spend.
- [ ] LINGOforge execution authority and release gates are preserved.
