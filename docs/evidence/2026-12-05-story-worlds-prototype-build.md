# Story Worlds Prototype Build Evidence — 2026-12-06

## Scope and branch dependency

KottonsCode and Dice Shift Hotel are integrated into PR #754's current-main safety candidate. PR #756 is **closed as merged into the PR #754 candidate branch**, not merged into `main`. PR #754 remains **DRAFT / OPEN / UNMERGED**.

- Combined candidate before this evidence refresh: `bcbc7d67d92fbb980e3d9bc31c011aede1f9658c`.
- PR #754 base: `main`.
- Candidate branch: `release/public-surface-safety-current-main-20261204`.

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

- `scripts/tests/story-worlds-prototype.test.mjs` covers both pages, three KottonsCode episodes, all three Dice Shift sequences, progression controls, reduced motion, mute-first audio and local-only boundaries.
- Root `package.json` is valid JSON; the aggregate `npm test` script includes `scripts/tests/*.test.mjs`, which includes the story-world test file.
- Independent source inspection verified three valid unique chapter sequences, three episode cards, pause control, page-wide reduced-motion controls, accessible chapter navigation and no network/storage APIs in either prototype.
- Cloudflare verifier project: `lingo-storyworlds-verification-20261205`; no custom domains; `fail_open=false` for preview and production; production deployments disabled.
- The verifier project now allowlists both the creative branch and PR #754 candidate branch. Its build command explicitly prints Node/npm versions, runs `npm test` without redirecting output, then packages the two preview experiences.
- The verifier's Pages preview remains behind Cloudflare Access. No bypass policy or service token was created.

## Exact-revision test evidence

- PR #754 safety baseline `91d58f6c2888b88250320d7f54bf7f9edb2fac89`: exact-head preview passed **237/237**, 0 failed, 0 skipped.
- Earlier one-chapter creative revision `39a585f3072dc4aeed2a27ba48464c78e8da583a`: deployment `c6433fc6-6337-4cab-a585-0c278920d3f4` passed **240/240**, 0 failed, 0 skipped, 0 todo. Historical evidence only; it does not certify the expanded three-episode/three-chapter version.
- Expanded creative revision `54d94cc432720d139ac6f60d66ba00343b9c1afb`: the first verifier attempt failed during initialization after exceeding the build time limit before clone/build. Cloudflare retry deployment `3c490ce4-b745-4416-9788-5ad318566e12` cloned the exact commit and published, but its logs did not expose the configured test command or test summary. It is **not accepted as aggregate test evidence**.
- Combined candidate `bcbc7d67d92fbb980e3d9bc31c011aede1f9658c`: an ad-hoc Pages deployment `ebed2c0d-3af1-4c97-9cac-e32bba4cbf50` cloned and published, but its logs also did not show the build command or test summary. It is **not accepted as aggregate test evidence**.
- This evidence refresh commit is intended to trigger a Git-connected preview from the allowlisted PR #754 candidate branch using the explicit visible-output test command. Record a test PASS only if that Git-connected deployment's logs contain the Node/npm versions and the complete `npm test` summary for its exact commit.
- GitHub Actions on PR #754 candidate head `bcbc7d67d92fbb980e3d9bc31c011aede1f9658c`: ten workflows returned `startup_failure`; no jobs or status checks were reported. This does not establish application test results or G02 acceptance.

## Remaining acceptance

| Gate | Current evidence |
|---|---|
| Root package manifest / aggregate test script | Source inspected; aggregate run on expanded combined candidate pending |
| Exact-head aggregate automated tests | PENDING — require visible Git-connected build output and full test summary |
| Preview deployment | Earlier preview published; final candidate preview must be linked to exact Git-connected test run |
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

Source inspection is not a substitute for automated runtime tests, manual browser/device acceptance, accessibility validation or legal/content review.

## Release disposition

- PR #756 is merged into PR #754's candidate branch; this is not a merge to `main`.
- PR #754 remains DRAFT / OPEN / UNMERGED.
- Production remains **PROTECTED HOLD**; G02 remains **FAIL / UNVERIFIED**.
- No production promotion, route change, payment activation or release authorization is claimed.

## Required next gates

1. Execute and record the visible-output aggregate suite on the exact Git-connected candidate commit.
2. Confirm the candidate preview is accessible through the authorized Cloudflare Access session and complete visual/gameplay QA.
3. Complete keyboard, screen-reader, contrast, responsive-device and performance checks.
4. Complete content/privacy and artwork/audio provenance reviews.
5. Restore GitHub Actions startup and obtain qualifying runner identity, job, log and artifact evidence for G02.
6. Obtain independent human acceptance.
7. Only then consider PR #754 merge to `main`; production promotion remains a separate human-authorized release step.
