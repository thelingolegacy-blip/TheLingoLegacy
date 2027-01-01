# Stale workflows and proposed main-branch protection

This file is a review packet. It does not change GitHub settings.

## Current inventory, checked 2027-01-01

- Workflow files on `main`: 53
- Workflows registered in GitHub Actions: 167
- Registered workflows whose files are no longer on `main`: 114, including the Codespaces prebuild workflow
- `main` is not protected

GitHub keeps a deleted workflow file registered until an administrator disables or deletes it in **Settings → Actions**.

## Stale registered workflows to disable or delete

The owner or an admin should open  
https://github.com/thelingolegacy-blip/TheLingoLegacy/actions  
and disable or delete each registered workflow whose path is not one of the 53 files currently in `.github/workflows/`.

The stale paths observed on 2027-01-01 were:

- `.github/workflows/actions-runner-label-diagnostic.yml`
- `.github/workflows/actions-startup-probe.yml`
- `.github/workflows/ai-provider-adapter-tests.yml`
- `.github/workflows/android-release-signing-policy.yml`
- `.github/workflows/asklingo-assets.yml`
- `.github/workflows/asklingo-edge-validation.yml`
- `.github/workflows/asklingo-v2-policy.yml`
- `.github/workflows/auth-contract-validation.yml`
- `.github/workflows/ci-evidence-proof.yml`
- `.github/workflows/ci-runner-diagnostic.yml`
- `.github/workflows/ci-runtime-probe.yml`
- `.github/workflows/cleanroom-recovery-build.yml`
- `.github/workflows/cloudflare-hardening-dry-run.yml`
- `.github/workflows/constellation-contract.yml`
- `.github/workflows/creative-media-validation.yml`
- `.github/workflows/debug-startup.yml`
- `.github/workflows/deploy-pipeline.yml`
- `.github/workflows/destiny-engine-core.yml`
- `.github/workflows/digitalocean-pilot-validate.yml`
- `.github/workflows/dispatch-contract-ci.yml`
- `.github/workflows/dmc-control-core.yml`
- `.github/workflows/e2e-manifest.yml`
- `.github/workflows/edge-routing-validation.yml`
- `.github/workflows/firebase-emulator-tests.yml`
- `.github/workflows/flagship-site-recovery-smoke.yml`
- `.github/workflows/flutter-native-bootstrap.yml`
- `.github/workflows/flutter-preview-matrix.yml`
- `.github/workflows/flutter-verify.yml`
- `.github/workflows/forge-render-preflight.yml`
- `.github/workflows/g02-admin-validator-tests.yml`
- `.github/workflows/g02-control-plane-diagnostics.yml`
- `.github/workflows/g02-control-plane-static-validation.yml`
- `.github/workflows/g02-diagnostics-watch.yml`
- `.github/workflows/g02-dispatch-control-plane.yml`
- `.github/workflows/g02-dispatch-pool-diagnostic.yml`
- `.github/workflows/g02-executing-runner-sentinel.yml`
- `.github/workflows/g02-infrastructure-bridge.yml`
- `.github/workflows/g02-live-evidence.yml`
- `.github/workflows/g02-observability-recovery.yml`
- `.github/workflows/g02-offline-validation.yml`
- `.github/workflows/g02-rebirth-runner-proof.yml`
- `.github/workflows/g02-runner-dependency-provisioning.yml`
- `.github/workflows/g02-runner-diagnostics.yml`
- `.github/workflows/g02-runner-infrastructure-watch.yml`
- `.github/workflows/g02-self-hosted-runner-proof.yml`
- `.github/workflows/g02-sentinel-evidence.yml`
- `.github/workflows/g02-startup-probe.yml`
- `.github/workflows/game-art-registry-validation.yml`
- `.github/workflows/homies-validation.yml`
- `.github/workflows/hosted-admission-probe.yml`
- `.github/workflows/hosted-runner-bridge-push.yml`
- `.github/workflows/hosted-runner-recovery-smoke.yml`
- `.github/workflows/hosted-runner-recovery.yml`
- `.github/workflows/ir06-detached-evidence-isolated.yml`
- `.github/workflows/learning-runner-shell-command.yml`
- `.github/workflows/legacy-api-contract-tests.yml`
- `.github/workflows/lingo-agent-policy-validation.yml`
- `.github/workflows/lingo-build-test-matrix.yml`
- `.github/workflows/lingo-campaign-baseline-validation.yml`
- `.github/workflows/lingo-ci-recovery-probe.yml`
- `.github/workflows/lingo-core-v2-api.yml`
- `.github/workflows/lingo-core-v2-hosted-bootstrap.yml`
- `.github/workflows/lingo-ecosystem-registry-validation.yml`
- `.github/workflows/lingo-game-saaae-staging-tests.yml`
- `.github/workflows/lingo-hosted-runner-smoke.yml`
- `.github/workflows/lingo-ios-readiness.yml`
- `.github/workflows/lingo-loyalty-validation.yml`
- `.github/workflows/lingo-minimal-ci.yml`
- `.github/workflows/lingo-openai-gateway-tests.yml`
- `.github/workflows/lingo-parallel-build-readiness.yml`
- `.github/workflows/lingo-registry-dispatch-contract.yml`
- `.github/workflows/lingoassist-recovery-diagnostics.yml`
- `.github/workflows/lingomedia-creator-studio-ci.yml`
- `.github/workflows/lingosheilds-contract.yml`
- `.github/workflows/lingosonic-sidecar-ci.yml`
- `.github/workflows/lkis-runtime.yml`
- `.github/workflows/lkis-startup.yml`
- `.github/workflows/minimal-runner-canary.yml`
- `.github/workflows/mobile-native-build-recovery.yml`
- `.github/workflows/nexus-hq-browser-qa.yml`
- `.github/workflows/nexus-visual-proof.yml`
- `.github/workflows/p1-slot-engine-restore.yml`
- `.github/workflows/platform-contract-validation.yml`
- `.github/workflows/platform-ops-preview-validation.yml`
- `.github/workflows/platform-surface-os-validation.yml`
- `.github/workflows/pr498-actions-control-plane-probe.yml`
- `.github/workflows/production-gate.yml`
- `.github/workflows/prototype-quality.yml`
- `.github/workflows/recovery-framework-safe-checks.yml`
- `.github/workflows/recovery-sandbox-audit.yml`
- `.github/workflows/release-authorization-policy-validation.yml`
- `.github/workflows/release-gate-diagnosis.yml`
- `.github/workflows/repository-quality.yml`
- `.github/workflows/runner-evidence-probe.yml`
- `.github/workflows/runner-probe.yml`
- `.github/workflows/runner-smoke.yml`
- `.github/workflows/saaae-provisioning-staging-validation.yml`
- `.github/workflows/self-hosted-recovery-tunnel-push.yml`
- `.github/workflows/server-game-foundation-validation.yml`
- `.github/workflows/shell-script-validation.yml`
- `.github/workflows/site-navigation-validation.yml`
- `.github/workflows/site-route-validation.yml`
- `.github/workflows/software-development-automation.yml`
- `.github/workflows/stack-foundation-contract.yml`
- `.github/workflows/staging-config-validation.yml`
- `.github/workflows/studio-enterprise-module-registry.yml`
- `.github/workflows/studio-experience-validation.yml`
- `.github/workflows/studio-platform-ci.yml`
- `.github/workflows/studio-quality.yml`
- `.github/workflows/studio-vnext-contract.yml`
- `.github/workflows/studio-vnext-runner-signal.yml`
- `.github/workflows/trinity-js-recovery.yml`
- `.github/workflows/vsm-validation.yml`
- `dynamic/codespaces/create_codespaces_prebuilds`

Leave the 53 workflow files that still exist on `main` registered.

## Proposed protection for `main`

Apply this in **Settings → Branches** or a ruleset. Do not treat this document as already applied.

- Require a pull request before merging.
- Require at least one approving review.
- Dismiss stale approvals when new commits are pushed.
- Require conversation resolution.
- Require branches to be up to date before merge.
- Block force pushes and deletion of `main`.
- Do not allow bypass except for the repository owner during a recorded incident.
- Required status checks, using the check names GitHub reports. Each required check below runs on every pull request, including pull requests that do not touch a filtered path:
  - `Node.js engine and SAAAE tests`
  - `Python recovery gate unit tests`
  - `CI workflow safety checks`
  - `Crimson Smoke UI validate`
  - `Canonical World Directory validate`

Do not require `integrity-and-build` yet. That job currently fails on `main` because the flagship home page is missing the studio runtime links. Those links are on the flagship home pull request. Requiring the check before that page lands would block every pull request. Do not require the older names `validate`, `Crimson Smoke UI — static validation`, or `Canonical World Directory`. Those names either collide with other jobs or do not report on every pull request. Path-filtered Flutter checks can stay optional. A required check that does not start will block every merge.

Do not require `Parallel iOS and Android compile lanes / Flutter iOS compile and test (unsigned; macOS)` yet. Keep the job. On 2027-01-01 the `macos-15` jobs for the home and CI pull requests waited about 15 minutes, never received a runner, and GitHub annotated them: `The job was not acquired by Runner of type hosted even after multiple attempts` and `Due to capacity constraints, jobs targeting macOS arm64 runners may experience longer queue times.` The label is valid: another pull request received a `macos-15` runner the same evening. This repository is public, so the failure is GitHub hosted Mac capacity, not a private-repository minutes lock and not a wrong `runs-on` label. Owner step: re-run that iOS job when GitHub assigns a Mac, and require the check only after a run shows a real runner id and a finished compile.

G02 runner jobs must stay fail-closed. Do not make a self-hosted G02 job a required check until the runner is registered and the acceptance contract is independently cleared. A required check that can never start would freeze merges without proving G02.

## Hosting

Cloudflare Workers is the canonical web host for `thelingolegacy.com`. The production Worker is `thelingolegacyv-5`. Vercel is a retired provider in the Worker status payload. This packet does not add a Vercel deploy workflow.

## Billing

Recent hosted runs on 2026-12-31 started and produced logs, so an Actions billing lock was not observed on those runs. If a later run fails before any job starts, check the account billing page before changing workflow files.
