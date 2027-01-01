# Portfolio elevation census — 2027-01-01

**Baseline:** `main` at `82ae42c2cf75a7350f2f609a588393fff7f39520`  
**Current branch:** `cursor/portfolio-elevation-8b20`, stacked on PR #935  
**Production:** not changed. G02 remains fail-closed.

## Before / after counts

| Class | Baseline on `main` | After earlier completion pass | Now |
|---|---:|---:|---:|
| DYSFUNCTIONAL | 28 | 2 | 0 measured surfaces |
| REGULAR | 16 | 4 | 0 |
| PREMIUM | 0 | 30 | 35 |

PREMIUM here means the measured browser bar passed: HTTP 200, axe 0, console 0, and no overflow at 375/390/412/768/1440. It is not production certification. Preview labels on the flagship, Worlds, Studio Hub, and Studio Sites remain because those destinations are still uncertified.

The earlier remaining items were Flagship home, Studio Hub, Worlds, Studio Sites, the VSM dashboard, and Flutter store builds. Studio Hub and Studio Sites still used emoji or symbol glyphs; those were replaced with the shared SVG icon set. The VSM dashboard now loads on the local VSM server and on the static preview without console errors. Flutter Android/iOS store builds were not produced: this VM has no Android SDK, and store signing was not attempted.

## Measured routes on the current branch

All of these returned HTTP 200, axe 0, console 0, and no overflow:

`/`, `/studio-hub/`, `/worlds/`, `/thats-my-lingo/`, `/kottons-code/`, `/library/`, `/lingoarcade/`, `/studio-sites/`, `/studio-sites/lingoarcade/`, `/studio-sites/lingoslots/`, `/studio-sites/play/`, `/studio-sites/dashboard/`, `/loyalty-lane-apparel/`, `/loyalty-lane-cycles/`, `/spades-is-my-lingo/`, `/casino/`, `/live-casino-studio/`, `/auto-racing-universe/`, `/multiplayer-rap-arena/`, `/living-universe/`, `/universe/`, `/media/`, `/lingo-ai/`, `/privacy/`, `/terms/`, `/contact/`, `/trust-compliance/`, `/admin-command-center/`, `/economy-command-center/`, `/studio-production/`, `/app/`, `/lane/`, `/games/`, `/tools/production-center/`.

This pass remeasured `/`, `/studio-hub/`, `/worlds/`, and `/studio-sites/` at all five widths. The VSM dashboard was remeasured at `http://127.0.0.1:8787/` with the local API online, and at `/vsm/dashboard/` on the static preview with the API correctly offline.

KottonsCode remains the bright adult-guided kids world. The privacy page, contact, and terms wait for the parent or educator check. Independent child privacy review is still required before any data feature. This is not a COPPA claim.

## Engines

| Engine | Now |
|---|---|
| 12 `packages/engines/*` targets | Present, staged, disabled, tested |
| Wallet engine | Simulation only; deposit/withdrawal/lend/payment/mainnet/cashout blocked |
| Platform registry verifier | PASS, still staged and disabled |
| Python recovery / sentinel | PASS |
| Slot, RNG, Forge, VSM unit tests | PASS |
| Flutter format / analyze `lib test` / `flutter test` | PASS on Flutter 3.50.3 |
| Flutter web release build | PASS — `build/web` produced locally; not a store build |

## Checks

| Check | Result |
|---|---|
| `node --test packages/engines/*/test/*.test.mjs` | PASS — 13 |
| Wallet real-money kinds | PASS — deposit, withdrawal, lend, payment, mainnet, cashout blocked |
| `node scripts/verify-platform-registries.mjs` | PASS — staged, disabled |
| `node scripts/test-verify-release-config-consistency.mjs` | PASS — 10/10 |
| `node scripts/run-static-gates.mjs` | PASS — 38/38 |
| HTML scan for retired Vercel page references | PASS — no matches in `*.html` |
| `dart format --output=none --set-exit-if-changed lib test` | PASS |
| `flutter analyze lib test` | PASS |
| `flutter test` | PASS — 38 |
| `flutter build web --release` | PASS |
| Production deploy | NOT RUN |

## Still open

- Owner review and merge. No merge or deploy was performed.
- G02 runner registration and production hold.
- Independent child privacy/safety review.
- LINGO City / LingoLaneZone files were not edited.
- VSM production hosting. The local dashboard works; the production bridge stays disabled.
- Flutter Android/iOS store builds and device certification.
