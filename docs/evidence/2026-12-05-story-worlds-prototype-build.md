# Story Worlds Prototype Build Evidence — 2026-12-05

## Scope and branch dependency

This is a source-only implementation of two playable story-world vertical slices. PR #756 is intentionally stacked on PR #754, `release/public-surface-safety-current-main-20261204`, so the creative work inherits the verified public-surface safety baseline without duplicating its diff.

No production deployment, DNS/Worker route mutation, payment activation, account-system activation, child-data collection, or public release was performed.

## Implemented

### KottonsCode
- Cinematic dark storybook refresh while preserving the playful character-led experience.
- Playable Code Collar Trail: PAW → HEART → KEY, with reset and local ephemeral progress.
- Synthesized sound is opt-in and starts muted.
- Reduced-motion control now honors the operating-system preference and applies page-wide.
- Local story-prompt rotation has a pause/resume control; copy now explicitly states that prompts are not published to YouTube or TikTok and that no external service or location tracking is connected.
- Fictional story characters and settings are distinguished from real family profiles or live map data.

### Dice Shift Hotel
- Responsive noir/art-deco story-world prototype.
- Playable deterministic Chapter 01 puzzle: KEY → MOON → BELL.
- Four selectable symbol tokens, three room slots, local evidence ledger, completion state, reset/replay, mute-first synthesized cues, and reduced-motion control.
- No accounts, payment, tracking, wagering, cash-out, or prize-redemption integration.

### Test and evidence changes
- `scripts/tests/story-worlds-prototype.test.mjs` verifies both routes, puzzle sequences, controls, reduced-motion behavior, mute-first audio, and local-only boundaries.
- Root `package.json` uses the validated aggregate Node test command and includes `scripts/tests/*.test.mjs`, which includes the story-world tests.
- The isolated Pages test project's preview index now links directly to both `/kottons-code/` and `/dice-shift-hotel/`; HTML quoting was corrected in the preview-only build command. The project's production-deployment switch remains disabled.
- PR #756 inherits the public-surface safety fixes and baseline regression tests from PR #754.

## Exact-revision test evidence

- Earlier PR #754 safety baseline: commit `91d58f6c2888b88250320d7f54bf7f9edb2fac89`; Cloudflare Pages Git-connected preview build/test succeeded with **237 tests passed, 0 failed, 0 skipped**.
- PR #756 pre-stack test attempt: commit `ed999f820ac37786374750423dcd77dbf1f10ea1`; **228 tests, 224 passed, 4 failed**. The failures exposed inherited defects in the beacon test import, D’USSE canonical-brand fixture, Doughboys Waterline fixture, and VSM bot registry path. Those fixes were brought in through the PR #754 safety base.
- PR #756 is now a two-parent stack on PR #754. Its current code revision before this evidence-only update is `8c1423f944d0ca9d758f7ff93edc91ec1b0e43a5`.
- **Exact-head Git-connected Pages verification passed** on that code revision: deployment `298d42e7-3188-4666-a815-5a9ed5fadd6a`, URL `https://298d42e7.lingo-legacy-github-integration-test.pages.dev`; aggregate `npm test` recorded **240 tests, 240 passed, 0 failed, 0 skipped, 0 todo**. Build and deploy stages succeeded. The preview project has production deployments disabled.
- The final source changes include page-wide reduced-motion controls for both properties, honoring the operating-system preference; KottonsCode story rotation can be paused/resumed.
- This document-only update does not change application source. The Git-connected Pages pipeline is rerun on the resulting evidence head and the exact resulting SHA/deployment are recorded in the latest PR #756 verification comment.
- The ad-hoc Pages deployment `68f10b1e-e476-4318-92a7-35249ced360b` is not counted as test evidence; it deployed but did not execute the configured `npm test` command.
- GitHub Actions on the preceding implementation merge head `e53636acd6af71f1a51d0488b4cf993bedcdad70` produced ten `startup_failure` runs with zero jobs. PR #756 is now stacked on PR #754's non-main base, and no GitHub Actions run is recorded for the current stacked head. Pages test success is not G02 runner acceptance.

## Source checks and remaining acceptance

| Check | Current evidence |
|---|---|
| Root package manifest parses as JSON | PASS |
| KottonsCode and Dice Shift source tests in aggregate suite | PASS — included in 240/240 |
| Public-surface safety baseline | Inherited from PR #754 |
| Git-connected `npm test` on `8c1423f944d0ca9d758f7ff93edc91ec1b0e43a5` | PASS — 240/240; evidence-only follow-up head is being rechecked |
| GitHub Actions jobs and artifacts | BLOCKED — startup_failure / zero jobs on preceding implementation head |
| Preview route access | Protected by Cloudflare Access; unauthenticated browser rendering receives HTTP 302 |
| Visual, browser gameplay, keyboard and screen-reader review | NOT RUN — authorized Access session required |
| iPhone Safari / Android Chrome / tablet / desktop | NOT RUN |
| Focus order, contrast, screen-reader announcements | NOT RUN |
| Performance profiling / frame pacing | NOT RUN |
| Final artwork and audio rights/provenance | PENDING |
| KottonsCode content/privacy and family/minor review | PENDING |
| All Workers Access MFA policy / account-wide MFA | ADMIN REVIEW REQUIRED; current operator allow rule has no explicit MFA requirement and account-wide enforcement is false |

The source and aggregate tests do not substitute for browser/device acceptance. The preview is intentionally protected; no Access bypass or service token was created. The 237/237 result belongs to PR #754's exact SHA; the 240/240 result belongs to PR #756 code revision `8c1423f944d0ca9d758f7ff93edc91ec1b0e43a5`.

## Release disposition

- PR #756 remains DRAFT and unmerged, based on PR #754's release-safety branch.
- PR #754 remains DRAFT and unmerged.
- Production remains PROTECTED HOLD; G02 remains FAIL / UNVERIFIED.
- No production promotion, route change, payment activation, or release authorization is claimed.

## Required next gates

1. Execute the Git-connected Pages build and aggregate Node tests against the final PR #756 head; retain exact deployment logs and test totals.
2. Restore GitHub Actions startup and obtain real jobs, logs, and artifacts; do not infer G02 acceptance from Pages.
3. Browser-test both routes on iPhone Safari, Android Chrome, tablet, and desktop.
4. Verify gameplay completion, reset/replay, keyboard/focus order, screen-reader announcements, audio opt-in, reduced motion, contrast, and performance.
5. Approve final artwork/audio provenance and complete content/privacy review, including the existing KottonsCode family-name/minor-publication restriction.
6. Obtain independent human acceptance before merging PR #754, then PR #756, or promoting any public/production surface.
