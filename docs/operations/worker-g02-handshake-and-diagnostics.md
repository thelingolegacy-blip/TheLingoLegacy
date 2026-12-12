# Worker Recovery and G02 — Handshake, Duty, Signal, and Diagnostic Contract

Status: DESIGN CONTRACT ON ISOLATED BRANCH; NOT YET EXECUTABLE OR ACCEPTED.
Branch: ci/g02-evidence-worker-parity-20261211
Scope: Cloudflare Worker parity and GitHub Actions G02 admission diagnostics.

## 1. Operating handshake

Every work item moves through these explicit states:

1. PROPOSED — a request or trigger is recorded with target, reason, and expected result.
2. PREFLIGHT — identity, repository, environment, permissions, dependencies, and policy are checked.
3. ADMITTED — an authorized executor accepts the job and emits a unique run, job, and correlation ID.
4. EXECUTING — the executor emits start, heartbeat, step-start, step-result, and completion signals.
5. EVIDENCED — logs, artifacts, checksums, source commit, toolchain, and result metadata are retrievable.
6. VERIFIED — independent checks validate expected postconditions and evidence integrity.
7. ACCEPTED — an independent reviewer records acceptance or rejection.
8. RELEASE-ELIGIBLE — separate human release authorization is recorded. This contract does not itself authorize production release.
9. FAILED / BLOCKED — failure reason and last confirmed state are recorded; no silent retry or state promotion.

## 2. Roles and duties

- REQUESTER: supplies intended outcome and target scope; cannot self-certify execution evidence.
- ORCHESTRATOR: creates a bounded task, assigns executor, correlation ID, deadline, and acceptance checks; cannot bypass policy.
- ADMISSION GATE: verifies runner identity, labels, repository/ref, event, environment, and permitted workflow before execution.
- EXECUTOR: runs only the admitted task; emits structured signals and preserves exit codes; cannot approve its own work.
- SENTINEL: watches missing heartbeats, timeouts, unexpected state transitions, failed checks, and evidence loss; raises alerts and blocks unsafe progression.
- DIAGNOSTIC WORKER: gathers read-only context, logs, versions, and metadata; redacts secrets; never changes production while diagnosing.
- REPAIR WORKER: proposes isolated, reviewable changes; production mutation remains disabled by default.
- INDEPENDENT VERIFIER: reruns required checks and validates source-to-deployment parity and artifact integrity.
- HUMAN RELEASE AUTHORIZER: separately authorizes any production promotion after acceptance and rollback review.

## 3. Required handshake signals

Every signal must include schema_version, timestamp_utc, project, environment, workflow, run_id, job_id when assigned, correlation_id, actor_id, executor_id, source_commit, state, and result. Do not include credentials or secret values.

- TASK_CREATED
- PREFLIGHT_STARTED / PREFLIGHT_PASSED / PREFLIGHT_FAILED
- ADMISSION_REQUESTED / RUNNER_ADMITTED / ADMISSION_REJECTED
- EXECUTOR_STARTED
- HEARTBEAT
- STEP_STARTED / STEP_PASSED / STEP_FAILED
- LOG_PUBLISHED / ARTIFACT_PUBLISHED
- EXECUTOR_COMPLETED
- VERIFICATION_PASSED / VERIFICATION_FAILED
- ACCEPTED / REJECTED
- RELEASE_AUTHORIZED / RELEASE_DENIED
- TIMEOUT / HEARTBEAT_MISSED / EVIDENCE_MISSING / CORRELATION_BROKEN

Signals are append-only evidence. A later success does not erase an earlier failure.

## 4. Diagnostic triggers

| Trigger | Detection rule | Automatic response |
|---|---|---|
| STARTUP_FAILURE | Workflow run reports startup_failure or no job is created | Capture run metadata, event, ref, workflow revision, and runner policy; classify as admission/platform until steps prove otherwise |
| NO_JOB_ASSIGNED | Run exists but job list remains empty | Mark ADMISSION_BLOCKED; collect workflow file and runner configuration; do not claim application code ran |
| RUNNER_IDENTITY_MISMATCH | Assigned runner identity or labels differ from required lingo-g02 identity | Reject admission; quarantine evidence; no fallback to an unapproved runner |
| NO_HEARTBEAT | No heartbeat within configured interval | Mark executor unresponsive; preserve last signal; stop progression and collect job metadata |
| STEP_FAILURE | A step has a non-zero exit or failed conclusion | Capture step name, exit code, sanitized logs, and exact commit; classify failure from evidence |
| LOG_UNAVAILABLE | Log retrieval fails or returns missing blob | Mark EVIDENCE_MISSING; preserve API response and retry read-only retrieval with bounded backoff |
| ARTIFACT_MISSING | Expected artifact is absent after completion | Mark evidence incomplete; do not accept the run |
| CHECKSUM_MISMATCH | Retrieved artifact checksum differs from manifest | Quarantine artifact and fail verification |
| WORKER_SOURCE_DRIFT | Deployed Worker source digest differs from approved commit build digest | Block promotion; produce source diff and provenance report |
| ROUTE_DRIFT | Live route set differs from approved route manifest | Alert and create a review task; do not mutate routes automatically |
| AUTH_TEST_FAILURE | Identity signature, issuer, audience, expiry, or policy test fails | Fail closed; retain sanitized test output; block release eligibility |
| REPEATED_FAILURE | Same workflow/ref fails repeatedly within configured window | Open incident with correlated run history; suppress uncontrolled retry loops |

## 5. G02 admission acceptance checks

- Workflow file is present at the exact commit under test.
- GitHub-hosted baseline smoke is separate from dedicated self-hosted G02 admission.
- Dedicated G02 admission requires the approved runner identity and exact labels: self-hosted, linux, x64, lingo-g02.
- A real job is assigned to the admitted runner.
- Job steps are retrievable and show actual execution.
- Logs are downloadable and correlated to run_id and job_id.
- Expected diagnostic artifact is uploaded, retrievable, and checksum-verified.
- A negative test confirms an unapproved runner cannot satisfy admission.
- An independent verifier records PASS or FAIL with evidence references.

## 6. Worker parity acceptance checks

- Build from an immutable Core commit SHA in a reproducible environment.
- Record Node/package manager versions, lockfile digest, build command, and output digest.
- Compare the built Worker source digest with the candidate bundle digest.
- Compare deployed Worker version and source digest with the approved candidate.
- Exercise restricted-path, routing, authentication, and rate-limit regression tests.
- Confirm rollback target and route ownership before any production release request.
- Do not deploy, change DNS/routes, or alter production secrets as part of this diagnostic contract.

## 7. Required diagnostic artifact manifest

Each run must publish a machine-readable manifest containing: schema_version, repository, workflow_path, workflow_sha, source_commit, run_id, job_id, runner_name, runner_labels, runner_os, runner_arch, start_time_utc, end_time_utc, step_summary, exit_code, log_reference, artifact_reference, artifact_sha256, build_toolchain, worker_bundle_sha256 when applicable, and verifier_result.

Secrets, tokens, private keys, personal data, and raw environment dumps must never be included.

## 8. Current state — truthful baseline

- Cloudflare account access and read-only Worker source retrieval were confirmed in the prior investigation.
- Deployed Worker source was found to differ from Core main; the exact approved production source provenance remains unresolved.
- G02 has prior failed runs with no usable step/log/artifact evidence.
- This file defines the handshake and diagnostic contract only. It does not install signal emitters, sentinel automation, workflow triggers, runner admission, or repair execution.
- Production remains under PROTECTED HOLD. No deployment, route/DNS mutation, or runner activation is authorized by this document.

## 9. Completion definition

Mark this system operational only after the workflow, executor, sentinel, diagnostic artifact publisher, and independent verifier are implemented; tests demonstrate both successful and rejected handshakes; evidence is retrievable; and a reviewer accepts the results. Until then the status remains DESIGN / NOT VERIFIED.