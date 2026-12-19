# DICE SHIFT HOTEL — LINGO Implementation Specification
Date: 2026-12-18
Status: APPROVED DIRECTION / IMPLEMENTATION DESIGN
Repository: thelingolegacy-blip/TheLingoLegacy
Work branch: feat/dice-shift-hotel-season-1

## Product placement
DICE SHIFT HOTEL is an original LINGOlibrary property. LINGO Studios / LINGOmedia owns the internal production workflow; the public LINGOlibrary surface is a later, separately accepted release. The internal production workspace and the public customer experience are distinct trust boundaries.

## Verified repository baseline
- `studio/routes.json` currently registers the shared studio surfaces but does not register a DICE SHIFT HOTEL route.
- `studio/media-manifest.json` is a source contract, marked production=false. It defines visuals, audio, animation, icons, video and manifests lanes; mute-first, reduced-motion, accessibility and integrity requirements.
- `studio/production-feature-manifest.json` is centralized-studio source contract and currently has story mapped to KOTTONSCODE and media mapped to Rise of Zavione. It does not list DICE SHIFT HOTEL.
- `studio/MEDIA_PRODUCTION_UPGRADE.md` and `studio/MEDIA_RUNTIME_GUIDE.md` establish source-only behavior and require independent runtime verification.
- No `dice-shift-hotel/index.html` or `apps/dice-shift-hotel/index.html` was found at the inspected main-branch paths. The original game source has not been recovered. This is not proof that no copy exists elsewhere.
- A historical router reference to `/dice-shift-hotel/` is not evidence that a functioning route or production page exists.

## Non-negotiable preservation rule
Do not recreate, overwrite, or replace the original DICE SHIFT HOTEL companion game. First recover the original HTML/CSS/JS, Play Hotel 5×5 grid, original branding, game logic, eight-location expansion, JSON export and any Director Engine material from all known branches, prior releases, Library files and design sources. Record source commit, path, checksums and provenance. If source cannot be recovered, report the gap and ask for source material; do not silently substitute a new game.

## Target architecture
### Internal production workspace
A LINGO Studios workspace shall track:
- series → season → episode → scene → shot;
- canonical characters and approved look versions;
- locations and approved set/look versions;
- script revisions, dialogue, performance, voice, music, sound effects and edit versions;
- storyboard, animatic, rendered takes, subtitles, captions and final masters;
- rights, provenance, consent, licensing, integrity checksums, accessibility and approval history.

### Public LINGOlibrary experience
Proposed future route: `/dice-shift-hotel/`, only after source reconciliation, route ownership review, staging verification and explicit release authorization. It may present series information, trailers, episodes and an additive companion-game entry point. It must not expose internal production records, private media, unreleased assets, credentials, or approval controls.

### Companion experience
The original Play Hotel experience is a preservation-first subproject. Keep its existing 5×5 grid, eight locations, JSON export, original branding, HTML/CSS/JS and established functionality. New features must be additive, feature-flagged, independently tested and reversible.

## Data contract proposal
All records require stable IDs and explicit versioning.
- Series: id, slug, title, canon_version, format, status.
- Season: id, series_id, season_number, episode_order, status.
- Episode: id, season_id, number, title, logline, script_version, runtime_target, status.
- Character: id, canonical_name, role, voice_profile_ref, approved_look_version, status.
- Location: id, name, zone, approved_look_version, status.
- Scene / Shot: id, episode_id, scene_id, order, script_refs, character_refs, location_ref, storyboard_ref, take_refs, edit_ref, status.
- Asset: id, asset_type, source_provider, source_ref, creator, rights_basis, consent_ref, version, checksum, dimensions_or_duration, accessibility_metadata, storage_ref, reviewer, approval_state.
- Approval: id, target_type, target_id, decision, reviewer, timestamp, evidence_refs, notes.

Do not place provider secrets or private user data in source manifests. Never store an asset as accepted solely because a generation job completed.

## Runtime requirements
- Responsive web/mobile experience with keyboard and screen-reader support.
- Reduced-motion support; no essential information conveyed only by animation.
- Audio muted by default; user-initiated playback.
- Captions/transcripts and accessible media controls.
- Lazy-load noncritical media; preserve fast initial navigation.
- Integrity-verified manifests; clear unavailable/error states.
- Public surfaces expose only approved, rights-cleared assets.
- Feature flags and kill switch for the companion game and media embeds.
- No fabricated LIVE, production, verified or accepted states.

## LINGO platform boundary
LINGOforge is the canonical engineering, build, automation, test, orchestration and release platform. GitHub is source control only. AppDeploy and GitHub-hosted Actions runners are not substitutes for LINGOforge. No LINGOforge execution tool was available in this session; therefore no build, test, deploy, staging promotion or production action is claimed.

## Implementation sequence
1. PRESERVE — inventory branches, releases, assets, Library files and original game source; capture hashes and provenance.
2. REPAIR — reconcile Studio route registry and media contracts; resolve ownership and missing source references without enabling production.
3. VERIFY — run isolated builds and tests through LINGOforge; verify mobile, desktop, accessibility, media loading and game preservation.
4. ACCEPT — independent reviewer accepts route, asset manifest, game regression, data contract and evidence bundle.
5. AUTHORIZE — explicit human release decision for staging/public route and separately for public media.
6. RELEASE — LINGOforge-controlled release only after authorization, then live observation and rollback verification.

## Required acceptance tests
- Canonical route resolves only in authorized staging before release.
- Public and internal access boundaries are tested; internal records are not publicly enumerable.
- Existing game 5×5 interactions, eight locations and JSON export are unchanged and regression-tested.
- Existing original HTML/CSS/JS source hashes are preserved or changes are additive and reviewed.
- All public media have rights/provenance, checksum, caption/transcript and human approval.
- Mute-first, reduced-motion, keyboard navigation, responsive layout and error fallbacks pass.
- No production route, storage, DB, secrets, identity, billing or media mutation occurs during source-only development.
- Evidence package includes commit SHA, pinned environment, LINGOforge run IDs, logs, artifacts, checksums, test results, reviewer and approval.

## Current implementation state
- Design and plan documentation exist in PR #894.
- Creative Claw pre-production film shell exists; no shots or media generated.
- No code route or public page was added.
- No original companion game source was recovered in the inspected paths.
- No LINGOforge execution was performed because no LINGOforge connector/tool was available.
- Production remains PROTECTED HOLD; no release is authorized.
