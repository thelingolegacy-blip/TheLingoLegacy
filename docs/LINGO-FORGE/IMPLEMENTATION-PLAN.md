# LINGO Forge — Implementation & Department Loading Plan

## Delivery status

This plan separates the documented blueprint from operational implementation. All tasks begin as **NOT STARTED** unless an execution record proves otherwise. Current known blockers are retained; no status is promoted by documentation alone.

## Wave 0 — Preserve and baseline
- [ ] Freeze and record canonical repository, branch and commit SHAs.
- [ ] Inventory Core, Web and Enterprise repositories, open PRs, workflows and environments.
- [ ] Snapshot current branch rules, rulesets, runner groups and access posture where permissions allow.
- [ ] Inventory Cloudflare, Firebase, Supabase, Stripe and artifact storage without mutation.
- [ ] Register existing blockers and known startup-failure run IDs.
- **Exit:** baseline snapshot with evidence links, unknowns and owner.

## Wave 1 — Forge documentation and governance
- [x] Define Forge mission and system boundaries.
- [x] Define 15 department charters and role slots.
- [x] Define reference architecture and system-of-record rules.
- [x] Define standard workflows and release gates.
- [x] Define RACI, evidence schema and fail-closed governance.
- [x] Define operational runbooks and loading procedure.
- [ ] Review and accept documentation PR independently.
- **Exit:** reviewed and merged docs with no conflicting policy.

## Wave 2 — Work management and department loading
- [ ] Create Forge portfolio workspace and department boards.
- [ ] Create standard columns: owner, status, priority, product, environment, due date, dependency, risk, acceptance, evidence URL.
- [ ] Load department charters, backlogs, service metrics and escalation routes.
- [ ] Assign accountable leads and deputies using verified account identities.
- [ ] Connect GitHub repositories and PR/issue references.
- [ ] Load only approved agents and skills; scope each to relevant boards and tools.
- [ ] Validate access boundaries and audit trails.
- **Exit:** every department has owner, board, backlog, workflow, metrics and access review.

## Wave 3 — Engineering control plane
- [ ] Implement Forge project registry and department registry.
- [ ] Implement work intake and routing API.
- [ ] Implement evidence registry with immutable artifact references.
- [ ] Implement environment registry and integration inventory.
- [ ] Implement approval and decision record service.
- [ ] Implement audit event capture and correlation IDs.
- [ ] Implement status dashboard bound to source records.
- **Exit:** read-only end-to-end status trace from requirement to commit, run, artifact and acceptance.

## Wave 4 — CI admission and reproducible builds
- [ ] Diagnose GitHub Actions startup failure at admission layer.
- [ ] Restore safe, observable GitHub-hosted baseline validation where allowed.
- [ ] Preserve and validate canonical G02 runner labels and admission policy.
- [ ] Capture positive runner/job/step/log/artifact evidence.
- [ ] Add deterministic build matrix for web, mobile, games and backend.
- [ ] Add SBOM, artifact digest and provenance.
- [ ] Add retention and artifact retrieval checks.
- **Exit:** exact-commit CI execution with retrievable evidence; G02 acceptance only after its full contract passes.

## Wave 5 — Product stack integrations
- [ ] Web: compile, unit, component, E2E, accessibility and performance budgets.
- [ ] Mobile: Flutter analyze/test/build, Firebase environment verification, device matrix.
- [ ] Games: deterministic logic, save-state, input, performance and content tests.
- [ ] AI: tool gateway, eval harness, prompt registry, red-team and cost telemetry.
- [ ] Backend: OpenAPI, auth/RBAC, contract tests, migration rehearsal and ledger invariants.
- [ ] Cloud: isolated preview/staging deployment and rollback evidence.
- **Exit:** each product has its own reproducible build and independent acceptance packet.

## Wave 6 — Security, privacy and reliability
- [ ] Threat model control plane, adapters, agents and data flows.
- [ ] Validate SAAAE/LINGO ID enforcement at server boundaries.
- [ ] Implement secret scanning, dependency/SBOM, SAST and IaC checks.
- [ ] Validate MFA and least-privilege access.
- [ ] Establish backup/restore and recovery tests.
- [ ] Add logs, metrics, traces, alert ownership and incident runbooks.
- **Exit:** security sign-off and operational readiness evidence.

## Wave 7 — Acceptance and controlled release readiness
- [ ] Independent QA verifies every acceptance criterion.
- [ ] Security reviewer closes release-blocking findings.
- [ ] Release manager assembles source-to-artifact provenance packet.
- [ ] Validate rollback/LKG and staging smoke tests.
- [ ] Obtain separate human authorization for any production action.
- **Exit:** accepted release candidate; production remains held until authorized.

## Department loading checklist

| Department | Charter | Lead | Board | Backlog | Runbooks | Metrics | Access review |
|---|---|---|---|---|---|---|---|
| LF-01 Governance | Defined | Pending | Pending | Pending | Defined | Pending | Pending |
| LF-02 Product/Design | Defined | Pending | Pending | Pending | Defined | Pending | Pending |
| LF-03 Core/DevEx | Defined | Pending | Pending | Pending | Defined | Pending | Pending |
| LF-04 Web | Defined | Pending | Pending | Pending | Defined | Pending | Pending |
| LF-05 Mobile | Defined | Pending | Pending | Pending | Defined | Pending | Pending |
| LF-06 Games | Defined | Pending | Pending | Pending | Defined | Pending | Pending |
| LF-07 AI/Automation | Defined | Pending | Pending | Pending | Defined | Pending | Pending |
| LF-08 Backend/Data | Defined | Pending | Pending | Pending | Defined | Pending | Pending |
| LF-09 Infrastructure/CI | Defined | Pending | Pending | Pending | Defined | Pending | Pending |
| LF-10 Security/Trust | Defined | Pending | Pending | Pending | Defined | Pending | Pending |
| LF-11 QA/Acceptance | Defined | Pending | Pending | Pending | Defined | Pending | Pending |
| LF-12 Release/Ops | Defined | Pending | Pending | Pending | Defined | Pending | Pending |
| LF-13 Documentation | Defined | Pending | Pending | Pending | Defined | Pending | Pending |
| LF-14 Creative/Media | Defined | Pending | Pending | Pending | Defined | Pending | Pending |
| LF-15 Finance/Vendor | Defined | Pending | Pending | Pending | Defined | Pending | Pending |

## Completion definition

LINGO Forge is operational only when:
1. The control plane is deployed in an approved environment.
2. Departments are provisioned with verified owners, boards, permissions and real backlogs.
3. Build runners execute reproducible jobs and publish retrievable artifacts.
4. Product pipelines pass their own test matrices.
5. Evidence is correlated from requirement through source, execution, artifact and independent acceptance.
6. Security, privacy, accessibility, cost and recovery controls are verified.
7. Release authority remains separate and production promotion is explicitly approved.

A completed checklist item must link to execution evidence. The unchecked items above remain open until proven.
