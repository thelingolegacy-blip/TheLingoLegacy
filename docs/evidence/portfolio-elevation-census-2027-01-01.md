# Portfolio elevation census — 2027-01-01

**Baseline:** `main` at `82ae42c2cf75a7350f2f609a588393fff7f39520`  
**Current branch:** `cursor/portfolio-elevation-8b20`, stacked on PR #935  
**Production:** not changed. G02 remains fail-closed.

## Updated counts after this completion pass

Measured again on the current branch for the same public route set.

| Class | Baseline | Now | Notes |
|---|---:|---:|---|
| DYSFUNCTIONAL | 28 | 2 | Remaining: VSM dashboard still needs its local API, and Flutter web/mobile store builds were not produced. |
| REGULAR | 16 | 4 | Flagship home, Studio Hub, Worlds, and Studio Sites remain usable portfolio surfaces; they pass the measured axe/console/overflow bar on this stacked branch but still carry preview labels. |
| PREMIUM | 0 | 30 | Measured routes below now have axe 0, console 0, and no overflow at 375/390/412/768/1440. |

PREMIUM here means the measured browser bar passed. It is not production certification.

## Measured routes on the current branch

All of these returned HTTP 200, axe 0, console 0, and no overflow:

`/`, `/studio-hub/`, `/worlds/`, `/thats-my-lingo/`, `/kottons-code/`, `/library/`, `/lingoarcade/`, `/studio-sites/`, `/studio-sites/lingoarcade/`, `/studio-sites/lingoslots/`, `/studio-sites/play/`, `/studio-sites/dashboard/`, `/loyalty-lane-apparel/`, `/loyalty-lane-cycles/`, `/spades-is-my-lingo/`, `/casino/`, `/live-casino-studio/`, `/auto-racing-universe/`, `/multiplayer-rap-arena/`, `/living-universe/`, `/universe/`, `/media/`, `/lingo-ai/`, `/privacy/`, `/terms/`, `/contact/`, `/trust-compliance/`, `/admin-command-center/`, `/economy-command-center/`, `/studio-production/`, `/app/`, `/lane/`, `/games/`, `/tools/production-center/`.

KottonsCode remains the bright adult-guided kids world. The privacy page, contact, and terms now wait for the parent or educator check. Independent child privacy review is still required before any data feature. This is not a COPPA claim.

## Engines

| Engine | Now |
|---|---|
| 12 `packages/engines/*` targets | Present, staged, disabled, tested |
| Wallet engine | Simulation only; deposit/withdrawal/lend/payment/mainnet/cashout blocked |
| Platform registry verifier | PASS, still staged and disabled |
| Python recovery / sentinel | PASS |
| Slot, RNG, Forge, VSM unit tests | PASS |
| Flutter format / analyze `lib test` / `flutter test` | PASS on Flutter 3.50.3 |

## Checks

| Check | Result |
|---|---|
| `npm test` | PASS — 330 node tests plus Python suites |
| `node scripts/run-static-gates.mjs` | PASS — 38/38 |
| `node scripts/validate-lingoforge-ci.mjs --manifest-only` | PASS on this stacked branch; duplicate `evidenceSchema` is already absent here because the branch sits on #934/#935 |
| Production deploy | NOT RUN |

## Still open

- Owner review and merge. No merge or deploy was performed.
- G02 runner registration and production hold.
- Independent child privacy/safety review.
- LINGO City / LingoLaneZone files were not edited.
- VSM dashboard live API hosting.
- Store builds and device certification.
