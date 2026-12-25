# DICE SHIFT HOTEL LINGO Integration Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Integrate DICE SHIFT HOTEL into LINGOlibrary and LINGO Studios while preserving the existing companion-game source, gameplay, eight locations, and JSON export.

**Architecture:** Add a versioned series/season/episode/character/location/asset registry to the canonical Studio source, then add internal production UI and an approved public LINGOlibrary route. Recover the existing Play Hotel 5×5 source before extending it. Execute all builds and tests through LINGOforge; use GitHub only for source and PR evidence.

**Tech Stack:** Existing TheLingoLegacy shared Studio shell, Cloudflare Worker/D1/R2 contracts, Firebase identity boundary, centralized media manifest, existing frontend stack, and LINGOforge execution workers.

**Spec:** `docs/superpowers/specs/2026-12-18-dice-shift-hotel-lingo-integration-design.md`

## Global Constraints

- LINGOforge is the canonical build, engineering, automation, testing, orchestration, and release platform.
- GitHub is source control and PR/evidence storage only; AppDeploy and GitHub-hosted runners are excluded as execution foundations.
- Preserve existing source, behavior, 5×5 Play Hotel grid, branding, eight locations, story bibles, and JSON export.
- Do not invent or reconstruct missing original game source.
- No production route, secrets, database, bucket, identity, DNS, payment, or public media mutation.
- Maintain media provenance, rights, integrity, accessibility, mute-first, reduced-motion, and responsive requirements.
- Release remains PROTECTED HOLD pending independent evidence, human acceptance, and separate authorization.

## Review Focus

- Original game source missing or incomplete — stop before any game UI/schema rewrite and request the exact source recovery.
- Existing route collision or stale alias — verify effective route behavior before registration.
- Unauthorized draft asset exposure — test public API and route access for unapproved media.
- Broken asset URL/checksum or missing metadata — fail the asset record and retain fallback UI.
- Mobile/accessibility regression — test keyboard, screen readers, reduced motion, mute-first, and small-screen layouts.

---

### Task 1: Source Inventory and Recovery

**Files:**
- Inspect: current route source, `studio/routes.json`, Studio manifests, media contracts, and relevant legacy/specialized repositories.
- Recover: original Play Hotel HTML/CSS/JS, 5×5 grid source, Director Engine, eight-location data, and JSON export schema.

**Interfaces:**
- Consumes: canonical repository and Library search results.
- Produces: source inventory, recovered source hashes, known gaps, route map.

- [ ] **Step 1:** Inspect current route registration and existing DICE SHIFT HOTEL route aliases.
- [ ] **Step 2:** Search the user's Library and all relevant authorized source repositories for the original 5×5 companion-game files.
- [ ] **Step 3:** Verify source identity, revision, assets, data shape, and existing functionality.
- [ ] **Step 4:** Record missing files explicitly; do not fabricate a replacement.
- [ ] **Step 5:** Obtain approval of the recovery inventory before modifying companion-game code.

### Task 2: Series Data Contract

**Files:**
- Create: `studio/series/dice-shift-hotel/series.json`
- Create: `studio/series/dice-shift-hotel/season-1.json`
- Create: `studio/series/dice-shift-hotel/characters.json`
- Create: `studio/series/dice-shift-hotel/locations.json`
- Create: `studio/series/dice-shift-hotel/episodes/episode-01.json` … `episode-10.json`
- Create: `studio/series/dice-shift-hotel/assets/manifest.json`
- Test: repository-local schema/contract tests for the new registry.

**Interfaces:**
- Consumes: approved series design and recovered companion source inventory.
- Produces: versioned JSON records with stable IDs, canon version, status, asset provenance, and approval state.

- [ ] **Step 1:** Define schema tests for series, season, episode, character, location, and asset records.
- [ ] **Step 2:** Run the schema tests to verify the empty/unimplemented registry fails.
- [ ] **Step 3:** Implement the exact versioned data contracts with stable IDs and no invented media URLs.
- [ ] **Step 4:** Validate all nine core characters, eight locations, and ten episode records against the approved canon.
- [ ] **Step 5:** Run schema validation in an isolated LINGOforge worker and retain logs/artifacts/checksums.

### Task 3: LINGO Studios Production Workspace

**Files:**
- Create: focused DICE SHIFT HOTEL Studio surface/components following current Studio conventions.
- Modify: Studio navigation/registry only after current source review.
- Test: route, state, role, accessibility, media visibility, and asset integrity tests.

**Interfaces:**
- Consumes: series/season/episode data contract and shared Studio shell.
- Produces: internal series dashboard, episode boards, canon/asset review, approvals and production evidence view.

- [ ] **Step 1:** Inspect existing Studio shell, navigation, media runtime, and identity boundaries.
- [ ] **Step 2:** Add failing tests for series listing, episode status, draft/approved visibility, and role access.
- [ ] **Step 3:** Implement the production workspace using shared shell and existing media contracts.
- [ ] **Step 4:** Add canon version, asset rights, reviewer, checksum, and approval metadata to every production record.
- [ ] **Step 5:** Run focused build, unit, accessibility, and security checks through LINGOforge.

### Task 4: Companion Game Additive Integration

**Files:**
- Modify only the recovered original companion-game source.
- Add tests for the existing 5×5 grid, eight locations, JSON export, and existing interactions before extension.

**Interfaces:**
- Consumes: recovered and checksum-verified original game source.
- Produces: unchanged original gameplay plus additive links to series, characters, and episode discovery.

- [ ] **Step 1:** Establish baseline behavior tests and a before-change visual/functionality snapshot.
- [ ] **Step 2:** Run tests to confirm current behavior.
- [ ] **Step 3:** Add only additive series navigation/content without replacing original gameplay or JSON export.
- [ ] **Step 4:** Run regression tests for every original interaction, grid state, location, and export shape.
- [ ] **Step 5:** Verify desktop/mobile behavior and retain the before/after evidence.

### Task 5: LINGOlibrary Public Surface and Route

**Files:**
- Create: DICE SHIFT HOTEL public page using shared LINGO shell and approved media only.
- Modify: `studio/routes.json` and route ownership records only after route reconciliation.
- Modify: shared portfolio catalog only if current schema requires it.
- Test: route uniqueness, access control, loading/error/empty states, metadata, accessibility.

**Interfaces:**
- Consumes: approved series metadata and public-safe asset manifest.
- Produces: staging-only LINGOlibrary story page at `/dice-shift-hotel/` on `thelingolegacy.com`.

- [ ] **Step 1:** Confirm the existing public route and legacy router mapping; prove there is no conflicting page or alias.
- [ ] **Step 2:** Add route tests and a failing public-safe content contract test.
- [ ] **Step 3:** Implement the page using the shared LINGO shell, canonical title, series line, approved cast/episode guide, and approved trailer assets.
- [ ] **Step 4:** Ensure unapproved scripts, voices, assets, internal notes, and private production records are inaccessible publicly.
- [ ] **Step 5:** Run route, accessibility, privacy, performance, and asset-integrity checks through LINGOforge.

### Task 6: Evidence, Acceptance, and Release Boundary

**Files:**
- Create: DICE SHIFT HOTEL evidence register and release-readiness report.
- Reference: `AGENTS.md`, `docs/G02-ACCEPTANCE-CONTRACT.md`, and `docs/RELEASE-AND-CREATIVE-EVIDENCE-POLICY.md`.

**Interfaces:**
- Consumes: source branch, LINGOforge execution results, test artifacts, and human review.
- Produces: inspectable PR evidence and a separate release decision record.

- [ ] **Step 1:** Run three clean, isolated LINGOforge executions with pinned build image and worker identity.
- [ ] **Step 2:** Collect run/job IDs, commit SHA, logs, test reports, generated artifacts, and SHA-256 checksums.
- [ ] **Step 3:** Have an independent reviewer verify source, test, rights, privacy, accessibility, and asset evidence.
- [ ] **Step 4:** Obtain human acceptance; leave merge and release authorization separate.
- [ ] **Step 5:** Do not deploy, promote, or mark the route live without separate explicit authorization and verified gate evidence.
