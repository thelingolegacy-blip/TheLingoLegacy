# LINGO LIQUIDATORS — Specialist Worker Pool and Workload Sharding v1

**Status:** proposed implementation contract; non-production
**Repository:** `thelingolegacy-blip/TheLingoLegacy`
**Base:** `feat/lingo-ecosystem-playground-prototype-20261212`
**Branch:** `feat/liquidators-worker-pool-sharding-20261212`
**Governing sequence:** Preserve → Decompose → Assign → Execute → Verify → Accept → Authorize → Release

## 1. Objective

Expand LINGO LIQUIDATORS with more specialist workers and reduce the amount of work assigned to each worker or CI workflow. The objective is bounded ownership, lower task complexity, fewer unrelated checks per workflow, and evidence that can be reviewed independently.

This is an orchestration and workload design increment. It does not create GitHub-hosted runner capacity, bypass GitHub job admission, authorize paid runners, or change production infrastructure.

## 2. Command structure

- **Eliza — Orchestrator / Dispatcher:** owns intake, dependency mapping, queue balancing, assignment, conflict detection and status roll-up. Eliza does not independently accept its own work.
- **Supervisors:** enforce scope, priority, dependency and stop conditions; resolve blocked work; prevent duplicate assignments.
- **Workers:** execute one bounded work package in one declared domain.
- **Hosts:** provide isolated, least-privilege execution environments. A host is infrastructure, not an autonomous authority.
- **Bots:** perform deterministic, repeatable automation under a reviewed contract.

Existing Liquidators (including Leona, Lindsay, London and Dusse) remain in the roster. The specialists below expand the pool; names are role identifiers, not claims that independent runtime agents or infrastructure have already been provisioned.

## 3. Expanded specialist worker roster

| Worker ID | Specialism | Bounded responsibility | Output / acceptance evidence |
|---|---|---|---|
| LIQ-INTAKE | Intake & triage | Convert one request into a small, testable work item; identify owner, dependencies and risk | Work ticket with scope, acceptance checks and stop conditions |
| LIQ-SCOUT | Repository scout | Read-only discovery of relevant files, workflows, ownership and current state | File/line map, exact refs and observed facts |
| LIQ-ARCH | Architecture | Define one interface, contract or component boundary at a time | Decision record, schema or interface contract |
| LIQ-UI | Frontend | Implement one isolated UI surface or interaction | Focused patch plus UI-level checks |
| LIQ-API | Backend & services | Implement one API/service boundary with explicit input/output and authorization | Focused patch, contract tests and failure behavior |
| LIQ-DATA | Data & persistence | Own one schema, migration or data-access unit | Migration plan, compatibility notes and tests |
| LIQ-TEST | Test engineering | Add or run one focused test layer; never infer execution from source presence | Test command, exact SHA, run output and result |
| LIQ-SEC | Security & privacy | Review one trust boundary, permission set or data flow | Threat notes, negative tests and remediation evidence |
| LIQ-INTEGRATE | Integrations | Connect one provider through a typed adapter, starting read-only | Adapter contract, environment identity and provider-derived health |
| LIQ-ACCESS | Accessibility & quality | Review one experience against keyboard, screen-reader, contrast, motion and responsive criteria | Checklist with reproducible findings |
| LIQ-EVIDENCE | Evidence & provenance | Collect exact commit, workflow, job, steps, logs, artifacts and checksums | Traceable evidence manifest; no self-acceptance |
| LIQ-COST | Cost & capacity | Inspect usage and capacity evidence; propose bounded cost controls | Cost estimate and approval gate; cannot purchase or upgrade |
| LIQ-DOCS | Documentation | Update one bounded guide or decision record aligned with implementation | Documentation diff and link to source evidence |
| LIQ-RELEASE-GUARD | Release boundary | Check hold conditions, rollback evidence and authorization prerequisites | Independent go/no-go record; cannot authorize release |

## 4. Work package limits

Every assignment must declare:

1. One outcome and one accountable worker.
2. One primary domain; cross-domain work is decomposed into linked packages.
3. A target of 1–3 files changed per package. Larger changes require explicit decomposition or a written exception.
4. One acceptance criterion set, one test command or review method, and one evidence location.
5. Dependencies and blockers before execution.
6. Read/write scope and prohibited actions.
7. A time/effort estimate and a stop condition.

Workers must not edit the same files concurrently. Eliza serializes conflicting changes and assigns integration only after the contributing packages are ready. A worker may return BLOCKED with evidence; it must not expand its own scope to bypass a dependency.

## 5. Queue lanes

Use independent queues so unrelated work does not wait behind a large cross-cutting task:

- **Q0 — Safety / release boundary:** hold checks, permissions, secrets exposure and rollback prerequisites. Highest priority; read-only unless a separately approved change exists.
- **Q1 — Source discovery:** repository maps, ownership, dependency and workflow inventory. Read-only.
- **Q2 — Product surfaces:** UI, mobile, experience manifests and accessibility, each as separate packages.
- **Q3 — Services and data:** API, identity, persistence and provider adapters, separated by trust boundary.
- **Q4 — Verification:** unit/contract, static validation, security/privacy and browser/device checks. Small focused suites.
- **Q5 — Evidence and documentation:** provenance, acceptance records and operator guides.
- **Q6 — Capacity / cost:** runner admission, billing evidence and capacity options. No purchases or plan changes without explicit approval.

The dispatcher balances queue depth and dependency readiness, not merely the number of workers. Do not start work whose required environment or dependency is unavailable.

## 6. CI workflow sharding

After GitHub runner admission is restored, partition CI by responsibility and changed paths. Each workflow should be short, deterministic, least-privilege and independently interpretable.

| CI lane | Trigger scope | Work performed | Explicit exclusions |
|---|---|---|---|
| ci-source-policy | workflow files, manifests, policy docs | YAML/schema/policy/static checks | No build, deploy or secrets |
| ci-unit-contract | source and test files for one package | Focused unit and contract tests | No unrelated repository-wide suites |
| ci-web-static | web UI and static assets | HTML/CSS/JS lint and static checks | No production publishing |
| ci-api-contract | API/service package paths | API contract and mock-adapter tests | No production credentials |
| ci-security-static | auth, permissions, dependency and policy paths | Static security checks and negative tests | No privileged execution |
| ci-accessibility | UI and component paths | Automated accessibility and responsive smoke checks | No device signing or store submission |
| ci-evidence-manifest | successful lane outputs | Collect run/job/step/artifact/checksum references | Does not independently accept or release |

Implementation rules:
- Prefer path filters and focused commands; do not duplicate the same full test suite across workflows.
- Use `ubuntu-latest` standard GitHub-hosted runners for the initial non-production checks only.
- Keep permissions minimal (normally `contents: read`; use `contents: none` when checkout is unnecessary).
- Pin third-party actions to reviewed immutable SHAs when actions are needed.
- Use concurrency groups to cancel superseded branch checks where safe.
- Keep artifacts small, bounded-retention and free of secrets or personal data.
- Make the final aggregate check depend on required lane results; missing/skipped required evidence is not a pass.
- Do not fan out more jobs than the account's verified concurrency capacity. Begin with a small number of lanes and increase only after measured admission and queue data support it.
- Do not add paid larger runners as a workaround for a pre-assignment admission failure.

## 7. Runner admission and capacity controls

The previous hosted-runner probe showed `runner_id: 0`, no runner name, no steps, no logs and no artifacts. That is evidence that the job did not reach execution; it is not proof of an application test failure or proof that billing caused the rejection.

Therefore:
- Keep the isolated hosted-runner probe as the smallest admission diagnostic.
- Do not repeatedly rerun it while the same pre-assignment failure persists.
- Have the account owner inspect GitHub Billing & Licensing and any Actions budget hard stop, then ask GitHub Support to diagnose the exact run/job.
- Public-repository standard GitHub-hosted runner use should not be treated as a reason to buy a larger runner.
- Any future CI-only organization or paid capacity is a separate proposal requiring explicit approval, separate billing and a hard spending stop.
- Keep the self-hosted G02/Sentinel path quarantined and disabled. This design does not enable it or create a replacement privileged runner.

## 8. Independent acceptance and authority

Worker completion is not acceptance. The following states remain distinct:

- `ASSIGNED`: scope and owner recorded.
- `IMPLEMENTED`: source change exists.
- `EXECUTED`: the declared check actually ran.
- `VERIFIED`: exact-SHA evidence is reproducible.
- `ACCEPTED`: independent reviewer approves the result.
- `AUTHORIZED`: owner grants the relevant permission.
- `RELEASED`: controlled release and post-release checks complete.

LIQ-EVIDENCE can collect evidence but cannot accept its own work. LIQ-RELEASE-GUARD can report readiness or blockers but cannot grant owner authorization.

## 9. Initial rollout

1. Publish the roster and work-package contract.
2. Start with read-only intake, repository scouting, workflow inventory and test mapping.
3. Split one oversized workflow into two or more path-scoped checks only after mapping its existing assertions and dependencies.
4. Validate each lane locally or in an approved isolated environment before enabling it on pull requests.
5. Restore runner admission with GitHub Support/account-owner evidence before expanding hosted CI concurrency.
6. Measure queue wait, runner assignment rate, execution duration, failure rate and duplicated work.
7. Add or rebalance workers only when queue data identifies a real bottleneck.
8. Keep the playground PR draft and production PROTECTED HOLD until exact-SHA verification and independent acceptance are complete.

## 10. Non-goals and safety boundary

This increment does not provision autonomous agent infrastructure, create accounts, add GitHub users, transfer repositories, change billing, buy runner minutes, configure secrets, alter branch protection, deploy code, change DNS/Workers/routes, touch payments, or enable G02. It is a source-level operating contract for controlled expansion.
