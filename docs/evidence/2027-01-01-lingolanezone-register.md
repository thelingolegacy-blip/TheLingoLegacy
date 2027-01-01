# LingoLaneZone execution and improvement register

Date: 2027-01-01  
Branch: `cursor/lingolanezone-city-4f34`  
Base: `82ae42c2cf75a7350f2f609a588393fff7f39520`  
Environment: local preview only  
Production changed: no  
Deployed: no

## Rubric

1 = absent. 2 = named only. 3 = partial and lightly tested. 4 = implemented, tested, and usable in preview. 5 = implemented, tested, fail-closed, and measured for accessibility.

Scores below are the post-fix pass. The first welcome screenshots clipped the heading and broke checkbox layout. Those quick wins were applied and rechecked.

## Scorecard

| Component | Clarity | Reuse | Safety | Testability | Evidence |
|---|---:|---:|---:|---:|---|
| Lighthouse | 4 | 4 | 5 | 4 | Read-only gates; local snapshot labeled when the API is absent |
| Billboards | 4 | 4 | 4 | 4 | Ad label, SAMPLE, under-18 filter tests |
| Sculptures | 4 | 4 | 4 | 3 | Registry and UI; no separate engine test beyond surface load |
| Tunnels | 3 | 4 | 5 | 4 | Public view hides detail; elevated access tested |
| Storage | 4 | 4 | 5 | 4 | Two-person rule; deletion stays disabled |
| News | 3 | 4 | 4 | 3 | Fed from the in-memory ledger |
| Bridge | 4 | 4 | 4 | 4 | Bridged Gap distinguished; handoffs read-only |
| Welcome Center | 4 | 4 | 4 | 4 | Onboarding and routing; desktop and mobile screenshots |
| Mall | 4 | 4 | 5 | 4 | Checkout off; SAMPLE slots; food courts |
| Transit | 4 | 4 | 4 | 5 | Deterministic routes, headways, checkpoints |
| Fleet | 4 | 4 | 4 | 5 | Dispatch and tow authorization tests |
| Security | 4 | 4 | 5 | 4 | Fail-closed access tests; RAZOR remains planned |
| Residential | 3 | 3 | 4 | 4 | SAMPLE spaces; no addresses |
| Commercial | 3 | 3 | 4 | 4 | Manager view denied for visitors |
| Community | 3 | 3 | 4 | 4 | Opt-in SAMPLE profiles |
| Wallet | 4 | 4 | 5 | 5 | Balanced ledger, idempotency, crash, rebuild, hard blocks |

## Improvement register

Quick wins applied:
- Welcome heading scroll and checkbox layout. Acceptance: desktop and mobile screenshots show the heading and labeled interests.
- Hide the shared studio sound control whose accessible name did not match its visible label. Acceptance: axe violations = 0 on welcome, lighthouse, wallet, mall, transit, commercial.
- Wallet hard blocks for deposit, withdrawal, lending, credit, and on-chain actions. Acceptance: passing fail-closed tests.

Larger items left open:
- Layout shift from the shared studio boot overlay. Desktop CLS 0.747, mobile CLS 0.758. Changing the shared runtime is outside this city surface.
- Live `/api/v1/platform/gates` is unavailable on the static preview, so Lighthouse shows the labeled local snapshot.
- Server-side wallet persistence, approved payment provider, and legal/tax qualification.
- LINGOtalent handoff stays a placeholder until that surface is on main.

## Protected guards left untouched

- G02 runner gate
- Change freeze
- Fail-closed defaults
- Production deploy and promotion
- Checkout and real-money wallet actions
- Gate mutation

## Checks

| Check | Result |
|---|---|
| `node --test scripts/tests/lingolanezone-core.test.mjs scripts/tests/lingolanezone-wallet-logistics.test.mjs` | PASS, 16 tests |
| `PYTHONPATH=. python3 -m unittest scripts.tests.test_lingolanezone_wallet_check` | PASS, 5 tests |
| `node studio/runtime/surface-integrity.js` | PASS, lingolanezone registered |
| `node scripts/lingolanezone-boot.mjs` | PASS, local preview |
| axe-core on six city views | PASS, 0 violations after the sound-control fix |
| Lighthouse desktop | performance 68, accessibility 100, best practices 96 |
| Lighthouse mobile | performance 76, accessibility 100, best practices 96 |
| `npm test` | 299 passed, 1 failed: pre-existing duplicate `evidenceSchema` in `scripts/validate-lingoforge-ci.mjs` |

Boot ledger: `docs/evidence/lingolanezone-boot-ledger.json`.
