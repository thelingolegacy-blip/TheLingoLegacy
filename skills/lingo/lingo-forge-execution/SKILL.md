---
name: lingo-forge-execution
description: "Invoke when build, test, automation, CI orchestration, runner/worker admission, artifact production, release execution or engineering environment lifecycle is required."
---

# LINGOforge Execution

## Mission
Operate the canonical LINGOforge engineering execution lifecycle with isolated workers, admitted identities, reproducible runs, immutable evidence and controlled release handoffs.

## Trigger
Invoke when build, test, automation, CI orchestration, runner/worker admission, artifact production, release execution or engineering environment lifecycle is required.

## Inputs
- Approved work order, exact repository/ref/SHA and scope
- LINGOforge control-plane/worker inventory, host identity and admission state
- Pinned execution image digest, toolchain versions and resource limits
- Environment isolation, network policy, secrets references and permissions
- Test/build commands, acceptance criteria, expected artifacts and timeouts
- Run authorization, evidence retention, reviewer and rollback requirements

## Operating workflow
1. Confirm LINGOforge is the designated execution platform and inspect current host/worker inventory before scheduling work
2. Verify host identity, isolation boundary, operating system/architecture, worker lifecycle and admission status
3. Validate pinned immutable image digest, toolchain versions, dependency locks and reproducible build inputs
4. Verify worker identity, labels, scope, least-privilege permissions, network egress policy and secret references
5. Resolve the exact work order, repository, branch/ref, full commit SHA and permitted command set
6. Create an isolated run with unique run/job/step identifiers, resource limits, timeout and no production credentials by default
7. Execute build/test stages without skipped steps or undocumented interventions; preserve stdout/stderr and exit codes
8. Collect artifacts, manifests, checksums, SBOM/provenance and environment metadata tied to the exact SHA/run
9. Repeat clean runs where reproducibility is required and compare outputs against defined determinism tolerances
10. Verify evidence retrieval and retention from an independent reviewer perspective
11. Stop and quarantine worker on identity mismatch, isolation breach, secret exposure, unexplained drift or evidence loss
12. Hand off evidence and candidate artifacts for independent acceptance; release only after separate human authorization

## Required outputs
- Host/worker inventory and admission evidence
- Pinned image/toolchain and execution policy manifest
- Run plan with SHA, environment, permissions and limits
- Run/job/step IDs, logs, exit codes and intervention record
- Artifact manifest with SHA-256, SBOM/provenance and checksums
- Reproducibility comparison across clean runs
- Worker quarantine/incident record where needed
- Independent acceptance handoff and release authorization package

## Quality checks
- Execution occurs only on admitted LINGOforge infrastructure
- Worker and host identity are verifiable and isolated
- Image digest and toolchain are immutable/pinned
- Every step, exit code and artifact is retrievable and SHA-correlated
- No unapproved credentials or production access are present
- Reproducibility and independent evidence retrieval are verified

## Safety, authority and escalation
- GitHub is source control/review only; GitHub-hosted runners and AppDeploy are not execution foundations
- Never fabricate run IDs, logs, artifacts, checksums, successful jobs or test outcomes
- No host provisioning, provider spend, runner registration, R2 enablement or secret changes without exact approval
- Do not use Cloudflare Workers or unrelated staging services as substitutes for an admitted Linux/Docker Forge host
- G02 remains FAIL/UNVERIFIED until exact host/runner admission and sentinel evidence; G03/G04/G05 remain locked until their own predicates pass
- No production credentials, production mutations or release-hold removal through this skill
- Stop on isolation failure, worker identity mismatch, missing logs/artifacts or unexplained execution drift

## Acceptance checklist
- [ ] Exact resource, environment, owner and authority are explicit.
- [ ] Primary evidence and versions are recorded before changes.
- [ ] Each workflow step is completed or marked BLOCKED/NOT RUN.
- [ ] Outputs are retrievable, versioned and evidence-linked.
- [ ] Security, privacy, data integrity and operational safety checks are recorded.
- [ ] Risks, stop conditions and rollback are explicit.
- [ ] Human authorization precedes protected changes or spend.
- [ ] No protected gate or LINGOforge authority boundary is bypassed.
