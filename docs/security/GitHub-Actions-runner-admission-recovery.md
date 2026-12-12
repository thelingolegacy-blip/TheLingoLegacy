# GitHub Actions runner-admission recovery record

**Observed:** 2026-12-12 UTC  
**Repository:** `thelingolegacy-blip/TheLingoLegacy`  
**Status:** Root cause unconfirmed; no CI pass is claimed.

## Evidence collected

The Worker Route Security workflow, the repository Node/Python CI workflow, the Forge baseline, Flutter validation, UI smoke, and isolated hosted-runner probe have repeatedly completed with failure before executing a step.

For the latest inspected attempts:
- Worker Route Security job: empty step list, no job log URL.
- Node/Python CI jobs: empty step lists, no job log URLs.
- Flutter validation: all three platform jobs have empty step lists; no artifacts.
- Isolated hosted-runner probe: empty step list; no artifacts.
- Retrying failed jobs did not produce executed steps or logs.

This is a pre-step job/runner admission failure. It does **not** establish a source-code compilation or test failure.

The official GitHub Status page reported all systems operational and no incidents reported on December 12, 2026: https://www.githubstatus.com/. Do not label this a confirmed GitHub-wide outage.

## Owner-level diagnostic actions

1. Open the exact failed run in GitHub Actions and inspect the job summary/check-run annotations for the literal failure reason. Capture the message and timestamp before changing settings.
2. Check repository Settings → Actions → General:
   - Actions are enabled for the repository.
   - The configured workflow permissions are compatible with the read-only checkout and test workflows.
   - The repository is not blocked by an organization Actions policy or runner restriction.
3. Check the owning account/organization's Actions usage and spending budget, including any policy that prevents new hosted jobs from starting. Do not raise a budget or enable paid usage without explicit approval.
4. If the annotation identifies a runner-group or policy issue, correct only the specific policy and preserve the quarantined self-hosted G02 runner.
5. Rerun the existing isolated hosted-runner probe and the Worker Route Security workflow. Acceptance requires visible executed steps, exact-SHA checkout verification, logs, and artifacts where configured.
6. Only after runner admission is restored, run Flutter dependency resolution, generate and commit `pubspec.lock`, format, analyze, unit/widget tests, Android/iOS builds, and preserve checksums and build artifacts.

## Guardrails

- Do not switch workflows to the quarantined self-hosted runner.
- Do not remove checks, skip jobs, mark failures as successful, or accept local-only results as remote CI evidence.
- Do not change production secrets, Cloudflare settings, DNS, routes, payments, or databases as a CI workaround.
- Do not change billing settings or increase spending limits without explicit approval.
- Keep G02 FAIL/UNVERIFIED and PRs Draft until the exact-SHA evidence is independently reviewed.
