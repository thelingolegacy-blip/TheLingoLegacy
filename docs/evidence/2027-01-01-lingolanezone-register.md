# LingoLaneZone execution and improvement register

Date: 2027-01-01  
Branch: `cursor/lingolanezone-city-4f34`  
Base: `82ae42c2cf75a7350f2f609a588393fff7f39520`  
Environment: local preview only  
Production changed: no  
Deployed: no

## Rubric

1 = absent. 2 = named only. 3 = partial and lightly tested. 4 = implemented, tested, and usable in preview. 5 = implemented, tested, fail-closed, and measured for accessibility.

## Scorecard

Before scores are the first review. After scores follow the tested improvements below.

| Component | Clarity before → after | Reuse before → after | Safety | Testability before → after |
|---|---|---|---|---|
| Lighthouse | 4 → 4 | 4 → 4 | 5 | 4 → 4 |
| Billboards | 4 → 4 | 4 → 4 | 4 | 4 → 4 |
| Sculptures | 4 → 4 | 4 → 4 | 4 | 3 → 4 |
| Tunnels | 3 → 4 | 4 → 4 | 5 | 4 → 4 |
| Storage | 4 → 4 | 4 → 4 | 5 | 4 → 4 |
| News | 3 → 4 | 4 → 4 | 4 | 3 → 4 |
| Bridge | 4 → 4 | 4 → 4 | 4 | 4 → 4 |
| Welcome Center | 4 → 4 | 4 → 4 | 4 | 4 → 4 |
| Mall | 4 → 4 | 4 → 4 | 5 | 4 → 4 |
| Transit | 4 → 4 | 4 → 4 | 4 | 5 → 5 |
| Fleet | 4 → 4 | 4 → 4 | 4 | 5 → 5 |
| Security | 4 → 4 | 4 → 4 | 5 | 4 → 4 |
| Residential | 3 → 4 | 3 → 4 | 4 | 4 → 4 |
| Commercial | 3 → 4 | 3 → 4 | 4 | 4 → 4 |
| Community | 3 → 4 | 3 → 4 | 4 | 4 → 4 |
| Wallet | 4 → 4 | 4 → 4 | 5 | 5 → 5 |

## Improvement register

Applied and retested:
- Sculptures testability: acceptance test checks five world color pairs.
- Tunnels clarity: public lock message says contents stay hidden. Acceptance test checks that text.
- News clarity and testability: SAMPLE changelog and incident watch are present even on an empty ledger.
- Residential, Community, and Commercial clarity and reuse: tests check no address fields, no contact details, manager deadlines, and shared-folder visibility.
- Boot ledger now records canon loads, component loads, HTTP smoke checks, and Lighthouse health.

Left open:
- Shared studio boot overlay still causes layout shift.
- Live gates API is absent on the static preview.
- Real-money wallet qualification remains blocked.
- Pre-existing `evidenceSchema` failure is untouched.

## Startup blockers

Safe, tested, reversible:
- Local preview boot on port 4177. Rollback: stop the process.
- Surface registration for `/lingolanezone/`. Rollback: revert the commit.

Protected, untouched:
- G02, change freeze, fail-closed defaults, production deploy, checkout, gate mutation, real-money wallet actions.

## Checks

| Check | Result |
|---|---|
| City Node tests | PASS, 17 tests |
| Python wallet journal checker | PASS, 5 tests |
| `python3 -m unittest discover -s ops/recovery/tests -p 'test_*.py'` | PASS, 71 tests |
| `ops/sentinel` unittest | FAIL, 3 failures; same command fails on the unmodified tree |
| Boot smoke | PASS, 11 canon loads, Lighthouse health PASS |
| `npm test` | pre-existing `evidenceSchema` failure remains |

Boot ledger: `docs/evidence/lingolanezone-boot-ledger.json`.
