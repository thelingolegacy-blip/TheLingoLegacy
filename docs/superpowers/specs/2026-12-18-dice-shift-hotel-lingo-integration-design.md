# DICE SHIFT HOTEL — LINGO Integration Design

**Status:** Design baseline for review; implementation and release remain gated.  
**Canonical source repository:** `thelingolegacy-blip/TheLingoLegacy`  
**Portfolio:** LINGOlibrary  
**Creative production:** LINGO Studios / LINGOmedia  
**Canonical public host:** `thelingolegacy.com`

## Intent

Integrate DICE SHIFT HOTEL as a governed story property and production workspace inside THE LINGO LEGACY, without replacing the original interactive/game work or creating a disconnected microsite. The public property belongs in LINGOlibrary; internal production belongs in LINGO Studios.

## Approaches considered

1. **Standalone external microsite:** fast to isolate, but fragments identity, media governance, and member access.
2. **LINGOlibrary + LINGO Studios integration — selected:** public catalog/story entry and internal production workflow use shared LINGO identity, media contracts, asset provenance, and route governance.
3. **Rebuild the existing companion game as a new app:** rejected because the original source and its complete behavior have not yet been recovered and the existing product must be preserved, not replaced.

## Current repository findings

- `TheLingoLegacy` is the canonical source/integration repository; `AGENTS.md` requires focused branches, PR review, independent evidence, and fail-closed release controls.
- DICE SHIFT HOTEL is listed under LINGOlibrary in the portfolio inventory.
- The shared Studio already has media and production contracts in `studio/media-manifest.json`, `studio/production-feature-manifest.json`, `studio/MEDIA_PRODUCTION_UPGRADE.md`, and `studio/MEDIA_RUNTIME_GUIDE.md`.
- The current `studio/routes.json` does not register a DICE SHIFT HOTEL surface. An older router source contains a `/dice-shift-hotel/` mapping, but this does not establish a complete page, deployment, or live route.
- The repository does not currently contain a `dice-shift-hotel/` source directory on `main`.
- Prior project context requires preservation of the existing Play Hotel 5×5 grid, existing HTML/CSS/JS, branding, functionality, eight locations, story bibles, and JSON export. The original runnable game source and Director Engine were not recovered in the inspected main repository or the searched Library results. This is a source-recovery gate, not permission to recreate or replace them.

## LINGO product surfaces

### LINGOlibrary — public property
- Product identity: `dice-shift-hotel`.
- Show the canonical premise, series line, approved cast, season/episode guide, approved trailers, and approved companion-game entry.
- Public state must be explicit: development, preview, approved, or released. Source presence never means live availability.
- The public surface must use shared LINGO ID/session boundaries where applicable and must not expose internal production drafts, private scripts, unapproved voices, or rights-restricted assets.

### LINGO Studios — internal production workspace
- Series → Season → Episode → Scene → Dialogue → Performance → Visual → Sound → Edit.
- Manage series bible, character bible, location bible, episode scripts/outlines, storyboard/animatic, AI voice/performance references, generated media, edit versions, review notes, rights records, and delivery evidence.
- AI roles may assist with story continuity, script coverage, storyboard generation, character/look consistency, voice/audio preparation, edit assembly, captions, and asset QC. Human review is required at canon, script, performance, final edit, and release gates.
- Each asset record carries: `asset_id`, source/model/prompt, version, type, dimensions or duration, route owner, storage location, rights status, integrity/checksum, accessibility metadata, reviewer, and approval status.

### Companion experience preservation
- Recover and preserve the existing Play Hotel 5×5 grid and its original HTML/CSS/JS before making changes.
- Preserve existing gameplay, branding, eight-location model, story bibles, and JSON export.
- Add series/episode/character discovery as additive navigation or content, never as a replacement for existing play functionality.
- Import and reconcile the original source before changing its UI, storage, schema, or behavior. No speculative rewrite.

## Proposed source layout after approval

- `studio/series/dice-shift-hotel/series.json` — series metadata and canon version.
- `studio/series/dice-shift-hotel/season-1.json` — episode registry and season arc.
- `studio/series/dice-shift-hotel/characters.json` — nine-character canon and identity references.
- `studio/series/dice-shift-hotel/locations.json` — eight Lingo Towers location records.
- `studio/series/dice-shift-hotel/episodes/episode-01.json` … `episode-10.json` — episode records and production state.
- `studio/series/dice-shift-hotel/assets/manifest.json` — references to approved media; no binary assets embedded in source.
- Add a route registration only after the existing route and public page are reconciled; the target public path is `/dice-shift-hotel/` on the canonical host.

## Architecture and execution constraints

- LINGOforge is the sole canonical build, engineering, automation, testing, orchestration, and release execution platform.
- GitHub is source control and PR/evidence storage only; it is not the execution foundation.
- AppDeploy and GitHub-hosted runners are excluded as execution foundations.
- Preserve the existing Cloudflare Worker, D1/R2, Firebase, Supabase, and shared Studio contracts; add no external runtime or dependency without a specific need and review.
- Do not change production routes, secrets, databases, buckets, billing, identity policies, or live media delivery as part of source preparation.
- The current operating baseline remains PROTECTED HOLD / production not authorized. All work stays on a focused branch until LINGOforge execution evidence, independent verification, human acceptance, and separate authorization exist.

## Goals

- A canonical LINGOlibrary record and production registry for DICE SHIFT HOTEL.
- A Studio workspace that can track all ten episodes and their media/evidence lifecycle.
- A preserved companion-game integration plan with the original 5×5 gameplay and eight locations intact.
- A reviewable staging-only route proposal with accessibility, reduced-motion, mute-first, media-integrity, and responsive requirements.

## Non-goals

- No public launch, production route mutation, domain change, AppDeploy use, or production data migration.
- No rebuild or replacement of the original 5×5 game.
- No public access to internal scripts, draft voices, private production files, or unapproved AI output.
- No inference of completion from GitHub commits, project cards, generated prompts, or draft assets alone.

## Acceptance gates

1. Source inventory and original companion-game recovery.
2. Canonical metadata and media schema validation.
3. Studio UI and route integration tests in an isolated LINGOforge environment.
4. Accessibility, privacy, rights, reduced-motion, mute-first, and asset-integrity checks.
5. Independent verification with immutable run/artifact/checksum evidence.
6. Human acceptance and separate release authorization.