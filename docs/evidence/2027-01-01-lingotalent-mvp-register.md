# LINGOtalent MVP — Evidence Register

**Evidence date:** 2027-01-01 (UTC)  
**Repository:** `thelingolegacy-blip/TheLingoLegacy`  
**Branch:** `cursor/lingotalent-mvp-1752`  
**Stacked home-card branch:** `cursor/lingotalent-home-card-1752`  
**Environment:** Local preview `http://127.0.0.1:8788/lingotalent/` with labeled SAMPLE data  
**Production state:** Untouched. No merge, no push to `main`, no Cloudflare production deploy, G02–G06 unchanged.  
**Register status:** LOCAL TEST / PREVIEW EVIDENCE ONLY. This is not G02 evidence, not independent acceptance, and not production authorization.

## Status vocabulary

Uses the portfolio register terms: TESTED-PASS, TESTED-FAIL, BLOCKED / UNKNOWN. A document or screenshot is not acceptance.

## Source identity

| Item | Value |
|---|---|
| MVP functional commit | `fd5ba97f7d47ee52aab05ae0db29c1186cbe21be` |
| Visual, accessibility, and evidence commit | `73a8358fe410c2ae1ff2e057d8bff9605db57366` |
| Evidence SHA correction commit | `ddb509ef91315dd2f932deb112b5dd7a6bd8dae4` |
| Home-card commit | `0a3e80dc2dbd10afc4bc977adffbdd145488408e` |
| PRs | [#938](https://github.com/thelingolegacy-blip/TheLingoLegacy/pull/938), stacked [#939](https://github.com/thelingolegacy-blip/TheLingoLegacy/pull/939) |

## Local checks

| ID | Check | Result | Evidence |
|---|---|---|---|
| LT-01 | `node --test src/lingotalent/*.test.mjs scripts/tests/lingotalent-surface.test.mjs scripts/tests/world-directory-canon.test.mjs` | TESTED-PASS | 33/33 pass on the visual/a11y working tree |
| LT-02 | `npm test` | TESTED-FAIL | 306 pass, 1 fail: pre-existing `scripts/tests/two-site-lock-validator.test.mjs` (`evidenceSchema` already declared). Same class of failure on `main`. |
| LT-03 | `node scripts/lingo-preflight.mjs` | TESTED-PASS | After `wrangler.jsonc` was restored to strict JSON |
| LT-04 | `node scripts/verify-asset-publication-scope.mjs` | TESTED-PASS | After the same JSON fix |
| LT-05 | Browser flows on local preview | TESTED-PASS | Feed like/reply/report, profile background/badge/sound control, customization kit, scoreboard compare, free apply, DMs, moderation queue, under-18 filter, worlds listing |
| LT-06 | axe-core WCAG 2 A/AA on landing, feed, profile, scoreboard, opportunities, messages, phone profile, tablet profile | TESTED-PASS | 0 violations before and after the a11y fixes |
| LT-07 | Keyboard skip link | TESTED-PASS | Skip link reachable and activates |
| LT-08 | Reduced motion and opt-in sound | TESTED-PASS | Sound starts off; no autoplay; reduced motion pauses animation |
| LT-09 | Viewports 375×812, 390×844, 412×915, 768×1024, 1280×800 | TESTED-PASS | No horizontal overflow |
| LT-10 | Production deploy | NOT RUN | Production hold remains |

## Before / after

| Issue | Before | After |
|---|---|---|
| Phone sound and motion controls | Icon-only at 375/390/412 | Visible labels `Sound off` and `Pause motion` |
| Brand image alt | Empty `alt` | `alt="LINGOtalent"` |
| Post media alt / video name | Empty image alt; video unlabeled | Descriptive alt and `aria-label` from the author name |
| Profile checkboxes | Label grid stacked the control awkwardly | Checkbox and label sit on one row |
| axe violations | 0 | 0 |
| Horizontal overflow | None at required sizes | None at required sizes |

## Artifact hashes

Computed from the local artifact bytes:

| Artifact | SHA-256 |
|---|---|
| `lingotalent-before-a11y-report.json` | `a719b36f6be54e6d245a7381aeecd1ed2d032a950175ebedc905fd596ffb9fd1` |
| `lingotalent-after-a11y-report.json` | `42c150fe156c10189e5e039f1d3508fa9a6f6566faed24487423858bc6036d64` |
| `lingotalent-flow-results.json` | `95d07fc7f067c846d989f3615aad85591d3ce9df8cddb2d7b07027419c4ed901` |
| `lingotalent-after-phone-375x812-landing.png` | `0a1e07dff8d96c5b81cb079e584225e7024481b4ae3eb25ecec4c79ae5fc843a` |
| `lingotalent-after-desktop-profile.png` | `8f8496c9dd317a8e5159830ac14a383857366038b9c238de01490043e2a5407b` |

The flow script marked the opportunity-label selector as failed, but the captured opportunities screenshot shows `PUBLIC OPENING — NOT A LINGO PARTNERSHIP` and `VERIFIED POSTER — NOT AN OFFICIAL STUDIO PARTNER`. The board itself rendered and free apply succeeded.

## Remaining red CI on #938

These are explained, not waived:

- Worker Route Security: pre-existing `node --experimental-default-type=module` rejected by the Node 24 runner.
- Flutter format/analyze and mobile compile lanes: pre-existing, also red on #934.
- `npm test` jobs (CI Validation, Command Center Staging CI, Slot Engine Contract Tests, wave1-opt-a): one pre-existing failure in `two-site-lock-validator.test.mjs`.
- Vercel Agent Review is an external check. Cloudflare Workers remains the canonical host.

## What this register does not prove

- G02 runner execution
- Independent review
- D1/R2 production bindings
- Public LINGO ID login
- Production health

## Owner next actions

1. Keep the production hold.
2. Create D1 and R2, replace placeholder IDs, apply migrations only after a separate staging review.
3. Keep LINGO ID public login gated.
4. Review PRs #938 and #939. Do not merge from this register.
