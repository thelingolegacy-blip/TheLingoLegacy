# Story Worlds Prototype Build Evidence — 2026-12-06

## Scope and branch dependency

KottonsCode and Dice Shift Hotel are integrated into PR #754's current-main safety candidate. PR #756 is **closed as merged into the PR #754 candidate branch**, not merged into `main`. PR #754 remains **DRAFT / OPEN / UNMERGED**.

- Current PR #754 head before this evidence refresh: `5c9735b1a42d1bc4407e71e0355fa81f305655d`.
- Candidate branch: `release/public-surface-safety-current-main-20261204`.
- This head differs from the aggregate-tested application-code commit `6282dd95cddb6ba676562cefbeb1287d38d2de6a` only by evidence-document changes; the app and test code were unchanged.

No production deployment, DNS/Worker route mutation, payment activation, account-system activation, child-data collection, or public release was performed.

## Implemented

### KottonsCode
- Cinematic dark storybook refresh with three connected original Season One episodes: Kotton and the Sunny Key; Kimba’s Blue Clue Trail; The Memory Garden Gate.
- Playable Code Collar Trail: PAW → HEART → KEY, with progress feedback, reset and local ephemeral state.
- Synthesized audio is opt-in and starts muted.
- Reduced-motion control honors the operating-system preference and applies page-wide.
- Local story-prompt rotation has pause/resume; copy states nothing is published to YouTube/TikTok, no external service is connected, and no location is tracked.
- Fictional story characters and settings; no real family profiles or child data are collected or saved.

### Dice Shift Hotel
- Responsive noir/art-deco story-world prototype.
- Three deterministic chapters: KEY → MOON → BELL; CLOCK → KEY → MOON; BELL → CLOCK → KEY.
- Completing a chapter unlocks the next; each has its own clue, room title, completion message and evidence-ledger explanation.
- Reset/replay, mute-first synthesized cues, and page-wide reduced-motion control that honors the operating-system preference.
- Chapter progression control has accessible labeling and a status association.
- No accounts, payments, tracking, wagering, cash-out, or prize-redemption integration.

## Engineering and source checks

- `scripts/tests/story-worlds-prototype.test.mjs` contains three tests covering both pages, all episodes/chapters, progression, reduced motion, mute-first audio and local-only boundaries.
- Root `package.json` is valid JSON; aggregate `npm test` includes `scripts/tests/*.test.mjs`.
- Independent source inspection verified three valid unique chapter sequences, three episode cards, pause control, page-wide reduced-motion controls, accessible chapter navigation and no network/storage APIs in either prototype.
- Established Git-connected test project: `lingo-legacy-github-integration-test`; no custom domains; `fail_open=false` in preview and production; production deployments disabled.
- Preview packages both `/kottons-code/` and `/dice-shift-hotel/` and remains protected by Cloudflare Access. No bypass policy or service token was created.
- Separate verifier project `lingo-storyworlds-verification-20261205` remains isolated and preview-only. Its deployments did not expose the configured test command and are not accepted as test evidence.

## Exact-revision test evidence

- PR #754 safety baseline `91d58f6c2888b88250320d7f54bf7f9edb2fac89`: exact-head preview passed **237/237**, 0 failed, 0 skipped.
- Earlier one-chapter creative revision `39a585f3072dc4aeed2a27ba48464c78e8da583a`: deployment `c6433fc6-6337-4cab-a585-0c278920d3f4` passed **240/240**, 0 failed, 0 skipped, 0 todo. Historical evidence only.
- **Aggregate suite PASS:** Git-connected Pages deployment `d937b6e1-9695-4809-9551-a3b9720f1798` executed `npm test` on commit `6282dd95cddb6ba676562cefbeb1287d38d2de6a` and reported **240 tests, 240 passed, 0 failed, 0 skipped, 0 todo**. Build and deploy stages succeeded.
- **Story-world tests PASS:** Git-connected Pages deployment `00e34302-a268-4b85-a298-247c98917c49` cloned commit `5c9735b1a42d1bc4407e71e0355fa81f305655d`, executed the configured `npm test` command, and its logs explicitly show:
  - `ok 101 - KottonsCode exposes the cinematic refresh and playable trail`
  - `ok 102 - Dice Shift Hotel exposes the complete deterministic chapter loop`
  - `ok 103 - both story worlds are local-only, mute-first prototypes`
- That build and deploy stages both succeeded. The build command is chained so a non-zero `npm test` exit would fail the build. Cloudflare's log response was capped at 1,000 lines, so the final aggregate TAP summary was not returned for this run; the prior 240/240 summary is from the same application/test code, with only documentation changes between the commits.
- The immediately preceding deployment `eb94e490-0f9c-4201-b608-678078c1301a` published but did not expose command execution or test output. The subsequent `00e34302` run did execute the command and expose the three story-world test passes.
- Cloudflare reported inconsistent Pages build execution/logging. Feedback submissions: `48b5b284-8e56-4053-b273-7522283638a4` (command/logging inconsistency) and `0966d5b0-2f48-469b-8eb2-d0d9cc10508e` (initialization timeout).
- Ten GitHub Actions workflows on the candidate line returned `startup_failure` with zero jobs and no status checks. This does not negate the Pages Node test result and does not certify G02.

## Remaining acceptance

| Gate | Current evidence |
|---|---|
| Root package manifest / aggregate test command | PASS — source inspected |
| Aggregate automated tests | PASS — 240/240 on application-code commit `6282dd95cddb6ba676562cefbeb1287d38d2de6a` |
| KottonsCode / Dice Shift automated checks | PASS — all three story-world tests explicitly `ok` on `5c9735b1a42d1bc4407e71e0355fa81f305655d` |
| Preview deployment | PASS — preview published; authorized Access session still required for manual QA |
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
