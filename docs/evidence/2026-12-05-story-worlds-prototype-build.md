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
- PR #756 inherits the public-surface safety fixes and baseline regression tests from PR #754.

## Exact-revision test evidence

- Earlier PR #754 safety baseline: commit `91d58f6c2888b88250320d7f54bf7f9edb2fac89`; Cloudflare Pages Git-connected preview build/test succeeded with **237 tests passed, 0 failed, 0 skipped**.
- PR #756 pre-merge test attempt: commit `ed999f820ac37786374750423dcd77dbf1f10ea1`; **228 tests, 224 passed, 4 failed**. The four failures exposed inherited defects in the beacon test import, the D’USSE canonical-brand regression fixture, the Doughboys Waterline fixture, and the VSM bot registry path.
- I ported the already verified safety-baseline fixes into PR #756, then created a two-parent merge commit to stack PR #756 on PR #754. The current stack head before this evidence-file update is `e53636acd6af71f1a51d0488b4cf993bedcdad70`.
- A Cloudflare Pages ad-hoc preview for that merge commit deployed successfully at `https://68f10b1e.lingo-legacy-github-integration-test.pages.dev`. **This was an ad-hoc deployment; its logs do not show the configured `npm test` build command or a test summary. It is deployment evidence only, not test evidence.**
- **Git-connected Pages verification succeeded on commit `3495c398a0fbc0980b7008da31b666542d383d6d`**: deployment `14607510-703f-4a1a-9d98-e9e6decd3eb5` ran the configured aggregate `npm test` command and recorded **240 tests, 240 passed, 0 failed, 0 skipped, 0 todo**. Build and deploy stages both succeeded. The preview project has production deployments disabled.
- The evidence-file update that follows this result is documentation-only; the new document commit must be rerun by the Git-connected Pages pipeline before it is called the final exact-head check.
- GitHub Actions on the preceding implementation merge head `e53636acd6af71f1a51d0488b4cf993bedcdad70` produced ten `startup_failure` runs with zero jobs. The documentation-only head `3495c398a0fbc0980b7008da31b666542d383d6d` has no Actions run recorded. Pages test success is not G02 runner acceptance.

## Source checks and remaining acceptance

| Check | Current evidence |
|---|---|
| Root package manifest parses as JSON | PASS |
| Story-world source assertions | Present; exact-head test execution pending |
| Public-surface safety baseline | Inherited from PR #754 |
| Git-connected `npm test` on `3495c398a0fbc0980b7008da31b666542d383d6d` | PASS — 240/240; documentation-only follow-up head requires repeat |
| GitHub Actions jobs and artifacts | BLOCKED — startup_failure / zero jobs |
| Browser gameplay and rendered visual review | NOT RUN |
| iPhone Safari / Android Chrome / tablet / desktop | NOT RUN |
| Keyboard, focus, screen-reader, contrast acceptance | NOT RUN |
| Performance profiling / frame pacing | NOT RUN |
| Final artwork and audio rights/provenance | PENDING |
| KottonsCode content/privacy and family/minor review | PENDING |

The source-level checks are not browser acceptance. The ad-hoc Pages deployment is not a test pass. The 237/237 result belongs to PR #754's exact SHA; the 240/240 result belongs to PR #756 commit `3495c398a0fbc0980b7008da31b666542d383d6d`.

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
