# LINGOforge — Master Completion, Activation & Evidence Blueprint

**Document status:** EXECUTION BLUEPRINT / CONTROLLED NON-PRODUCTION WORK  
**Program owner:** THE LINGO LEGACY  
**Coordinator:** Eliza (orchestration role; no implicit privileged access)  
**Evidence policy:** OBSERVED ≠ PROVEN ≠ ACCEPTED ≠ AUTHORIZED  
**Release posture:** PROTECTED HOLD until the separate G02 gate is independently accepted and explicitly authorized.

## 1. Executive objective

Complete LINGOforge as the governed engineering and operations control plane for the LINGO portfolio. The objective is not to create another dashboard or another planning document. It is to make each engineering task traceable from intake through scoped execution, verification, immutable evidence, independent acceptance, and separately authorized release.

The system must:
- identify blockers and classify their actual failure domain;
- preserve source, history, configuration, and rollback options before repair;
- assign only least-privilege, bounded work to LINGO LIQUIDATORS;
- run safe work in isolated, disposable, non-production environments;
- correlate Sentinel events, workflow runs, job/runner state, telemetry, test results, and evidence artifacts;
- reject missing, stale, mismatched, unsigned, or TEST-only evidence as proof of live operation;
- keep human authorization separate from technical acceptance;
- never infer production permission from a passing test, green dashboard, merged PR, or agent recommendation.

## 2. Non-negotiable governance

### 2.1 Lifecycle
1. **Preserve** — snapshot exact source/ref/configuration; record hashes and rollback point.
2. **Diagnose** — classify the failure domain using observable evidence; record unknowns.
3. **Plan** — define one bounded repair, owner, permissions, cost ceiling, test plan, rollback.
4. **Repair** — execute only in the approved isolated scope; no production side effects.
5. **Verify** — run exact-head tests and independent checks; capture raw logs and artifacts.
6. **Accept** — independent reviewer checks evidence integrity, scope, tests, and policy.
7. **Authorize** — designated human decision for any protected or production action.
8. **Release** — execute only the specifically authorized deployment/change with monitoring and rollback.

No stage may silently imply the next stage.

### 2.2 Role separation
- **Eliza / Orchestrator:** intake, dependency graph, assignment, correlation, status synthesis. No self-approval.
- **Bots:** static analysis, inventory, read-only scans, schema checks, deterministic validation.
- **Workers:** bounded implementation/test tasks in isolated workspaces; no secret access by default.
- **Hosts:** disposable execution environments; no host mounts, provider credentials, or broad network egress.
- **Supervisors:** review task boundaries, policy compliance, evidence completeness, and rollback readiness.
- **Independent Acceptor:** must not be the repair author or the same agent identity that executed the task.
- **Human Authorizer:** retains decisions for protected settings, credentials, production, money movement, legal filings, and release.

Role names are workflow labels, not created identities or granted permissions.

### 2.3 Default-deny policy
Default deny for secrets, production environments, runner registration, privileged workflow dispatch, repository/org settings, branch protection changes, merge/force-push, DNS/routes, production Workers, database migrations/writes, authentication policy changes, payments, cashout, real-value rewards, spending, public publishing, legal filings, destructive operations, and external network egress. A task may be elevated only through the relevant separately documented approval and control process.

## 3. Architecture and control-plane components

| Component | Responsibility | Required output |
|---|---|---|
| Intake Registry | Normalize blocker, source, impact, owner, dependencies | Task envelope |
| Dependency Planner | Build DAG; detect cycles and prerequisites | Ordered work graph |
| Eliza Orchestrator | Route bounded work; coordinate parallel tasks | Assignment and correlation record |
| LINGO LIQUIDATORS | Bots / Workers / Hosts / Supervisors | Scoped execution transcript |
| Policy Gate | Validate actor, scope, permissions, cost, environment | ALLOW or DENY decision with reason |
| Execution Host | Disposable non-production runtime | Host identity, isolation and teardown record |
| Sentinel | Detect state transitions, anomalies, policy violations | Structured event stream |
| Telemetry Collector | Metrics, traces, logs, timestamps | Correlated telemetry bundle |
| Evidence Vault | Immutable manifests, artifacts, hashes, provenance | Evidence package |
| Independent Acceptor | Validate proof and acceptance criteria | Signed acceptance record |
| Release Controller | Require human authorization and rollback | Release record or explicit HOLD |

## 4. Correlation and telemetry contract

Every task, workflow, job, Sentinel event, trace, log bundle, and artifact must be joinable through stable identifiers.

Required correlation fields:
- `event_id`: unique event identifier;
- `correlation_id`: end-to-end task/workstream identifier;
- `causation_id`: prior event that caused this event, when applicable;
- `trace_id` and `span_id`: distributed trace identifiers;
- `task_id`, `workstream_id`, `agent_id`, `agent_role`;
- `repository`, `ref`, full `commit_sha`;
- `workflow_id`, `run_id`, `run_attempt`, `job_id`, `runner_id`, `runner_name`;
- `environment`: TEST, STAGING, or PRODUCTION;
- `evidence_class`: SIMULATED, TEST, STAGING, or LIVE;
- UTC `occurred_at`, `observed_at`, and ingestion timestamp;
- `state`, `severity`, `failure_domain`, `policy_decision`;
- artifact references with SHA-256, size, media type, producer, and retention metadata.

Never store secrets, access tokens, passwords, private keys, full payment data, or unnecessary personal data in telemetry. Redact before persistence.

### 4.1 Minimum metrics
- task queue depth and oldest queue age;
- dispatch allow/deny counts by policy reason;
- workflow admission success/failure;
- time to runner assignment;
- runner identity, availability, heartbeat interval, lease expiry;
- job start latency, step completion, timeout and cancellation rates;
- test counts and pass/fail/skip totals;
- artifact creation, upload, retrieval, checksum verification and retention;
- evidence completeness and age;
- Sentinel alert count by severity and failure domain;
- rollback rehearsal result and time to restore;
- acceptance latency and rejection reason.

A metric without source, time window, environment, and coverage is not an operational fact.

## 5. Sentinel state model

| State | Meaning | Required response |
|---|---|---|
| GREEN | All applicable controls and evidence pass for the declared scope | Continue only to the next authorized gate |
| AMBER | Incomplete, stale, partial, or degraded evidence; no confirmed unsafe action | Hold dependent work; collect missing proof |
| RED | Confirmed failure, policy violation, integrity mismatch, or unsafe state | Fail closed; stop dependent execution; preserve evidence |
| UNKNOWN | Signal absent, collector unavailable, or state not observed | Treat as not proven; never infer GREEN |

Sentinel must classify at least:
- workflow admission / scheduler failure;
- runner allocation / identity failure;
- checkout / source mismatch;
- test or build failure;
- policy denial;
- telemetry loss or clock skew;
- artifact missing / corrupt / checksum mismatch;
- environment mismatch (TEST presented as LIVE);
- stale or replayed evidence;
- rollback unavailable;
- release attempted without authorization.

An absent runner, empty steps array, or zero artifact count is not a test pass. A job marked failed before a runner starts must be classified as pre-execution/admission or runner-allocation failure unless stronger evidence identifies the precise cause.

## 6. Evidence package and acceptance rules

Every completed task must produce an evidence manifest containing:
1. task envelope and approved scope;
2. source repository, exact full commit SHA, branch/ref and diff;
3. policy decision and actor/role;
4. workflow ID, run ID, attempt, job ID, runner ID/name and environment;
5. step-level logs with timestamps and exit codes;
6. test/build commands, versions, counts, results, skips and known limitations;
7. artifacts, byte sizes, SHA-256 checksums, content types and retention location;
8. Sentinel events and correlated trace/log identifiers;
9. rollback point, procedure, and rehearsal result where applicable;
10. independent reviewer identity, decision, timestamp and rationale;
11. explicit evidence class and whether the record is real live evidence;
12. release authorization reference, if a later release is approved.

Acceptance rejects:
- TEST evidence presented as LIVE;
- missing or abbreviated commit SHA;
- run/job not tied to the exact reviewed commit;
- missing runner identity or step logs where execution is claimed;
- missing, inaccessible, expired, or checksum-mismatched artifacts;
- self-review or missing independent reviewer;
- unresolved critical/high findings;
- missing rollback plan for a change that can affect a live service;
- unbounded cost, permissions, network access, or execution duration;
- claims of live operation supported only by mocks, screenshots, dashboards, or a successful preview.

## 7. Program phases, waves and sprint backlog

Sprint identifiers below define execution order, not a promise of calendar completion. A sprint closes only when its exit criteria and evidence are recorded.

### Phase 0 — Preserve and baseline
**Wave 0A / Sprint F0.1**
- Inventory repositories, branches, open PRs, workflows, environments, secrets references (names only), providers, data stores, deployment surfaces, and current holds.
- Snapshot exact refs, configuration and source artifacts; calculate hashes.
- Reconcile #575, #597, #601, #612 and the active blocker records.
- Establish one blocker ledger with severity, failure domain, dependencies, owner, age, next evidence, and exit criterion.

**Exit:** signed baseline snapshot; no destructive changes; unresolved facts explicitly UNKNOWN.

### Phase 1 — CI admission and execution recovery
**Wave 1A / Sprint F1.1**
- Establish a minimal read-only GitHub-hosted `ubuntu-latest` smoke workflow on a controlled branch.
- Capture workflow ID, run ID, job ID, runner ID/name, step logs, timestamps, and a retained artifact with checksum.
- Diagnose why current workflows terminate before a runner is assigned; inspect repository/org Actions policy, billing/usage, workflow identity, concurrency, and runner service state through authorized administrator channels.
- Do not activate the quarantined self-hosted G02 runner.

**Wave 1B / Sprint F1.2**
- Run exact-head CI on a controlled non-production commit.
- Validate checkout provenance, Node/Python toolchains, workflow safety, and test execution.
- Separate pre-job failures from source-test failures.
- Add evidence retention and checksum verification only after the chosen mechanism is reviewed for least privilege.

**Exit:** repeatable hosted jobs with real runner identities, step logs, inspectable artifacts, exact-head provenance, and independent review. This is CI readiness, not G02 acceptance.

### Phase 2 — Sentinel, correlation and observability
**Wave 2A / Sprint F2.1**
- Implement event envelope and correlation IDs across task, workflow, job, host, telemetry, and evidence.
- Define event taxonomy, severity, state transitions, UTC clock policy, redaction, retention and access controls.
- Add schema validation and replay/staleness detection.

**Wave 2B / Sprint F2.2**
- Add dashboards and alerts for admission, runner assignment, heartbeat, leases, execution, tests, artifacts, integrity, and rollback.
- Test missing telemetry, duplicate events, out-of-order events, clock skew, and stale evidence.
- Verify that UNKNOWN/AMBER/RED fail closed.

**Exit:** synthetic tests prove correlation and alert logic; production telemetry is not claimed until an approved live source is actually connected and verified.

### Phase 3 — Isolated execution and repair safety
**Wave 3A / Sprint F3.1**
- Define disposable host image, no host mounts, no provider credentials, deny-by-default egress, resource ceilings, bounded runtime, and teardown.
- Record host identity, image digest, policy, network policy, and teardown proof.
- Add deterministic task envelopes, leases, heartbeat, idempotency, and cancellation.

**Wave 3B / Sprint F3.2**
- Run non-production repair exercises for a known safe fixture.
- Test timeout, crash, cancellation, retry, lease expiry, credential absence, and teardown.
- Verify that agents cannot self-accept or release.

**Exit:** isolation and teardown independently demonstrated; no privileged runtime or production access inferred.

### Phase 4 — Product and platform acceptance
**Wave 4A / Sprint F4.1**
- Reconcile each portfolio realm to a product acceptance record: purpose, owner, repo/ref, UX, API, data, security, accessibility, test evidence, telemetry, support, rollback and operational status.
- Keep the 14-realm registry distinct from product acceptance; a registry entry is not a working product.

**Wave 4B / Sprint F4.2**
- Web and mobile: build/test matrices, browser/device QA, accessibility, authentication, offline/online behavior, crash and performance evidence.
- CORE V2 and APIs: contract tests, versioning, auth, rate limits, audit trails, idempotency, data minimization and rollback.
- Identity and wallet: threat model, custody boundaries, ledger reconciliation, permissions and negative tests; no value movement or live wallet activation.
- Data integrations: source coverage, consent, schema drift, freshness, lineage and failure handling.
- Security: dependency, secret-exposure, authorization, abuse, privacy and threat-model review.
- Reliability/operations: uptime source, SLOs, incident runbooks, backup/restore, recovery time and rollback rehearsal.

**Exit:** each product has evidence-backed ACCEPTED / NOT ACCEPTED status and explicit gaps. No blanket portfolio pass.

### Phase 5 — Independent acceptance and controlled release readiness
**Wave 5A / Sprint F5.1**
- Independent reviewer audits evidence packages, exact-head alignment, test scope, artifact hashes, telemetry correlation and rollback.
- Record exceptions and remediation owners.
- Re-run any stale or mismatched evidence.

**Wave 5B / Sprint F5.2**
- Assemble the G02 dossier separately: hosted CI admission, runner evidence, exact-head tests, artifact integrity, security review, rollback/restore, telemetry, independent acceptance and human authorization.
- Present explicit GO / NO-GO decision with evidence links.
- Release Controller remains disabled until every mandatory approval is recorded.

**Exit:** G02 may be considered only after all required evidence is complete and accepted; release still requires a separate human authorization.

## 8. Parallel workstream map

Parallelize only when dependencies and write scopes do not overlap:
- **Track A — CI recovery:** workflow identity/admission and hosted-runner proof.
- **Track B — Evidence contract:** manifest, schema, hashing and retention design.
- **Track C — Sentinel:** event taxonomy, correlation and state machine.
- **Track D — Isolation:** disposable host and teardown contract.
- **Track E — Product inventory:** realm-by-realm acceptance ledger and repository mapping.
- **Track F — Security/operations:** threat model, backup/restore and rollback evidence.

Eliza maintains a dependency DAG. A work item is blocked only by a verified prerequisite, not by duplicated approval or stale status. A mandatory human decision is escalated with the exact decision, risk, evidence, and rollback implications.

## 9. Current known blockers and immediate next actions

1. **GitHub Actions pre-runner failures:** #777 records earlier startup failures. PR #824 now shows five failed check jobs with `runner_id=0`, blank runner names and empty steps. Root cause remains unproven. Next: authorized administrator diagnosis of Actions admission/runner allocation; no self-hosted runner activation.
2. **PR #611 dispatch contract:** remains draft; static contract review is not runtime execution proof. Next: resolve hosted CI evidence and add retained artifact/checksum coverage before acceptance.
3. **Repository protection:** current main branch API snapshot reports protection disabled. This is a security/governance gap. Do not silently enable or alter settings in this work; route to the authorized repository administrator with proposed required checks and recovery plan.
4. **Archive restoration:** PR #824 contains the two exact recovered source blobs; it remains draft pending CI/review.
5. **CORE V2, mobile, APIs, identity/wallet, security, integrations, reliability:** keep each in its own evidence-backed acceptance lane; no bulk merge or production activation.

## 10. Example of a passing evidence record

The companion `examples/lingoforge-pass-example.json` is deliberately marked as an illustrative fixture. It demonstrates the shape of a passing record but is not a real run, not a real artifact digest, not a production signal, and not G02 evidence.

A real PASS requires all of the following on the same exact commit and declared environment:
- workflow and job completed successfully on a named runner;
- every required step has an exit code and timestamp;
- required tests pass, with skips disclosed and within approved criteria;
- artifacts are retrievable and their SHA-256 values independently verify;
- Sentinel shows correlated GREEN for the task scope, with no unresolved critical/high alerts;
- rollback is available and tested where applicable;
- an independent reviewer accepts the evidence package;
- environment is correctly labeled LIVE only when the source is truly live;
- human release authorization is recorded separately.

## 11. Program completion definition

LINGOforge is **program-complete for a declared scope** only when:
- all planned work items are ACCEPTED or explicitly deferred with owner/rationale;
- all evidence is immutable, retrievable, correlated and checksum-valid;
- Sentinel state is GREEN for the declared scope and UNKNOWN is never represented as GREEN;
- test/staging/live evidence classes are correctly enforced;
- security, privacy, cost, permission and isolation controls pass;
- independent acceptance is recorded;
- operational runbooks, monitoring, incident response, backup/restore and rollback are verified;
- G02 and production release remain separately controlled.

A document, a merged PR, a green check, or an agent statement alone never satisfies this definition.
