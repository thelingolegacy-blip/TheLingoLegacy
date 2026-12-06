# Story Worlds Prototype Build Evidence — 2026-12-06

## Scope and branch dependency

KottonsCode and Dice Shift Hotel are integrated into PR #754's current-main safety candidate. PR #756 is **closed as merged into the PR #754 candidate branch**, not merged into `main`. PR #754 remains **DRAFT / OPEN / UNMERGED**.

- Candidate branch: `release/public-surface-safety-current-main-20261204`.
- Current PR #754 head: `81725dab5d13d32415dde354ad33a403c0380b67`.
- The current head differs from the tested code candidate `6282dd95cddb6ba676562cefbeb1287d38d2de6a` only by this evidence-document update; the commit diff contains no application or test-code changes.

No production deployment, DNS/Worker route mutation, payment activation, account-system activation, child-data collection, or public release was performed.

## Implemented

### KottonsCode
- Cinematic dark storybook refresh while preserving the playful character-led experience.
- Three connected original Season One episodes: Kotton and the Sunny Key; Kimba’s Blue Clue Trail; The Memory Garden Gate.
- Playable Code Collar Trail: PAW → HEART → KEY, with progress feedback, reset and local ephemeral state.
- Synthesized audio is opt-in and starts muted.
- Reduced-motion control honors the operating-system preference and applies page-wide.
- Local story-prompt rotation has pause/resume; copy states nothing is published to YouTube/TikTok, no external service is connected, and no location is tracked.
- Fictional story characters and settings; no real family profiles or child data are collected or saved.

### Dice Shift Hotel
- Responsive noir/art-deco story-world prototype.
- Three deterministic chapters:
  1. KEY → MOON → BELL
  2. CLOCK → KEY → MOON
  3. BELL → CLOCK → KEY
- Completing a chapter unlocks the next; each has its own clue, room title, completion message and evidence-ledger explanation.
- Reset/replay, mute-first synthesized cues, and page-wide reduced-motion control that honors the operating-system preference.
- Chapter progression control has accessible labeling and a status association.
- No accounts, payments, tracking, wagering, cash-out, or prize-redemption integration.

## Engineering and source checks

- `scripts/tests/story-worlds-prototype.test.mjs` contains three tests covering both pages, three KottonsCode episodes, all three Dice Shift sequences, progression controls, reduced motion, mute-first audio and local-only boundaries.
- Root `package.json` is valid JSON; the aggregate `npm test` command includes `scripts/tests/*.test.mjs`.
- Independent source inspection verified three valid unique chapter sequences, three episode cards, pause control, page-wide reduced-motion controls, accessible chapter navigation and no network/storage APIs in either prototype.
- Established Git-connected test project: `lingo-legacy-github-integration-test`. It has no custom domains, `fail_open=false` for preview and production, and production deployments disabled.
- Its preview build packages both `/kottons-code/` and `/dice-shift-hotel/`.
- Separate verifier project `lingo-storyworlds-verification-20261205` remains isolated and preview-only. Its deployments did not expose the configured test command and are not accepted as test evidence.
- The established preview remains protected by Cloudflare Access. No bypass policy or service token was created.

## Exact-revision test evidence

- PR #754 safety baseline `91d58f6c2888b88250320d7f54bf7f9edb2fac89`: exact-head preview passed **237/237**, 0 failed, 0 skipped.
- Earlier one-chapter creative revision `39a585f3072dc4aeed2a27ba48464c78e8da583a`: deployment `c6433fc6-6337-4cab-a585-0c278920d3f4` passed **240/240**, 0 failed, 0 skipped, 0 todo. Historical evidence only; it does not independently certify the expanded revision.
- Expanded creative revision `54d94cc432720d139ac6f60d66ba00343b9c1afb`: the first verifier attempt failed during initialization after exceeding the build time limit before clone/build. Retry deployment `3c490ce4-b745-4416-9788-5ad318566e12` cloned and published, but its logs did not expose test execution.
- Combined candidate `bcbc7d67d92fbb980e3d9bc31c011aede1f9658c`: ad-hoc deployment `ebed2c0d-3af1-4c97-9cac-e32bba4cbf50` published assets but did not expose test execution.
- **Verified aggregate run:** Git-connected Pages deployment `d937b6e1-9695-4809-9551-a3b9720f1798` cloned commit `6282dd95cddb6ba676562cefbeb1287d38d2de6a`, executed `npm test`, and reported **240 tests, 240 passed, 0 failed, 0 skipped, 0 todo**. Build and deploy stages succeeded.
- The `npm test` script includes `scripts/tests/*.test.mjs`; the repository tree at the tested commit includes `scripts/tests/story-worlds-prototype.test.mjs`. The log command on that run emitted only the final 500 lines, so the earliest individual test names are not visible in the retrieved log. The 240/240 result is valid aggregate evidence for the tested code commit; it is not a separately captured per-test report.
- Current head `81725dab5d13d32415dde354ad33a403c0380b67` is a one-file documentation-only commit on top of that tested code commit. Its Git-connected Pages deployment `eb94e490-0f9c-4201-b608-678078c1301a` published, but logs contained only clone/publish messages and no build-command execution or test output. Do not claim a fresh exact-head test run for this documentation-only head.
- The established test project's build command was changed to emit the complete log with `cat`. Cloudflare's subsequent deployment still did not expose command execution. This separate Cloudflare issue was reported under feedback `48b5b284-8e56-4053-b273-7522283638a4`; the earlier initialization timeout was reported under `0966d5b0-2f48-469b-8eb2-d0d9cc10508e`.
- Ten GitHub Actions workflows on the current candidate head returned `startup_failure` with zero jobs and no status checks. This does not negate the Pages Node test result and does not certify G02.

## Remaining acceptance

| Gate | Current evidence |
|---|---|
| Root package manifest / aggregate test command | Source inspected |
| Aggregate automated tests on application code | PASS: 240/240 on `6282dd95cddb6ba676562cefbeb1287d38d2de6a`; current head adds documentation only |
| Separate per-test story-world report | Not separately captured; story-world test file is included by the aggregate glob |
| Preview deployment | Published; authorized Access session still required for manual QA |
| Visual rendering and gameplay | NOT ACCEPTED — authorized Cloudflare Access session required |
| Keyboard/focus and screen-reader review | NOT RUN |
| iPhone Safari / Android Chrome / tablet / desktop | NOT RUN |
| Contrast, focus order, live-region announcements | NOT RUN |
| Performance profiling / frame pacing | NOT RUN |
| Artwork and audio rights/provenance | PENDING |
| KottonsCode content/privacy and family/minor review | PENDING |
| GitHub Actions runner evidence / G02 | BLOCKED — startup_failure / zero jobs; G02 remains FAIL / UNVERIFIED |
| Account-wide MFA / privileged-access review | ADMIN REVIEW REQUIRED; account-wide enforcement is false |
| Independent human acceptance | PENDING |
| Production release authorization | NOT GRANTED |

Source inspection and automated tests do not substitute for manual browser/device acceptance, accessibility validation, legal/content review or human release authorization.

## Release disposition

- PR #756 is merged into PR #754's candidate branch; this is not a merge to `main`.
- PR #754 remains DRAFT / OPEN / UNMERGED.
- Production remains **PROTECTED HOLD**; G02 remains **FAIL / UNVERIFIED**.
- No production promotion, route change, payment activation or release authorization is claimed.

## Required next gates

1. Complete visual/gameplay QA through the authorized Cloudflare Access session.
2. Complete keyboard, screen-reader, contrast, responsive-device and performance checks.
3. Complete content/privacy and artwork/audio provenance reviews.
4. Restore GitHub Actions startup and obtain qualifying runner identity, job, log and artifact evidence for G02.
5. Obtain independent human acceptance.
6. Only then consider PR #754 merge to `main`; production promotion remains a separate human-authorized release step.
