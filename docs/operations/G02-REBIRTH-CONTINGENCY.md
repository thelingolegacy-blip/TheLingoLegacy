# G02 Rebirth Contingency — Nonproduction Only

**Status:** Prepared for review; not activated.  
**Date:** 2026-11-30  
**Repository:** thelingolegacy-blip/TheLingoLegacy  
**Base snapshot:** current `main` at PR base `fb7ea90537439f182871a9e57b148b15cbdd619e`  
**Authority boundary:** No production deployment, DNS change, secret rotation, data migration, deletion, merge, or release-hold change is authorized by this plan.

## 1. Decision rule

Keep the current G02 identity in recovery only while there is a credible path to restoring its actual runner host. If the host is unavailable, unowned, irrecoverable, or cannot produce trustworthy evidence, declare the original G02 **retired from execution service / preserved for forensic review** and commission a separately named replacement. Do not silently reuse the G02 name, runner ID, registration, labels, or historical evidence.

A workflow definition or successful GitHub-hosted job is not proof that the original self-hosted G02 runner is healthy.

## 2. Recommended replacement

Create a new isolated Linux runner pool with a new identity, provisionally **G02-R (Rebirth)**. Final runner name and labels are assigned only after the host is provisioned and registered.

Preferred design:
- Dedicated disposable Linux VM or isolated runner host, not a developer workstation.
- GitHub Actions ephemeral registration where supported; one job per runner instance, then destroy/re-image.
- Dedicated labels `self-hosted`, `linux`, `x64`, and `lingo-g02-r`; do not reuse the original `lingo-g02` label.
- No production secrets, production deployment permissions, or broad repository write token.
- Minimal job permissions; default-deny network egress, with narrowly allowlisted package/action endpoints.
- Pinned actions, immutable toolchain versions, clean workspace, no cross-job cache of sensitive material.
- Runner registration token created just-in-time by an authorized administrator; never committed to source, logs, or artifacts.
- Host image, provisioning script, ownership, patch cadence, monitoring, teardown, and recovery documented before first trusted run. The G02-R installer is `scripts/runner/install-lingo-g02r-runner.sh`; invoke it as `sudo bash scripts/runner/install-lingo-g02r-runner.sh`. It requires an official runner archive URL plus published SHA-256 and a short-lived registration token supplied only through the environment.

If a self-hosted runner is not a hard requirement for a particular CI workload, move ordinary build/test workloads to GitHub-hosted ephemeral runners. Keep the dedicated self-hosted G02-R gate only for tasks that genuinely require that trust boundary. GitHub-hosted success must not be relabeled as self-hosted G02 acceptance.

## 3. Rebirth work packages

### R0 — Preserve and quarantine
- Preserve existing G02 workflow, runner labels, failed run records, PR references, and logs.
- Do not delete or overwrite old runner identity.
- Record host owner, last known host, OS/image, registration state, last successful run, and failure timeline where available.
- Keep old G02 unavailable to trusted workloads while status is unknown.

### R1 — Host and control-plane readiness
- Confirm a named host owner and administrator.
- Provision a clean supported Linux image in a nonproduction environment.
- Install and verify Node.js 22+ (including npm) and Git before runner registration; the installer fails closed if they are missing.
- Confirm outbound connectivity to required GitHub Actions endpoints and approved artifact storage.
- Confirm clock sync, disk/workspace cleanup, patching, monitoring, and teardown.
- Confirm no production credentials or routes are present.

### R2 — New runner registration
- Register the replacement with a new unique runner name and dedicated labels `self-hosted`, `linux`, `x64`, and `lingo-g02-r`.
- Prefer ephemeral runner registration and one-job lifecycle.
- An authorized repository administrator independently reads the new runner ID/name from GitHub runner inventory and records them in repository variables `LINGO_G02R_RUNNER_ID` and `LINGO_G02R_RUNNER_NAME`. The G02-R proof workflow checks the positive numeric ID, actual executing runner name, Linux/x64 context, and required `lingo-g02-r` label. The proof job stays skipped until both variables are populated, avoiding a queued job before provisioning. Do not grant the workflow broad administration permissions merely to self-query the runner inventory.
- Confirm the job was actually assigned to the replacement—not GitHub-hosted or another runner.

### R3 — Proof workflow
- Dispatch a harmless, manually triggered, nonproduction proof job.
- No checkout unless needed; no secrets; no deploy commands; no production endpoints.
- Emit runner identity, OS/architecture, tool versions, job/run IDs, commit SHA, and UTC timestamp.
- Run basic filesystem isolation, workspace cleanup, and expected-toolchain checks.
- Upload a small evidence artifact with a defined retention period.
- Confirm successful conclusion, completed steps, positive runner ID, nonempty runner name, and artifact downloadability.

### R4 — Repeatability and isolation
- Complete at least three independent successful proof jobs on newly provisioned/clean runner instances.
- Confirm no workspace, credential, or process state leaks between jobs.
- Confirm failed/cancelled jobs are cleaned up.
- Verify logs and artifacts do not expose secrets.
- Record the evidence bundle and reviewer acceptance.

### R5 — Cutover proposal
- Publish a mapping from old G02 to G02-R, including workload ownership and labels.
- Update dependent workflows only in a draft PR.
- Keep old runner identity quarantined until all consumers are migrated and reviewed.
- Obtain explicit approval before merging workflow changes or changing any protected release gate.

## 4. Acceptance criteria

G02-R is **verified** only when all are true:
1. New runner registration is visible and has a positive runner ID.
2. Runner name and dedicated labels match the approved inventory record.
3. A job log proves execution on that exact runner.
4. Linux/architecture and required toolchain checks pass.
5. All proof steps complete successfully.
6. Evidence artifact uploads and can be retrieved.
7. Three clean-instance proof runs pass.
8. Isolation, cleanup, least-privilege, and no-production-access checks pass.
9. Evidence is reviewed and accepted by the designated owner.

Until then, status remains **Blocked / Unverified**. A hosted-runner pass may validate workflow syntax and application tests, but does not satisfy this self-hosted acceptance gate.

## 5. Required evidence record

For every proof run retain:
- repository, branch, commit SHA, workflow path, run ID and attempt;
- runner ID, runner name, labels, OS, architecture;
- start/end timestamps and conclusion;
- completed step list and relevant log excerpts;
- artifact name, digest/checksum, retention, and retrieval result;
- host image/version and ephemeral lifecycle result;
- reviewer, decision, and outstanding exceptions.

Never place registration tokens, API keys, credentials, or private host details in the artifact.

## 6. Rollback and stop conditions

Stop and quarantine the replacement if it receives unexpected jobs, has broader permissions than approved, exposes credentials, fails cleanup, runs on an unapproved host, or cannot prove runner identity. Revoke its registration through an authorized administrator, destroy/re-image the host, preserve sanitized logs, and investigate before retrying.

Do not disable branch protection or bypass required checks to make the pipeline green.

## 7. Current constraints and next dependency

The GitHub REST endpoint for listing repository self-hosted runners requires repository Administration read permission. The standard workflow token is not granted that broad permission here. Therefore runner identity must be independently read by an authorized administrator and entered as non-secret repository variables. The original G02 recovery proof uses `LINGO_G02_RUNNER_ID` and `LINGO_G02_RUNNER_NAME` with the original `lingo-g02` label; the replacement G02-R proof uses `LINGO_G02R_RUNNER_ID` and `LINGO_G02R_RUNNER_NAME` with the new `lingo-g02-r` label. Both jobs remain skipped until their matching variables are populated. This preserves least privilege rather than expanding the workflow token.

The GitHub connector can prepare repository files and inspect GitHub records, but it does not provide host-console/SSH access or runner-registration control in the current workflow. Therefore the actual host provisioning, runner registration, and host-level evidence remain dependent on an authorized Linux host administrator. No claim of runner recovery or replacement activation is made here.

The preview test command is branch-aware: non-staging branches run all six regression suites explicitly; Firebase staging branches additionally run the canonical npm chain and staging source-contract guard.

## 8. Current status

This mainline-aligned runbook branch is included in the Cloudflare Pages nonproduction preview allowlist. Its preview build validates the Node regression harness only; it does not prove G02 runner health or activate the replacement.

The Cloudflare Pages nonproduction test project includes this branch in its preview allowlist. Its preview command runs all six Node regression suites and performs `bash -n` on the G02-R installer when present. Production deployments remain disabled; this route is preview-only and does not establish runner health.

- Original G02: **Blocked / Unverified**.
- G02-R design: **Prepared**.
- Host provisioned: **Not evidenced**.
- Replacement registered: **Not evidenced**.
- Proof runs: **Not evidenced**.
- Acceptance: **Not granted**.
- Production: **Protected; no changes authorized**.
