# Portfolio elevation census — 2027-01-01

**Baseline commit:** `82ae42c2cf75a7350f2f609a588393fff7f39520` (`main`)  
**Upgrade branch base:** stacked on `cursor/visuals-sound-assets-d56b` (`15e847bb4e4e330e6fed26dcc44d015bfe766b05`, PR #935), which is stacked on PR #934.  
**Measurement host:** local static server `http://127.0.0.1:8765`  
**Production:** not changed. G02 remains fail-closed.

Classification:

- **DYSFUNCTIONAL:** broken tests/builds, console errors, missing assets, axe failures, mobile overflow, dead “coming soon” destinations, or syntax errors.
- **REGULAR:** loads and is usable, but still below the shared premium bar.
- **PREMIUM:** measured 0 axe violations, 0 console errors, no overflow at 375/390/412/768/1440, and no startup clutter on the measured page.

Lighthouse was run on four baseline pages only. Flutter/Dart were not installed on this VM, so Flutter lanes are **BLOCKED / NOT RUN**.

## Counts (baseline, 42 measured public routes + engines)

| Class | Count | Names |
|---|---:|---|
| DYSFUNCTIONAL | 28 | KottonsCode home/games/educators/book/coloring/episode; That’s My Lingo overflow; Loyalty Lane Cycles; Spades; Casino; Live Casino Studio; Auto Racing; Rap Arena; Living Universe; Universe; Privacy; Terms; Contact; Trust; Admin Command Center; Economy Command Center; Studio Production; VSM dashboard; Production Center; Python Sentinel validator tests; platform registry verifier; 12 declared `packages/engines/*` targets that are absent |
| REGULAR | 16 | Flagship home; Studio Hub; Worlds directory; Library; LINGOarcade root; Studio Sites portal/arcade/slots/play/dashboard; Oasis store/slice; Loyalty Lane Apparel; Media; LINGOai; App; Lane; Games; Python G02 recovery suite; RNG/Forge/VSM/slot/TML engines |
| PREMIUM | 0 | No measured surface met every premium predicate on `main`. Several pages scored 0 axe / 0 console / 0 overflow, but still carried shared HUD, emoji, test controls, or unfinished copy. |

The route table below is the measured public subset. The repository also contains 194 HTML files, many of them launch-ops duplicates.

## Measured public routes on `main`

| Surface | HTTP | axe | Console errors | Overflow | Startup signals | Class |
|---|---:|---:|---:|---|---|---|
| `/` flagship home | 200 | 0 | 0 | no | none on first paint | REGULAR |
| `/studio-hub/` | 200 | 0 | 0 | no | emoji | REGULAR |
| `/worlds/` | 200 | 0 | 0 | no | disabled destination labels | REGULAR |
| `/thats-my-lingo/` | 200 | 1 | 0 | 375/390/412/1440 | test controls | DYSFUNCTIONAL |
| `/kottons-code/` | 200 | 1 | 0 | no | coming soon, stars, emoji, test buttons, YouTube/TikTok | DYSFUNCTIONAL |
| `/kottons-code/games/` | 200 | 1 | 1 | no | coming soon, missing `/_vercel/insights/script.js` | DYSFUNCTIONAL |
| `/kottons-code/educators/` | 200 | 1 | 0 | no | HUD aria | DYSFUNCTIONAL |
| `/kottons-code/book-1/` | 200 | 1 | 1 | no | missing Vercel insights script | DYSFUNCTIONAL |
| `/kottons-code/coloring-pages/` | 200 | 1 | 1 | no | stars, emoji, missing Vercel script | DYSFUNCTIONAL |
| `/kottons-code/episodes/sunny-key/` | 200 | 1 | 0 | no | HUD aria | DYSFUNCTIONAL |
| `/library/` | 200 | 0 | 0 | no | stars, emoji | REGULAR |
| `/lingoarcade/` | 200 | 0 | 0 | no | — | REGULAR |
| `/studio-sites/` | 200 | 0 | 0 | no | stars, emoji | REGULAR |
| `/studio-sites/lingoarcade/` | 200 | 0 | 0 | no | — | REGULAR |
| `/studio-sites/lingoslots/` | 200 | 0 | 0 | no | emoji | REGULAR |
| `/studio-sites/play/` | 200 | 0 | 0 | no | emoji | REGULAR |
| `/studio-sites/dashboard/` | 200 | 0 | 0 | no | stars, emoji | REGULAR |
| Oasis store / slice | 200 | 0 | 0 | no | emoji; studio validator missed exact safeguard phrase | REGULAR / validator DYSFUNCTIONAL |
| `/loyalty-lane-apparel/` | 200 | 0 | 0 | no | — | REGULAR |
| `/loyalty-lane-cycles/` | 200 | 1 | 0 | no | test controls | DYSFUNCTIONAL |
| `/spades-is-my-lingo/` | 200 | 1 | 0 | no | test controls | DYSFUNCTIONAL |
| `/casino/` | 200 | 1 | 0 | no | — | DYSFUNCTIONAL |
| `/live-casino-studio/` | 200 | 2 | 0 | 1440 | — | DYSFUNCTIONAL |
| `/auto-racing-universe/` | 200 | 0 | 0 | 375/390/412/768 | blueprint copy | DYSFUNCTIONAL |
| `/multiplayer-rap-arena/` | 200 | 0 | 0 | 375/390/412/768 | — | DYSFUNCTIONAL |
| `/living-universe/` | 200 | 1 | 1 | no | coming soon, missing insights script | DYSFUNCTIONAL |
| `/universe/` | 200 | 1 | 0 | no | test controls | DYSFUNCTIONAL |
| `/media/` | 200 | 0 | 0 | no | — | REGULAR |
| `/lingo-ai/` | 200 | 0 | 0 | no | test controls | REGULAR |
| `/privacy/` `/terms/` `/contact/` | 200 | 1 | 0 | no | HUD `aria-label` without role | DYSFUNCTIONAL |
| `/trust-compliance/` | 200 | 1 | 0 | 375/390 | test controls | DYSFUNCTIONAL |
| `/admin-command-center/` | 200 | 1 | 0 | no | test controls | DYSFUNCTIONAL |
| `/economy-command-center/` | 200 | 1 | 0 | no | — | DYSFUNCTIONAL |
| `/studio-production/` | 200 | 1 | 0 | no | test controls | DYSFUNCTIONAL |
| `/app/` `/lane/` `/games/` | 200 | 0 | 0 | no | mixed | REGULAR |
| `/vsm/dashboard/` | 200 | 0 | 2 | no | missing local API on static server | DYSFUNCTIONAL |
| `/tools/production-center/` | 200 | 1 | 0 | no | unlabeled control | DYSFUNCTIONAL |

Baseline Lighthouse desktop: `/` 100/100/100, `/kottons-code/` 100/96/100, `/studio-sites/` 100/100/100, `/thats-my-lingo/` 100/96/100 (performance / accessibility / best practices).

Screenshots: `/opt/cursor/artifacts/portfolio-census-2027-01-01/` (`*-mobile-390x844.png`, `*-desktop-1440x1100.png`).

## Engines and operational code

| Engine | Evidence | Class |
|---|---|---|
| `src/server/slot-engine.mjs` + tests | 57 related engine tests passed | REGULAR |
| That’s My Lingo preview engine | included in the 57 | REGULAR |
| LINGOslots deluxe 2027 | 8/8 passed | REGULAR |
| `@lingo/rng` | 11/11 passed | REGULAR |
| Forge CLI | 35/35 passed | REGULAR |
| VSM control plane | 9/9 passed; dashboard 404s without VSM API | REGULAR / dashboard DYSFUNCTIONAL on static host |
| askLINGO facade | disabled by design | REGULAR |
| SAAAE / loyalty / auth | included in `npm test` | REGULAR |
| Ambient mesh | held local-first contracts | REGULAR |
| Platform engine registry | staged, disabled; verifier had `for (fconst world` syntax error | DYSFUNCTIONAL |
| `infrastructure/registry/engines.json` | 12 package paths missing | DYSFUNCTIONAL |
| Oasis store finance | simulated DOUGH only; validator required exact `real-money wagering` phrase | DYSFUNCTIONAL validator / REGULAR page |
| Python `ops/recovery` | 71 unittest passed | REGULAR |
| Python `ops/sentinel` | 15/18 passed; fixtures used string job IDs after numeric identity checks | DYSFUNCTIONAL |
| Python `ops/g02` + `scripts/g02/collect-runner-evidence.py` | compile OK; G02 remains HOLD | REGULAR, gate untouched |
| Flutter app | Flutter/Dart not installed | BLOCKED |
| Next.js app in this repo | `app/index.html` only; separate Web repo not in this tree | REGULAR static preview |

## Pre-existing reds, recorded separately

| Check | Baseline result |
|---|---|
| `npm test` | FAIL — `scripts/tests/two-site-lock-validator.test.mjs` because `scripts/validate-lingoforge-ci.mjs` declares `evidenceSchema` twice |
| `node scripts/validate-lingoforge-ci.mjs --manifest-only` | FAIL — same duplicate `evidenceSchema` |
| `node studio-sites/scripts/validate-studio.mjs` | FAIL — Oasis Exchange safeguard phrase |
| `node studio/runtime/surface-integrity.js` | FAIL — flagship home missing studio runtime links |
| `node scripts/run-static-gates.mjs` | FAIL — 6 checks, including registry syntax, static-site Vercel remnants, Cloudflare-only surface |
| Flutter format/analyze | NOT RUN — toolchain absent |
| G02 | FAIL / UNVERIFIED — not changed |

PR #937 owns the Forge validator parse repair. This census does not rewrite that gate.

## After this stacked change

Measured on `cursor/portfolio-elevation-8b20`, stacked on PR #935:

- KottonsCode routes listed above: axe 0, console 0, no overflow at 375/390/412/768/1440.
- `/privacy/` on the stacked branch: axe 0, console 0, no overflow.
- `npm test`: PASS, including Python recovery and sentinel suites.
- Platform registry verifier: PASS, still staged and disabled.
- Studio validator and surface integrity: PASS on this stacked branch.
- Remaining static-gate reds: retired Vercel references on ops pages, missing insights stubs, and the release-config consistency test. Those were not rewritten here.
- Flutter: still NOT RUN.

## Static inventory signals on `main`

- HTML files: 194
- “Coming soon”: 7
- Star glyphs: 12
- Emoji: 20
- Test controls: 32
- Retired Vercel references: 11
- Python files: 14
- Missing declared engine packages: 12
