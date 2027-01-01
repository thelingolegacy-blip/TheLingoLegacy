# Portfolio elevation execution log — 2027-01-01

All times UTC. Production was not changed. G02 was not marked PASS.

| Start | Finish | Duration | Command / action | Result | Evidence |
|---|---|---|---|---|---|
| 2027-01-01T22:50:11Z | 2027-01-01T22:50:13Z | 2s | `npm test` on `main` | FAIL — 283/284; two-site lock failed because `evidenceSchema` is declared twice | `/tmp/portfolio-census/npm-test.log` |
| 2027-01-01T22:50:13Z | 2027-01-01T22:50:17Z | 4s | studio, surface-integrity, static-site, design-system, backup, smoke, Forge CI, static gates | mixed; Forge CI parse fail; static gates 32/38 | `/tmp/portfolio-census/validators.log` |
| 2027-01-01T22:50:37Z | 2027-01-01T22:50:37Z | <1s | `python3 -m compileall ops scripts/g02` | PASS | compile exit 0 |
| 2027-01-01T22:50:37Z | 2027-01-01T22:50:51Z | 14s | Python recovery + sentinel unittest on `main` | recovery 71/71 PASS; sentinel 15/18 FAIL | `/tmp/portfolio-census/python-*.log` |
| 2027-01-01T22:51:04Z | 2027-01-01T22:51:20Z | 16s | ruff + engine tests | ruff 45 findings; RNG 11, Forge 35, VSM 9, deluxe slots 8, game engines 57 PASS | `/tmp/portfolio-census/*.log` |
| 2027-01-01T22:51:47Z | 2027-01-01T22:53:23Z | 96s | static inventory + Playwright/axe census of 42 routes | recorded in census doc | `/tmp/portfolio-census/browser-census.json`; `/opt/cursor/artifacts/portfolio-census-2027-01-01/` |
| 2027-01-01T22:53:27Z | 2027-01-01T22:54:17Z | 50s | Lighthouse on `/`, `/kottons-code/`, `/studio-sites/`, `/thats-my-lingo/` | perf 100; kids/TML a11y 96 | `/tmp/portfolio-census/lh_*.json` |
| 2027-01-01T22:57:23Z | 2027-01-01T22:57:54Z | 31s | first after-fix test pass | registry PASS; studio PASS; integrity PASS; sentinel still 2 fixture fails; kids copy test fail | local logs |
| 2027-01-01T22:58:09Z | 2027-01-01T22:58:41Z | 32s | `npm test` after fixture/copy fixes | PASS — 315 node tests + 71 recovery + 18 sentinel | `/tmp/portfolio-census/npm-test-after2.log` |
| 2027-01-01T22:58:09Z | 2027-01-01T22:58:41Z | included | Forge CI `--manifest-only` on stacked branch | PASS | command output |
| 2027-01-01T22:58:09Z | 2027-01-01T22:58:41Z | included | `node scripts/run-static-gates.mjs` | FAIL 35/38 — remaining Vercel remnants and release-config consistency test | `/tmp/portfolio-census/static-gates-after.log` |
| 2027-01-01T22:58:46Z | 2027-01-01T22:59:10Z | 24s | after axe/overflow + parent-gate smoke | first pass contrast 3.18 on kickers; gate rejected 11 and accepted 12 | `/tmp/portfolio-census/browser-after.json` |
| 2027-01-01T22:59:20Z | 2027-01-01T22:59:33Z | 13s | remeasure KottonsCode after contrast fix | 0 axe, 0 console, 0 overflow on 8 kids routes + privacy | `/opt/cursor/artifacts/portfolio-elevation-after-2027-01-01/` |
| — | — | — | Flutter format/analyze | NOT RUN — Flutter/Dart not installed | — |
| — | — | — | Production deploy | NOT RUN — hold remains | — |

## Before / after on changed kids routes

| Route | Before axe | After axe | Before console | After console | Before overflow | After overflow |
|---|---:|---:|---:|---:|---|---|
| `/kottons-code/` | 1 | 0 | 0 | 0 | no | no |
| `/kottons-code/games/` | 1 | 0 | 1 | 0 | no | no |
| `/kottons-code/educators/` | 1 | 0 | 0 | 0 | no | no |
| `/kottons-code/book-1/` | 1 | 0 | 1 | 0 | no | no |
| `/kottons-code/coloring-pages/` | 1 | 0 | 1 | 0 | no | no |
| `/kottons-code/episodes/sunny-key/` | 1 | 0 | 0 | 0 | no | no |

Kids Lighthouse after: performance 100, accessibility 96, best practices 100. axe on the same page is 0; Lighthouse accessibility 96 is recorded as measured, not rounded up.
