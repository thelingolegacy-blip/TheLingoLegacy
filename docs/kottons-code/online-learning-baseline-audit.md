# KOTTON'S CODE — Wave 0 source and learner-surface baseline audit

**Audit date:** 2026-12-12  
**Repository:** `thelingolegacy-blip/TheLingoLegacy`  
**Base ref:** `main`  
**Base SHA:** `cf49678572ddcf69d50608926119e9b2212dac62`  
**Scope:** Read-only repository inspection; no browser, device, provider, deployment, or production mutation was performed.  
**Disposition:** W0 source inventory PARTIALLY VERIFIED; served-source correlation and runtime behavior remain BLOCKED/UNVERIFIED.

## 1. Repository instructions and architecture

The root `AGENTS.md`, `CONTRIBUTING.md`, `README.md`, `docs/G02-ACCEPTANCE-CONTRACT.md`, and `docs/RELEASE-AND-CREATIVE-EVIDENCE-POLICY.md` were inspected on `main`.

Applicable rules:
- Use isolated branches and focused pull requests; do not commit routine agent changes directly to `main`.
- Report exact checks and evidence; distinguish NOT RUN, BLOCKED, FAIL, PASS, ACCEPTED, AUTHORIZED, and PROMOTED.
- Never self-accept or self-authorize release.
- Do not merge, deploy, promote, change production DNS/routes/secrets/Firebase/payments/user data, alter branch protections, or weaken/bypass CI/G02 controls without separate task-specific authorization.
- G02 remains blocked until the complete acceptance contract is independently satisfied. Hosted CI success does not prove canonical self-hosted G02 health.

Repository README identifies `wrangler.jsonc` as the canonical Worker configuration, `worker.js` as entry point, and the asset directory as `.`. It declares the canonical public route `https://thelingolegacy.com/kottons-code/`. The inspected Worker delegates non-API asset requests to `env.ASSETS.fetch(request)`. This establishes repository-level asset serving configuration, **not** a live deployment/source correlation.

## 2. Source and content inventory

At base SHA `cf49678572ddcf69d50608926119e9b2212dac62`, the repository tree contains 30 KOTTON'S CODE paths (directories and files), representing these 14 HTML documents:

| Surface | Canonical repository path | Blob SHA |
|---|---|---|
| Main explorer | `kottons-code/index.html` | `32221204e35c0ab9c9fc931fd14ef22bac05942e` |
| App wireframes | `kottons-code/app-wireframes/index.html` | `44515e926f559691bc03ecf71316e25e1c8da75a` |
| Book 1 | `kottons-code/book-1/index.html` | `66ad37d91233145d7a4a4b0149deb8ac792d5441` |
| Coloring pages | `kottons-code/coloring-pages/index.html` | `ca5a6b45f52f25471bcefa43c887cc9765ece1db` |
| Educators | `kottons-code/educators/index.html` | `30265e456696b008e10b9f4b893a1daa6a0e0528` |
| Episode: Sunny Key | `kottons-code/episodes/sunny-key/index.html` | `fb2d40408ce71d6bd682ba4ffa78ab5bfc050e65` |
| Episode: Blue Clue Trail | `kottons-code/episodes/blue-clue-trail/index.html` | `660d8cfed4e8a04f43a50ab6ca1bdd62903e25d4` |
| Games | `kottons-code/games/index.html` | `d02351fe3a2820fa2ca52e19a42cc4a16dda88d5` |

Seven corresponding HTML documents also exist under `static-site/kottons-code/`. For all seven mirrored documents checked, the blob SHA matches the corresponding `kottons-code/` document exactly. The main explorer SHA is identical in both locations. Preserve the mirrors until their historical/build purpose is documented; do not edit one copy independently or delete either.

The sitemap includes these public routes:
- `/kottons-code/`
- `/kottons-code/episodes/sunny-key/`
- `/kottons-code/episodes/blue-clue-trail/`
- `/kottons-code/educators/`
- `/kottons-code/app-wireframes/`
- `/kottons-code/book-1/`
- `/kottons-code/coloring-pages/`
- `/kottons-code/games/`

The sitemap and repository inventory are source evidence only. Route response codes, redirects, deployed content identity, cache behavior, and current preview URL were not probed.

## 3. Main explorer findings

The main page includes:
- Header navigation and a hero/introductory surface.
- Auto-universe content, Play/Learn/Watch entry zones, character cards, game cards, learning lane, storybook episodes, animation pack and cross-world shortcuts.
- A Five Codes strip: WORD, HEART, FRIENDSHIP, DREAM, LEGACY.
- A no-account Quest 001: The River Clue with three initial choices, feedback, a progress bar, and restart.
- YouTube and TikTok platform-search links, explicitly disclosed in page copy as search destinations pending official account verification.

### Quest behavior as implemented in source

The inline quest script currently defines three answer keys:
- `listen`: feedback says WORD unlocked; progress is set to 100.
- `rush`: retry feedback; progress is set to 0.
- `remember`: memory-clue feedback; progress is set to 100.

The script uses delegated click handling, replaces feedback text, changes the progress bar width and ARIA values, and restores the original choice markup on restart. The source does **not** show a second question/step, durable saved progress, duplicate-submission lockout, refresh recovery, or a separate completion contract. Therefore the older planning note describing a two-step quest is not confirmed by the current source. The semantics of `remember` setting progress to 100 while describing an additional observation requirement need curriculum/product-owner disposition before implementation changes.

The feedback container has `role="status"` and `aria-live="polite"`. The progress element uses `role="progressbar"` with `aria-valuemin`, `aria-valuemax`, `aria-valuenow`, and `aria-valuetext`. These source attributes do not establish that screen readers announce the correct experience in actual browsers.

### Canon and audience review flags

The page's activation copy explicitly says Animal World and fictional human characters explore their own adventures and do not directly talk or cross worlds. However, the visible cards label the second world as **Memory Forest**, not **Human World**. The approved creative baseline distinguishes Animal World and Human World as separate parallel worlds; Memory Forest is an Animal World location in Episode 001. Product/creative review should decide how to represent the two parallel worlds accurately without confusing a location with a world.

The main page also contains auto-rotating/randomized story snippets and fictional character/place references. Review these for approved canon, developmental suitability, accessibility controls, and geographic privacy before treating them as child-facing curriculum.

The hero image failure fallback mentioned in prior notes was not independently confirmed by this audit; inspect the exact image element and test the failure path in a browser before assigning a fix.

## 4. Links, media, assets and external services

- Main page references local assets and scripts including `/assets/lingo-os.js`, `/assets/studio-grade.js`, `/assets/premium-studio-refresh.js`, `/studio/runtime/studio-runtime.js`, `/studio/runtime/studio-surface.js`, and `/assets/logos/kottons-code-icon.svg`.
- These paths exist as references in HTML; successful deployed retrieval was not tested.
- YouTube and TikTok anchors point to platform search pages, not verified official brand channels. The page copy discloses this. Do not replace with guessed profile URLs.
- No account requirement is stated for Quest 001. Preserve this introductory no-account path unless a reviewed privacy and product basis justifies otherwise.
- No third-party analytics/embedded video behavior was validated in a browser or network trace.

## 5. Defect and risk register

| ID | Finding | Severity / priority | Evidence | Next action |
|---|---|---|---|---|
| KC-W0-01 | Live preview URL and deployed SHA/artifact are not correlated to source | P0 blocker | Repository config and sitemap only | Obtain authorized preview/deployment metadata; no production probe or mutation |
| KC-W0-02 | Two parallel world cards currently label Memory Forest as a world | P0 canon review | Main page source lines 65–68; Episode 001 canon | Creative/product-owner review; then update page and mirrored copy atomically |
| KC-W0-03 | Current Quest 001 source is one prompt, not the previously described two-step flow | P0 curriculum/product decision | Main page quest script | Confirm approved learning sequence before coding |
| KC-W0-04 | `remember` answer sets completion to 100 despite feedback requiring further observation | P0 correctness concern | Quest lesson map and progress updates | Define completion semantics with curriculum owner; add state-transition tests |
| KC-W0-05 | Browser verification of keyboard, touch, focus, dynamic announcements, reset, duplicate clicks and refresh is absent | P0 accessibility/reliability | Source inspection only | Execute reproducible browser matrix and capture evidence |
| KC-W0-06 | Official YouTube/TikTok destinations are not verified | P1 content trust | Source uses platform search URLs | Retain disclosure or supply approved official URLs |
| KC-W0-07 | Hero-image error fallback not verified | P1 accessibility | Prior note; not reproduced here | Inspect exact element and force asset failure in browser |
| KC-W0-08 | Auto-rotating/random content needs reduced-motion, pause and canon review | P1 child UX/accessibility | Main page timer and randomized content | Review motion controls, copy and audience suitability |
| KC-W0-09 | Seven mirrored static-site documents may drift if changed separately | P1 maintainability | Matching blob SHAs for seven mirrored HTML files | Document source-of-truth/build sync and test mirror parity |
| KC-W0-10 | Sitemap route inventory does not prove deployed route responses | P1 release readiness | Sitemap source | Verify every listed route on authorized non-production preview |

## 6. Verification plan (NOT RUN in this audit)

1. Browser automation on the exact isolated preview and candidate SHA:
   - First visit, route navigation, page identity, return paths, unknown route, missing asset and external-link behavior.
   - All quest choices, retry, completion, reset, repeated/rapid clicks, refresh, back/forward, no false completion.
   - Keyboard-only navigation, visible focus, screen-reader names/landmarks/headings/live announcements, zoom/reflow, contrast, target size, reduced motion and image fallback.
2. Browser/device matrix: iOS/iPadOS Safari, Android Chrome, desktop Chrome/Firefox/Safari/Edge as supported. LG webOS/ThinQ only if a TV surface is explicitly scoped and built.
3. Static checks: HTML/JS syntax, local link/asset resolution, sitemap consistency, mirror parity, quest transition contract, Five Codes/canon constraints.
4. Child safety/privacy: data inventory, third-party request/analytics review, COPPA/legal counsel review where applicable, guardian notice/consent decision, retention/deletion, reporting and moderation.
5. Rights: written provenance/permissions for character likeness, images, fonts, voices, music, scripts and contributors.
6. Media: screenplay is a draft only; animatic, recorded voice, licensed/original music, captions, final render, output checksum and independent playback are separate deliverables.
7. CI: inspect exact workflow/run/job/steps/logs/artifacts; preserve startup failures. G02 must meet every predicate in `docs/G02-ACCEPTANCE-CONTRACT.md` and receive independent review.

## 7. Evidence record

| Field | Value |
|---|---|
| Task | KC-W0-BASELINE |
| Owner role | Repository audit agent (not independent verifier) |
| Dependency | Read access to canonical repository |
| Source SHA | `cf49678572ddcf69d50608926119e9b2212dac62` |
| Environment | GitHub repository source inspection; no browser/runtime |
| Expected result | Reproducible source inventory and known-gap register |
| Procedure | GitHub repository tree, file/blob SHA and source-content reads |
| Run/job IDs | None; no CI workflow executed |
| Logs/artifacts/checksums | Git blob SHAs recorded above; no generated build artifacts |
| Actual result | Partial source inventory verified; deployment/runtime behavior unverified |
| Reviewer | Independent reviewer not yet assigned |
| Status | W0 source inventory PARTIALLY VERIFIED; independent acceptance BLOCKED |
| Defect link | Parent #803; W0/W1 #804 |
| Rollback/recovery | No source changed; base SHA remains the read-only reference |
| Approval | No merge, deployment, production mutation or publication approval requested/performed |

## 8. Next safe actions

- Confirm the canonical served source and the purpose of the mirrored `static-site/` tree from deployment/build configuration and an authorized non-production preview.
- Resolve the world-card and Quest 001 completion semantics with the product/creative/curriculum owner before implementation.
- Build deterministic browser tests around the approved quest contract.
- Open narrowly scoped repair PRs after the contract is agreed; keep preview acceptance, independent review, and publication as separate gates.

**Explicit non-actions:** no source page was edited; no workflow was dispatched or rerun; no browser/device test, live URL probe, external account verification, media generation/render, paid service, deployment, merge, production change, G02 activation, or release authorization occurred.
