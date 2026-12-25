# LINGO GAMES WORLD — Master Finalization Program

**Authority:** THE LINGO LEGACY / LINGO
**Program state:** Active master workstream; no title is certified complete by this document.
**Canonical source:** `docs/GAME-BUILD-LEDGER.md`, `studio-sites/config/game-registry.json`, per-title game bibles and dedicated repositories.
**Release posture:** Fail-closed; production Protected Hold remains in force.

## Owner directive

Every original LINGO game is to become a complete, polished, independently playable standalone experience. The complete catalog is also presented as a connected gaming world. This is not a request to turn every game into one giant app: each title owns its own runtime, rules, save namespace, visual identity, and release evidence, while shared services connect through stable, optional contracts.

## Scope inventory

### Canonical 13-title catalog
1. LINGOarcade — hub and curated casual-play collection
2. LINGOslots — virtual-only reel and skill mini-game platform
3. That's My Lingo — signature virtual slot experience
4. Spades Is My Lingo — trick-taking card game and social practice
5. UhNo Lingo University — trivia, word and logic game
6. Kotton's Code — family story and quest game
7. Tricia's Escape — route-puzzle adventure
8. Doughboy's Oasis — exploration and resource-puzzle adventure
9. Crazy Weasols — comedy, reflex, sorting and cooperative mini-games
10. Silly in Philly: The Streets Run on Loyalty — fictional-city narrative/rhythm/community game
11. Jersey Shore: The Undead — stylized survival-horror and stealth-puzzle game
12. Lingo Eruptions — chain-reaction puzzle/timing game
13. Cashman Lingo Mania — fictional ledger and symbol-logic puzzle game

### Additional tracked projects requiring repository reconciliation
- OASIS: CREWS & LEGACIES
- Multiplayer Rap Arena
- Auto Racing Universe
- LINGO Impact
- Lingo Lions — reconcile whether this is a distinct title, character/world, or naming variant of Lingo Eruptions
- Kotton's Code Studio OS — production pipeline, not automatically a separate player-facing game

Do not assume this list exhausts every standalone repository. Wave 0 must search all installed repositories, branches, PRs, game directories, app routes, and prior approved assets. Add newly discovered creator-owned titles to the inventory before declaring the catalog complete.

## Game completion definition

A title is complete only when all applicable layers below are implemented and verified:

### A. Product and canon
- Creator-approved canonical title, spelling, subtitle, logo, premise, characters, lore, audience, content rating, and original IP boundary.
- Complete game bible and executable rulebook; no unresolved mechanics that change the core loop.
- Explicit game modes, content/level map, progression, endings, replay value, and player return loop.
- Distinct product identity; no accidental cloning or flattening of other LINGO titles.

### B. Standalone game runtime
- Boot, title/home, new game, continue, tutorial, settings, help/rules, pause, resume, restart, exit, results, replay and graceful failure states.
- Complete core loop, level/state transitions, scoring, win/loss/completion, checkpoints, hints/assists, and difficulty progression.
- Input handling for keyboard, touch and gamepad/controller where genre and target platform justify it.
- Deterministic reproducibility for rules-based tests; seeded random streams for randomized demo experiences.
- No soft locks, impossible states, unbounded loops, duplicate actions, save corruption, or lost progress.
- Each game remains playable as a standalone title if LINGO ID, leaderboards, network, or other shared services are unavailable.

### C. Visual, animation and audio production
- Final title screen, app icon, key art, UI kit, HUD, menus, game boards/worlds, character/environment sheets, transitions, animation states, feedback, result screens and error states.
- Original, rights-cleared music, sound effects, voice and captions/transcripts.
- Asset registry with owner, source, license/rights, version, hash, alt text, localization and approval status.
- Responsive composition for phone, tablet, browser and television viewing distances where supported.
- Motion is purposeful; reduced-motion setting and non-strobing effects are mandatory.

### D. Platform engineering
- Browser and responsive web.
- iPhone and Android packaging and device QA.
- Tablet layouts and touch ergonomics.
- LG webOS feasibility and remote-control navigation assessed per title; do not promise a TV release without device/API certification.
- Offline/poor-network behavior and reconnect recovery.
- Performance budgets, memory limits, startup time, asset streaming, crash/error handling and observability.

### E. Shared LINGO services — optional and versioned
- LINGO ID authentication, profile, consent and account lifecycle.
- Per-title save service and schema migration.
- XP, achievements, quest flags and cosmetics.
- Leaderboards and competitive session validation.
- Privacy-minimized analytics and telemetry.
- Notifications and discovery.
- Rewards service only where policy permits.

Every shared integration must use a documented, versioned interface, least-privilege credentials, graceful degradation, idempotency, and a title-specific feature flag. Shared identity does not mean shared wallet or automatic cross-title reward redemption.

### F. Security, privacy and economy
- Server authority for production scores, achievements, rewards, multiplayer outcomes and persistent balances.
- No trust in browser localStorage for authoritative state.
- Demo coins and XP are virtual, non-cash, non-transferable and non-redeemable.
- No real-money wagers, paid spins, cash-out, cash prizes, or sweepstakes in the baseline program.
- Keep promotional rewards, funded assistance, payment settlement and payroll separate.
- Data minimization, consent, age/content controls, deletion/export, retention, abuse reporting and incident response.

### G. Acceptance and release
- Unit, integration, deterministic simulation, regression and end-to-end tests.
- Browser/device matrix and controller/touch/keyboard checks.
- Gameplay balance and first-time-player usability sessions.
- Security, privacy, accessibility, performance, content rating and rights reviews.
- Build artifact and source commit provenance, checksums, test reports, screenshots/video evidence, deployment mapping, rollback plan and release approval.
- Each title receives its own acceptance packet and status. A passing game does not certify the rest of the catalog.

## Genre-specific completion contracts

### Card games
For Spades Is My Lingo and every other card title discovered in Wave 0:
- Complete deck integrity and shuffle/deal behavior.
- Legal move validation, turn order, trick resolution, scoring and end-of-hand/game logic.
- Ruleset and variant selection with explicit explanation; never silently change rules.
- AI/bot decision quality, difficulty settings, partner/opponent behavior and timeout handling.
- Tutorial, practice hands, score explanation, rematch and optional social play.
- Multiplayer requires authoritative server sessions, reconnect, anti-collusion/abuse controls, moderation and match-result verification.
- No wagering or cash prizes.

### Slot and reel experiences
For LINGOslots, That's My Lingo, and any slot-like games:
- Virtual demo-only entertainment. No deposits, wagering, paid spins, cash-out, prize redemption or real-value exchange.
- Preserve That's My Lingo's approved 5×3 presentation and Option 2 math contract: `wagerUnits` is the total spin stake split equally across 20 paylines using integer/fixed-point arithmetic.
- Document symbol weights, paytable, line definitions, win evaluation, rounding, maximum exposure, test seed and result history as appropriate to the virtual demo.
- Build deterministic math tests, edge-case tests, balance/negative-balance tests, rapid-click/debounce tests and replayable test vectors.
- Make virtual-only status visible in onboarding, gameplay and wallet surfaces.
- No marketing language that implies financial returns or gambling odds.

### Puzzle, adventure, narrative and action titles
- Verify every puzzle generator/solution validator and all difficulty levels.
- Story branches, save points, endings and choice consequences must persist correctly.
- Combat/threat/stealth systems need deterministic state transitions, fair feedback, checkpoint/retry and adjustable intensity.
- Racing/arcade modes require reproducible physics or simulation, track/collision boundaries, timing, reset and result validation.
- Cooperative modes require session lifecycle, host migration or clear host-loss behavior, reconnect and anti-grief controls.
- Content rating, accessibility and age suitability must match the actual shipped content.

## Connected LINGO Games World

The Games World is a premium discovery and orchestration layer:
- One front door, search, genre/category navigation, collections, featured games, recently played and per-title detail pages.
- Each title has its own launch target, version, status, screenshots, accessibility profile and support/help route.
- Catalog status is evidence-based: Concept, Design, Prototype, Playable Alpha, Beta, Release Candidate, Accepted, Released.
- The portal must never label a design preview as a playable game.
- One shared LINGO identity may be offered, but guest play remains possible where appropriate.
- Shared progression is opt-in; each game's story and local save remain independent.
- A title can be disabled or rolled back without taking down the whole world.

## Delivery waves

### Wave 0 — Source and artifact inventory
Search all installed repositories and game paths. Record title, canonical ID, source repository, default branch, dedicated repository, latest commit, game route, build system, playable artifact, existing tests, assets, unresolved PRs, external dependencies and release status. Detect duplicate code, divergent specs and name conflicts. Do not merge or delete during inventory.

### Wave 1 — Canon and design closure
Resolve creator-owned title names and variants; reconcile each game bible with actual code. Produce a title-specific implementation backlog and acceptance tests. Preserve unresolved creator decisions as explicit blockers rather than inventing canon.

### Wave 2 — Card and slot core systems
Prioritize Spades Is My Lingo and the full LINGOslots/That's My Lingo family. Complete deterministic rule/math contracts and gameplay loops. Keep all value virtual-only.

### Wave 3 — Standalone game completion
Work in parallel by title on arcade, adventure, puzzle, narrative, action and simulation games. Keep separate build targets and acceptance packets.

### Wave 4 — Shared LINGO platform contracts
Implement and validate versioned identity, save, XP, achievements, quests, leaderboards, telemetry and discovery contracts. Use mocks until non-production providers and security controls are verified.

### Wave 5 — Production assets and platform adaptation
Complete art, animation, sound, captions, responsive layouts, mobile packaging, browser QA and LG webOS feasibility assessments.

### Wave 6 — Independent acceptance
Run automated and manual test matrices. Produce evidence per game. Resolve every critical/high issue before release candidate. Obtain creator acceptance and security/accessibility/rights sign-off.

### Wave 7 — Games World staged release
Connect only accepted games to the catalog. Use staged rollout, feature flags, monitoring, rollback and post-release verification. No production activation while master release gates remain blocked.

## Portfolio dashboard fields

Each title's ledger row must include:
- Canonical ID and title
- Genre and creator-approved canon version
- Source repository, branch, commit and source path
- Dedicated repo/asset source references
- Build target and artifact SHA
- Playable route and environment
- Core-loop completion percentage with evidence definition
- Unit/integration/E2E test status and run IDs
- Browser/device matrix
- Accessibility, privacy, security, content and rights status
- Shared-service integration status
- Open blockers and severity
- Acceptance owner/date
- Release gate, rollback target and authorization status

## Non-negotiable operating rule

Preserve existing IP and working assets. Improve what is touched. Do not create replacement projects to hide unfinished work. Do not merge unrelated titles. Do not report completion without reproducible evidence. Production remains Protected Hold until the required release authority is explicitly granted.
