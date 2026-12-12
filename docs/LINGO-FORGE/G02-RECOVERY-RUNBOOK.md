# LINGOforge G02 Recovery Runbook

**State:** G02 = HOLD / UNVERIFIED  
**Mode:** Protected build and recovery; staging/diagnostic only  
**Production:** BLOCKED  
**Last reconciled:** 2026-12-11

## 1. Purpose and boundary

This runbook separates three different controls that must not be conflated:

1. GitHub Actions service and hosted-runner startup.
2. The dedicated self-hosted G02 runner named `lingo-legacy-g02`.
3. LINGOforge build/test execution and evidence validation.

A hosted `ubuntu-latest` smoke is a provider baseline only. It is not G02 evidence. A local Docker run is a deterministic build lane only. Neither grants G02 clearance or production authority.

## 2. Verified admission observations

### Merged hosted admission bootstrap

- PR: #787 (merged)
- Commit: `1263cdbb749d16163f7122586aa6ae702e64062f`
- Run: `48727251900`
- Workflow: LINGO Legacy CI Validation
- Conclusion: `startup_failure`
- Jobs: 0
- Artifacts: 0

The bootstrap workflow is present on the default branch. The observed push run did not produce a job or artifact.

### LINGOforge split-gate candidate

- PR: #781 (open draft)
- Exact head: `5f62e076d8c8ac9c3d264352871015d49b3f2937`

The exact-head pull-request query returned 12 runs:

| Workflow | Run ID | Result |
|---|---:|---|
| LINGO Legacy CI Validation | 48839151852 | startup_failure; 0 jobs |
| Firebase and Flutter staging validation | 48839150053 | startup_failure; 0 jobs |
| Forge Observability Smoke | 48839148203 | startup_failure; 0 jobs |
| LINGO Slot Engine Contract Tests | 48839146374 | startup_failure; 0 jobs |
| LINGO Command Center Staging CI | 48839144749 | startup_failure; 0 jobs |
| LINGO Forge - Bootstrap Baseline (Non-G02) | 48839141338 | startup_failure; 0 jobs |
| Isolated Hosted Runner Probe | 48839143052 | startup_failure; 0 jobs |
| Crimson Smoke UI — static validation | 48839139468 | startup_failure; 0 jobs |
| LINGO Forge - G02 Gatekeeper (Fail Closed) | 48839135141 | startup_failure; 0 jobs |
| LINGObundle Validation | 48839137408 | startup_failure; 0 jobs |
| SAAAE Master Acceptance Tests | 48839132912 | startup_failure; 0 jobs |
| Hosted Runner Admission Smoke | 48839130655 | failure; 1 job ID, 0 steps |

For Hosted Runner Admission Smoke:
- Job ID: `150173949546`
- Steps returned: 0
- Retrievable job logs: unavailable (the log endpoint returned BlobNotFound)
- Artifacts: 0

**Interpretation:** the evidence places the failure at or before job-step initialization. It does not identify whether the underlying cause is GitHub Actions service capacity, runner provisioning, workflow dispatch/configuration, or another platform-side initialization fault. It does establish that repository tests did not execute in these runs. Do not label this a code-test failure or a provider root cause without further evidence.

## 3. LINGOforge build lane

PR #781 adds the split-gate container lane:
- `Dockerfile.ci` requires a Node 20+ base image pinned by immutable SHA-256 digest.
- `scripts/forge-ci/run.sh` requires a clean worktree and exact source SHA.
- Container execution uses `--network=none`, `--read-only`, a non-root UID, and a temporary filesystem.
- The run captures Docker build output, container output, run metadata, test logs, a JSON report, and SHA-256 checksums.
- Optional GitHub status reporting is disabled unless an operator explicitly enables it and supplies a narrowly scoped token from a host secret manager.

This lane is not yet executed. It requires an approved Linux Forge host with Docker and an independently verified immutable image digest. Do not substitute a mutable image tag or a guessed digest.

## 4. Dedicated G02 runner host admission

The existing G02 workflow requires:
- Runner name: `lingo-legacy-g02`
- OS / architecture: Linux / X64
- Labels: `self-hosted, linux, x64, lingo-g02`

Provision the host only through the authorized repository/organization owner path.

### Host baseline

- Dedicated, patched Ubuntu LTS x86_64 VM or physical host.
- Dedicated unprivileged service account for the GitHub Actions runner.
- Separate runner group restricted to the canonical Core repository and authorized workflows.
- No production credentials, deployment tokens, database passwords, Firebase service accounts, payment credentials, or customer data on the host.
- No Docker socket or privileged container access exposed to repository jobs unless separately reviewed.
- Restrict execution to trusted protected-branch workflows; never execute untrusted fork pull-request code on this runner.
- Apply outbound network policy required for GitHub Actions runner communication; no inbound public listener is required.
- Enable time synchronization, disk monitoring, patching, service restart monitoring, and host audit logging.
- Keep the runner work directory isolated and clean between jobs.

### Registration sequence

1. Owner creates a short-lived runner registration token in the approved GitHub runner settings UI immediately before setup.
2. Transfer that token directly to the host operator through an approved secret channel. Never paste it into chat, an issue, a workflow file, a shell transcript, or a committed file.
3. Install the official GitHub Actions runner release and verify its published checksum/signature using the approved host procedure.
4. Configure the runner with the exact name and labels above, targeting the restricted runner group.
5. Install and start the runner service under the dedicated unprivileged account.
6. Confirm the runner is online in GitHub runner settings and capture the runner ID, name, group, labels, OS, architecture, and last-seen status.
7. Keep the G02 workflow quarantined until steps 1–6 are independently confirmed.

No registration token, host credentials, or runner-admin endpoint is available in this repository workflow. This runbook does not claim that a runner has been provisioned or registered.

## 5. G02 execution and acceptance sequence

After host admission is independently confirmed:

1. Review the exact G02 workflow diff and its permissions. Preserve least privilege and the existing production hold.
2. An authorized owner may enable only the G02 sentinel job after confirming the registered runner identity and protected-branch dispatch restrictions. Do not remove the quarantine before this confirmation.
3. Dispatch against an exact, recorded commit SHA.
4. Require a real GitHub run ID and numeric job ID, the expected runner ID/name, Linux/X64/self-hosted identity, and non-empty step records.
5. Require complete job logs, a G02 sentinel result, host diagnostics, an uploaded evidence artifact, and a SHA-256 manifest verified after download.
6. Correlate every artifact to the exact repository, branch, commit SHA, workflow, run, attempt, and job.
7. Repeat the approved admission/sentinel protocol on three separate fresh executions if required by the active G02 acceptance checklist; do not retry a failed run into a pass.
8. Obtain independent reviewer acceptance and record the accepted evidence references.

The CLI may report a local evidence precheck. It cannot mark the gate accepted, issue a G02 clearance certificate, or authorize release.

## 6. Recovery decision tree

- **No workflow run:** verify workflow file on default branch, event, branch/path filters, Actions policy, and dispatch permissions.
- **Run = startup_failure, zero jobs:** preserve run metadata; compare independent workflow definitions and exact-head runs; escalate to GitHub Actions support/owner because repository steps have not executed.
- **Job exists, zero steps/logs:** preserve job ID and run metadata; treat as runner/job initialization failure until logs prove otherwise.
- **Steps execute and tests fail:** diagnose the actual failing step from logs; repair source or environment in an isolated branch; rerun on the same exact source SHA after a new commit is recorded.
- **Hosted smoke passes but self-hosted G02 is absent:** hosted baseline is restored; G02 remains HOLD.
- **Self-hosted sentinel passes:** validate runner identity, exact SHA, logs, artifact bytes/checksums, and independent acceptance before changing gate state.

## 7. Non-negotiable controls

- Do not change production DNS, Worker routes, deployments, payments, databases, Firebase users, secrets, or billing.
- Do not activate the self-hosted sentinel merely to see whether a runner exists.
- Do not use a hosted runner, local Docker run, Pages preview, or source-only test as a substitute for G02.
- Do not mark evidence accepted because a file exists or a checklist says `verified: true`.
- Preserve the sequence: Preserve → Repair → Verify → Accept → Authorize → Release.

**Current disposition:** LINGOforge build scaffolding exists in PR #781, but exact-head GitHub Actions admission remains non-executable and no dedicated G02 runner admission is verified. G02 remains HOLD / UNVERIFIED; G03–G05 remain locked.


## 8. Latest post-bootstrap admission diagnostics — 2026-12-12 UTC

The current PR #781 head is `03b57dd18877808037866283060ff8b461214eae` (31 commits, 19 changed files; PR remains open, draft, and unmerged). Earlier head references in this runbook are historical snapshots, not the current candidate.

### Merged PR #787 push runs

| Run | Workflow ID | Workflow path | Result |
|---|---:|---|---|
| `48740566458` | `435860964` | `.github/workflows/ci-validation.yml` | `startup_failure`, 0 jobs |
| `48740407615` | `449325656` | `.github/workflows/forge-bootstrap.yml` | `startup_failure` |

For run `48740566458`, GitHub reports the workflow as active and identifies its exact workflow path, event, branch, and SHA `c773135938d343b66cf4f10560525a290a220295`. This rules out a missing/deleted workflow file as the explanation for that run, but does not establish the underlying platform-side cause.

### Hosted zero-dependency canary

- Run: `48740405091`, attempt 2
- Workflow ID: `432672906`, active workflow path `.github/workflows/hosted-zero-dependency-canary.yml`
- Exact SHA: `c773135938d343b66cf4f10560525a290a220295`
- Job: `149834645407`
- Conclusion: `failure`
- Runner label: `ubuntu-latest`
- Runner ID: `0`; runner name: empty; runner group ID: `0`; runner group name: empty
- Steps: zero
- Job logs: unavailable; log endpoint returned `BlobNotFound`
- Artifacts: zero

The canary workflow is active, uses `ubuntu-latest`, has read-only `contents: read` permission, and contains no third-party actions. Its job record has no assigned runner identity and no instantiated steps. This narrows the observed failure to runner assignment/job initialization, but does not prove why GitHub failed to assign a runner.

### Diagnostic disposition

- Workflow identity/path is confirmed for the sampled runs; do not classify this as a stale/deleted workflow.
- The canary's zero runner ID/name and zero steps are direct evidence that execution did not reach the workflow commands.
- No source test result can be inferred from these failed admissions.
- The connected GitHub integration does not expose the required organization/repository Actions policy, runner-group administration, billing/usage controls, or provider request diagnostics. A repository/organization administrator and GitHub Support must inspect those sources using the exact run IDs above.
- Do not blindly rerun, alter Actions settings, change billing, register a runner, or change branch protection as a diagnostic shortcut.

Follow-up diagnostic records were posted to issues #705 and #782 on 2026-12-12. G02 remains HOLD / UNVERIFIED; PR #781 remains draft; production remains BLOCKED.


## 9. Exact current PR-head verification — 2026-12-12 UTC

After the runbook reconciliation commit, GitHub registered 12 pull-request workflow runs for PR #781 head `eb0154fd56c6bcaf98aa7773bcc300698333d643`:

- Eleven workflows concluded `startup_failure` (including Core CI Validation run `48909026027`, Forge Bootstrap run `48909022358`, and G02 Gatekeeper run `48909029950`); each inspected representative job listing returned zero jobs.
- Hosted Runner Admission Smoke run `48909018467` concluded `failure` and created job `150419281684`; the job returned no step records, job-log retrieval returned `BlobNotFound`, and the run had zero artifacts.
- No test result can be inferred from these admissions. The runbook documentation commit itself did not reach an executable test step.

This is a new exact-head confirmation that the admission problem persists on the current PR candidate. It is not a source-code regression diagnosis. Preserve these IDs with the earlier post-merge observations and escalate them to the GitHub repository/organization administrator and GitHub Support. Do not use blind reruns as a substitute for Actions policy, runner-group, billing/usage, and provider-side diagnostics.

**Current exact candidate:** `eb0154fd56c6bcaf98aa7773bcc300698333d643`. PR #781 remains draft/unmerged. G02 remains HOLD / UNVERIFIED; production remains BLOCKED.


## 10. Latest exact-head verification — 2026-12-12 UTC

The current PR #781 head at this observation is `d681cf4f4aa2fbf8837f0f5b40b57cd86ee51fc4`. GitHub returned 12 pull-request workflow runs for this exact SHA:

| Workflow | Run ID | Result |
|---|---:|---|
| Crimson Smoke UI — static validation | 48909103142 | startup_failure |
| LINGO Forge - Bootstrap Baseline (Non-G02) | 48909101919 | startup_failure |
| SAAAE Master Acceptance Tests | 48909100738 | startup_failure |
| Forge Observability Smoke | 48909099541 | startup_failure |
| LINGObundle Validation | 48909098379 | startup_failure |
| Firebase and Flutter staging validation | 48909097192 | startup_failure |
| Isolated Hosted Runner Probe | 48909096025 | startup_failure |
| LINGO Slot Engine Contract Tests | 48909093496 | startup_failure |
| LINGO Forge - G02 Gatekeeper (Fail Closed) | 48909094749 | startup_failure |
| LINGO Legacy CI Validation | 48909092301 | startup_failure |
| Hosted Runner Admission Smoke | 48909089821 | failure |
| LINGO Command Center Staging CI | 48909091151 | startup_failure |

Follow-up inspection:
- The 11 `startup_failure` runs returned zero jobs in the inspected run-job listings (including Core CI run `48909092301`, G02 Gatekeeper run `48909094749`, and Crimson Smoke UI run `48909103142`).
- Hosted Runner Admission Smoke run `48909089821` created job `150419531248`, but its step listing is empty and the run has zero artifacts.
- No repository test step is shown as executed. These observations do not establish a source-code defect or identify the provider-side cause.

The prior sections are historical snapshots. This section is the latest exact-head observation for the SHA stated above. PR #781 remains open, draft, and unmerged. G02 remains HOLD / UNVERIFIED; production remains BLOCKED.


## 11. Latest exact-head admission and conservative classifier correction — 2026-12-12 UTC

### Exact-head Actions observation

PR #781 head `95cedea448f93e4e22ff9f7fd34c5587f0513c95` produced 12 pull-request workflow runs:

| Workflow | Run ID | Conclusion |
|---|---:|---|
| Forge Observability Smoke | 48909371368 | startup_failure |
| SAAAE Master Acceptance Tests | 48909370135 | startup_failure |
| LINGO Forge - Bootstrap Baseline (Non-G02) | 48909369059 | startup_failure |
| Isolated Hosted Runner Probe | 48909367731 | startup_failure |
| LINGO Slot Engine Contract Tests | 48909366610 | startup_failure |
| LINGObundle Validation | 48909364242 | startup_failure |
| LINGO Forge - G02 Gatekeeper (Fail Closed) | 48909365349 | startup_failure |
| Firebase and Flutter staging validation | 48909361811 | startup_failure |
| LINGO Command Center Staging CI | 48909363038 | startup_failure |
| Crimson Smoke UI — static validation | 48909360589 | startup_failure |
| LINGO Legacy CI Validation | 48909359384 | startup_failure |
| Hosted Runner Admission Smoke | 48909358222 | failure |

For Hosted Runner Admission Smoke, GitHub returned job `150420439948`, zero step records, log retrieval error `BlobNotFound`, and zero artifacts. The inspected job listings for G02 Gatekeeper, Core CI, and Forge Bootstrap returned zero jobs. No test step is evidenced as having executed.

### Static review correction

Review of `packages/forge-observability/src/sentinel.mjs` identified an over-broad classification: a generic completed run with conclusion `failure` and zero jobs was being labeled `RUNNER_ADMISSION_FAILURE`. That conclusion is not justified without GitHub's explicit `startup_failure` signal.

The PR now changes the classifier so:
- Explicit `startup_failure` maps to `RUNNER_ADMISSION_FAILURE`.
- A generic failed run with no job records maps to `INSUFFICIENT_EVIDENCE`.
- A recorded job with zero steps remains `RUNNER_OR_JOB_INITIALIZATION_FAILURE`.
- All states remain G02 HOLD.

Two regression tests were added for explicit `startup_failure` and ambiguous generic failure with no jobs. Commits:
- Classifier correction: `b8a04fa2cc6c0a52fffa4fb23a439336b8f919b2`
- Regression tests: `2ad7e6889e847676e9c5f1ce008d51da13f2122a`

These commits have not yet produced associated workflow runs at the time of this observation. The code change and tests are therefore committed but not yet executed or accepted. This correction improves evidence classification; it does not resolve GitHub runner admission.

**Current PR head:** `2ad7e6889e847676e9c5f1ce008d51da13f2122a`. PR #781 remains open/draft/unmerged. G02 remains HOLD / UNVERIFIED; G03–G05 remain locked; production remains BLOCKED.


## 12. Governance policy hardening and cross-repository admission snapshot — 2026-12-12 UTC

### Bootstrap evidence identity hardening

Static review of `.forge/governance/policy.rego` found that the three-run predicate required three PASS entries but did not require unique run IDs or bind every run to the exact source commit under review. The policy now requires:
- exactly three bootstrap run records;
- three distinct numeric run IDs;
- first-attempt records with zero retries;
- PASS status for each record;
- a valid 40-character commit SHA on each record; and
- every bootstrap record's commit SHA to equal `input.source.commit_sha`.

Change committed as `df509d23eba6a29d2ef2f7d6c0f262f3fd465886`. This is a static policy correction only. No OPA evaluation or policy test execution is claimed; the current GitHub Actions admission failure prevents CI validation.

### Web and Enterprise PR admission snapshot

- Web PR #70 head `9099a8ea2f49dfba8e9e27681f3d10048f91c19b`: run `48707799544` concluded `startup_failure`, with zero jobs and zero artifacts.
- Enterprise PR #28 head `a253e3b84be2e70cfac0cbc560e389e79f5c3534`: run `48707906286` concluded `startup_failure`, with zero jobs and zero artifacts.

These are separate repositories and exact commit identities. They reinforce a cross-repository Actions admission symptom, but do not prove a shared provider root cause. Updates were posted to both PR conversations. Neither PR is accepted or authorized for production by these observations.

**Current Core PR #781 branch:** classifier correction, regression tests, runbook evidence reconciliation, and bootstrap policy hardening are committed. The branch remains open/draft/unmerged. New commits must still obtain workflow execution, code-test results, policy evaluation, and independent review. G02 remains HOLD / UNVERIFIED; G03–G05 remain locked; production remains BLOCKED.


## 13. Artifact identity hardening — 2026-12-12 UTC

Static review found that `buildArtifactManifest` used only `basename(path)` as the artifact identity. Two input files from different directories with the same basename could therefore produce ambiguous manifest entries. The manifest builder now rejects duplicate basenames, and a regression test covers the collision case.

Commits:
- Manifest correction: `3ecea876f4ae54802a9d65430ddb537478ec8dd9`
- Regression test: `f2fc5ca06031fcfd058f93ed0f2c6521e9a12c23`

The change is committed but not yet executed in CI or an approved Forge host. It does not change G02 state.


## 14. Latest candidate workflow registration — 2026-12-12 UTC

PR #781 head `79eb8376f0eb2623c1a808e058489ff54bb17ec6` has now registered five pull-request workflow runs in the first observed batch:

| Workflow | Run ID | Conclusion | Jobs |
|---|---:|---|---:|
| LINGObundle Validation | 48909900349 | startup_failure | 0 |
| Isolated Hosted Runner Probe | 48909897261 | startup_failure | 0 |
| LINGO Legacy CI Validation | 48909898890 | startup_failure | 0 |
| SAAAE Master Acceptance Tests | 48909895916 | startup_failure | 0 |
| Hosted Runner Admission Smoke | 48909894254 | failure | 1 |

Hosted Runner Admission Smoke job `150422275443` returned zero step records; job-log retrieval returned `BlobNotFound`; artifacts were zero. The four `startup_failure` runs returned zero jobs and zero artifacts. This is an incomplete first observed batch, not proof that no additional workflow runs will register later.

The new classifier, regression tests, Rego policy hardening, and artifact-name collision guard are included in this candidate, but none has a passing execution result yet. Current PR #781 remains open/draft/unmerged. G02 remains HOLD / UNVERIFIED; G03–G05 remain locked; production remains BLOCKED.


## 15. Current branch checkpoint — 2026-12-12 UTC

- Current PR #781 head: `b8dcad031aa2a4d4266a4a61948fcdb62fd86277`.
- PR state: open, draft, unmerged.
- The exact-head pull-request workflow query returned no runs at this checkpoint.
- The prior observed run batch is recorded in section 14 and remains the latest available execution evidence.
- Latest changes are source/documentation updates only; they are not considered validated until a workflow or approved Forge host executes the exact current SHA and produces inspectable steps, logs, reports, and artifacts.

No stale run from an earlier SHA may be used to accept this candidate. G02 remains HOLD / UNVERIFIED; G03–G05 remain locked; production remains BLOCKED.
