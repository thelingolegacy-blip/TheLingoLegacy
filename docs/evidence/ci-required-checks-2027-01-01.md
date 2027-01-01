# CI required-check evidence register

**Date:** 2027-01-01  
**Branch:** `cursor/ci-g02-cleanup-d56b`  
**Commit:** `a07cd1f2abe0241c02bd3c780df07732e80c5278`  
**Production posture:** HOLD. This register does not change GitHub settings, merge, or deploy.  
**G02:** untouched and still fail-closed.

## Evidence register

| ID | Domain / gate | Current status | Evidence observed | What this does not prove | Next diagnostic action |
|---|---|---|---|---|---|
| CI-01 | Proposed required checks | PASS (proposal only) | `.github/branch-protection.proposed.json` requires `Node.js engine and SAAAE tests`, `Python recovery gate unit tests`, `CI workflow safety checks`, `Crimson Smoke UI validate`, and `Canonical World Directory validate`. The unsigned iOS compile is listed as non-required and is not removed. | The proposal is not applied in GitHub settings. | Owner review. Do not apply until the workflow changes are on `main`. |
| CI-02 | Checks that previously would not report | PASS (source) | Studio Surface Integrity now runs on `pull_request`. Canonical World Directory pull-request runs are no longer path-filtered. Crimson Smoke and Canonical World Directory jobs now have unique check names. | Source changes do not prove a future Actions run until that run completes. | Correlate the next pull-request check names to this commit. |
| CI-03 | Worker Route Security on Node 24 | PASS (local) | The workflow no longer passes `--experimental-default-type=module`. Local `node --check worker.js` and `node --test scripts/test-worker-route-security.mjs` passed on Node v24.24.0, 13/13. | Local Node 24 is not the GitHub runner log. | Read the Worker Route Security job log on the pull request that changes this workflow. |
| CI-04 | iOS scaffold | PARTIAL | The scaffold step now removes the committed `ios/` tree before copying the generated project, so the bundle-identifier check is not run against a mixed project. | The macOS job has not yet been re-run on this commit in this register. | Read the iOS job log after the pull-request run finishes. |
| CI-05 | G02 | BLOCKED | No G02 runner label, gate, or acceptance contract was changed. | This register does not clear G02. | Keep G02 fail-closed until the acceptance contract is independently verified. |
| CI-06 | Studio Sandbox Guard concurrency | PASS (source) | The concurrency group is now `studio-sandbox-guard-${{ github.workflow }}-${{ github.event.pull_request.number || github.ref }}`. Cancel-in-progress applies only inside that pull request or ref. | The source change does not prove a later Actions run until that run completes. | Confirm a later pull request no longer cancels this check. |
| CI-07 | Unsigned iOS runner acquisition | BLOCKED (GitHub capacity) | Jobs `164779825208` and `164779833279` used `runs-on: macos-15`, received no runner id, and were cancelled after about 15 minutes. Annotations: `The job was not acquired by Runner of type hosted even after multiple attempts` and `Due to capacity constraints, jobs targeting macOS arm64 runners may experience longer queue times.` Job `164784637460` on another pull request received runner `GitHub Actions 1000009374` the same evening. | A later successful acquisition does not prove the next run will get a Mac. | Owner re-runs the iOS job. Do not change the runner label to hide a capacity refusal. |
