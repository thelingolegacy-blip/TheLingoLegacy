# Story Worlds Prototype Build Evidence — 2026-12-05

## Scope and branch dependency

Two playable story-world prototypes are being developed on an isolated branch. PR #756 is intentionally stacked on PR #754's public-surface safety candidate, so the creative work inherits the verified safety baseline without duplicating its diff.

No production deployment, DNS/Worker route mutation, payment activation, account-system activation, child-data collection, or public release was performed.

## Implemented

### KottonsCode
- Cinematic dark storybook refresh while preserving the playful character-led experience.
- Three connected original Season One episodes: Kotton and the Sunny Key; Kimba’s Blue Clue Trail; The Memory Garden Gate.
- Playable Code Collar Trail: PAW → HEART → KEY, with progress feedback, reset and local ephemeral state.
- Synthesized audio is opt-in and starts muted.
- Reduced-motion control honors the operating-system preference and applies page-wide.
- Local story-prompt rotation has pause/resume; copy explicitly states that nothing is published to YouTube/TikTok, no external service is connected, and no location is tracked.
- Fictional story characters and settings; no real family profiles or child data are collected or saved.

### Dice Shift Hotel
- Responsive noir/art-deco story-world prototype.
- Three deterministic chapters, each with three unique symbol placements:
  1. KEY → MOON → BELL
  2. CLOCK → KEY → MOON
  3. BELL → CLOCK → KEY
- Completing a chapter unlocks the next; each has its own clue, room title, completion message and evidence-ledger explanation.
- Reset/replay, mute-first synthesized cues, and page-wide reduced-motion control that honors the operating-system preference.
- Chapter progression control has accessible labeling and a status association.
- No accounts, payments, tracking, wagering, cash-out, or prize-redemption integration.

## Engineering and source checks

- `scripts/tests/story-worlds-prototype.test.mjs` covers both pages, three KottonsCode episodes, all three Dice Shift sequences, chapter progression controls, reduced motion, mute-first audio, and local-only boundaries.
- Root `package.json` is valid JSON and uses the validated aggregate Node test command, including the story-world tests.
- The isolated Pages test project's preview index links directly to both `/kottons-code/` and `/dice-shift-hotel/`; HTML quoting was corrected in the preview-only build command. Production deployments remain disabled.
- A dedicated verifier project, `lingo-storyworlds-verification-20261205`, was created with the same Git source and build command, an allowlist containing only this creative branch, `fail_open=false` in both environments, no custom domains, and production deployments disabled.
- Independent source inspection on head `4ae04b70de91a917671afe9f8c57253ac6d02589` verified three valid unique chapter sequences, three episode cards, pause control, page-wide reduced-motion controls, and no network/storage APIs in either prototype.

## Exact-revision test evidence

- PR #754 safety baseline: commit `91d58f6c2888b88250320d7f54bf7f9edb2fac89`; Git-connected Pages preview passed **237 tests, 237 passed, 0 failed, 0 skipped**.
- Earlier PR #756 one-chapter revision: commit `39a585f3072dc4aeed2a27ba48464c78e8da583a`; Git-connected Pages preview `c6433fc6-6337-4cab-a585-0c278920d3f4` passed **240 tests, 240 passed, 0 failed, 0 skipped, 0 todo**. This is historical evidence for the earlier one-chapter version only.
- The expanded three-chapter/three-episode revision is `4ae04b70de91a917671afe9f8c57253ac6d02589`. Its Git-connected Pages deployment remained stuck in `initialize` with no clone/build/test logs. I deleted that incomplete non-production preview record after documenting the failure; no production resources were touched.
- The earlier pre-stack attempt `ed999f820ac37786374750423dcd77dbf1f10ea1` had 228 tests with 224 passing and four inherited failures. The inherited fixes were brought in through PR #754's safety base.
- Cloudflare Pages build-submission/initialization failures were reported to Cloudflare (feedback submission `0966d5b0-2f48-469b-8eb2-d0d9cc10508e`).
- A new Git-connected build is required to execute the aggregate suite against the expanded current head. Do not transfer the earlier 240/240 result to the expanded revision.
- GitHub Actions on the upstream PR #754 head continue to fail with `startup_failure` and zero jobs. PR #756 is stacked on a non-main base; no Actions run is recorded for the current head. Pages tests do not establish G02 runner acceptance.

## Remaining acceptance

| Check | Current evidence |
|---|---|
| Root package manifest parses as JSON | PASS |
| Static source checks for both games and story series | PASS |
| Exact-head aggregate test for expanded 3-chapter revision | PENDING — Cloudflare Pages initialization issue |
| GitHub Actions jobs and artifacts | BLOCKED — startup_failure / zero jobs on upstream candidate |
| Preview route access | Protected by Cloudflare Access; unauthenticated browser rendering receives HTTP 302 |
| Visual, browser gameplay, keyboard and screen-reader review | NOT RUN — authorized Access session required |
| iPhone Safari / Android Chrome / tablet / desktop | NOT RUN |
| Focus order, contrast, screen-reader announcements | NOT RUN |
| Performance profiling / frame pacing | NOT RUN |
| Final artwork and audio rights/provenance | PENDING |
| KottonsCode content/privacy and family/minor review | PENDING |
| All Workers Access MFA policy / account-wide MFA | ADMIN REVIEW REQUIRED; current operator allow rule has no explicit MFA requirement and account-wide enforcement is false |

The source checks do not substitute for exact-head automated tests or browser/device acceptance. The preview is intentionally protected; no Access bypass or service token was created.

## Release disposition

- PR #756 remains DRAFT and unmerged, based on PR #754's safety branch.
- PR #754 remains DRAFT and unmerged.
- Production remains PROTECTED HOLD; G02 remains FAIL / UNVERIFIED.
- No production promotion, route change, payment activation, or release authorization is claimed.

## Required next gates

1. Recover exact-head Git-connected Pages build execution and pass the aggregate suite on the expanded current revision.
2. Complete visual and browser/device QA through the approved Cloudflare Access flow.
3. Complete accessibility, content/privacy and artwork/audio provenance reviews.
4. Restore GitHub Actions startup and obtain qualifying runner evidence for G02.
5. Obtain independent human acceptance.
6. Merge PR #754 first, then review/merge PR #756 separately; no production promotion without the release gates.
