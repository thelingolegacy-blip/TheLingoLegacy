# DICE SHIFT HOTEL Season 1 Production Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Develop the ten-episode hybrid Season 1 production package and take the canonical pilot through approved animatic and final-production gates.

**Architecture:** Preserve the existing nine-character canon and 30-minute pilot vision board. Build reusable character/location references, scripts, storyboard/animatic, performances, and media assets in the LINGO Studios production workflow; keep all creative artifacts and approval evidence versioned separately.

**Tech Stack:** LINGO Studios; Creative Claw film/character/media workflows; approved AI image/video/voice/music tools; centralized LINGO media manifest; LINGOforge for any source/build/test orchestration.

**Spec:** `docs/superpowers/specs/2026-12-18-dice-shift-hotel-season-1-hybrid-series-design.md`

## Global Constraints

- Hybrid animated/cinematic series; 10 episodes × 30 minutes.
- Preserve Dice, Tiff, Marv, Big Dre, Lola, Patch, Ziggy, Mama Rue, and Ghost as the nine core characters.
- Preserve Episode 1 “The Shift Begins,” Room 1313, Victor Vale, the 1987 floor plan, hidden corridor, Camera 13, old badge, blackout, and Dice's delegation arc.
- Master performance rule: “Shared culture. Individual voice.”
- Philadelphia/East Coast texture without caricature.
- Do not promote lyric-only names into the core cast without a canon decision.
- Human approval required at canon, script, character look, performance, final edit, and release gates.
- No release without rights evidence, output integrity, independent verification, and human authorization.

## Review Focus

- Character drift across scenes — compare approved character sheets and wardrobe/prop continuity before shot approval.
- Spatial drift across the eight hotel zones — validate signage, floor plan, and scene geography against location references.
- Inconsistent Philadelphia cultural voice — review dialogue/performance against individual voice bibles, not a generic dialect preset.
- Mystery over-explanation — test Episode 1 cut to ensure it plants rather than solves Room 1313.
- Music rights/audio sync — verify the final supplied audio file, rights status, duration, and timecode map before use.

---

### Task 1: Canon and Season Bible

**Files:**
- Create/update: LINGO Studios DICE SHIFT HOTEL series bible artifact.
- Source reference: `Dice_Shift_Hotel_Episode_1_Vision_Board.pdf` in the user's Library.

**Interfaces:**
- Consumes: approved series design spec.
- Produces: canon version, season arc, episode registry, character/location references.

- [ ] **Step 1:** Transcribe the locked pilot and nine-character canon into a structured series bible.
- [ ] **Step 2:** Draft all ten episode loglines and A/B/C story movements; keep Episodes 2–10 titles marked working until reviewed.
- [ ] **Step 3:** Check that all mystery seeds and Dice's delegation arc are represented without revealing the complete Room 1313 answer.
- [ ] **Step 4:** Run a canon-diff review against the existing vision board; reject silent renames, role swaps, and unsupported plot changes.
- [ ] **Step 5:** Save the approved canon version and reviewer evidence.

### Task 2: Character Look Bible

**Files:**
- Create: nine reusable Character records in LINGO Studios.
- Create: nine approved reference sheets and one ensemble continuity sheet.

**Interfaces:**
- Consumes: nine canonical character roles and existing poster/look references.
- Produces: stable character IDs, approved visual sheets, wardrobe/prop continuity notes, individual voice direction.

- [ ] **Step 1:** Create Dice's sheet and audition two visual directions.
- [ ] **Step 2:** Review and lock Dice's identity before using him as a visual anchor.
- [ ] **Step 3:** Repeat for Tiff, Marv, Big Dre, Lola, Patch, Ziggy, Mama Rue, and Ghost, one character at a time.
- [ ] **Step 4:** Build an ensemble continuity sheet and validate age/build/silhouette/wardrobe separation.
- [ ] **Step 5:** Record character IDs and approved reference asset checksums.

### Task 3: Lingo Towers Location Bible

**Files:**
- Create: eight reusable location records and approved environment references.

**Interfaces:**
- Consumes: location list in the design spec.
- Produces: stable location IDs, spatial references, signage and lighting rules.

- [ ] **Step 1:** Establish the lobby and front desk master views.
- [ ] **Step 2:** Establish back office/night audit and engineering.
- [ ] **Step 3:** Establish security and laundry.
- [ ] **Step 4:** Establish kitchen and guest floors/ballroom.
- [ ] **Step 5:** Validate the eight zones against the 1987 floor-plan mystery and save their reference IDs.

### Task 4: Pilot Script and Animatic

**Files:**
- Create: Episode 1 script, scene breakdown, dialogue map, storyboard, and animatic records.

**Interfaces:**
- Consumes: approved canon, character IDs, location IDs, existing 12-page pilot vision board.
- Produces: script revision, scene/shot list, storyboard and animatic with timecode.

- [ ] **Step 1:** Reconcile the full pilot screenplay against the existing 30-minute vision board.
- [ ] **Step 2:** Preserve the 11:47 P.M. opening, wedding-party entrance, pipe burst, impossible reservations, Victor Vale, Room 1313, blackout, and sunrise delegation payoff.
- [ ] **Step 3:** Generate storyboards for the complete pilot shot list.
- [ ] **Step 4:** Assemble an animatic with scratch sound and timing.
- [ ] **Step 5:** Obtain human script and animatic approval before final clip generation.

### Task 5: Voices, Music, and Sound

**Files:**
- Create: nine voice/performance records, sound palette, music and rights records.

**Interfaces:**
- Consumes: approved character bibles, user-supplied song lyrics and MusicBun share reference.
- Produces: audition assets, approved dialogue takes, sound cue list, licensed audio reference.

- [ ] **Step 1:** Audition distinct voices for the nine canonical characters; no voice is locked until reviewed.
- [ ] **Step 2:** Build the Lingo Towers sound palette and pilot cue sheet.
- [ ] **Step 3:** Import the supplied MusicBun audio file when available; do not substitute a generated track without explicit approval.
- [ ] **Step 4:** Record rights/permission evidence and analyze duration/sections before syncing.
- [ ] **Step 5:** Lock the audio/timecode map for the pilot trailer and episode.

### Task 6: Pilot Shot Production and Edit

**Files:**
- Create: approved shot clips, dialogue/performance tracks, edit versions, caption/subtitle files, export record.

**Interfaces:**
- Consumes: approved animatic, character/location refs, voice/audio approvals.
- Produces: pilot rough cut, reviewed fine cut, final master candidate.

- [ ] **Step 1:** Generate only the shots required by the approved animatic.
- [ ] **Step 2:** Review character identity, action continuity, camera grammar, lip-sync, and sound per shot.
- [ ] **Step 3:** Assemble rough cut and review pacing.
- [ ] **Step 4:** Correct rejected shots and create a fine cut.
- [ ] **Step 5:** Verify file bytes, format, duration, dimensions, checksum, rights, captions, and source/run identity before human acceptance.

### Task 7: Episodes 2–10 Development

**Files:**
- Create: nine episode outlines and production status records.

**Interfaces:**
- Consumes: approved Season 1 arc and locked pilot.
- Produces: nine reviewed outlines, story A/B/C beats, continuity dependencies.

- [ ] **Step 1:** Draft Episode 2–4 outlines from the map, Camera 13, and laundry mystery.
- [ ] **Step 2:** Draft Episode 5–7 outlines from Patch, Mama Rue, and Ziggy story engines.
- [ ] **Step 3:** Draft Episode 8–10 outlines from Marv's ledger, Victor Vale, and the season finale.
- [ ] **Step 4:** Run season continuity review for character arcs, chronology, clues, and hotel geography.
- [ ] **Step 5:** Mark only human-reviewed outlines as approved for scripting.

### Task 8: Season Delivery Readiness

**Files:**
- Create: season delivery register, rights register, accessibility checklist, media integrity evidence.

**Interfaces:**
- Consumes: all approved episode/asset records.
- Produces: season production status with explicit completed, blocked, and not-started states.

- [ ] **Step 1:** Reconcile all episode scripts, references, and media to the canon version.
- [ ] **Step 2:** Verify asset rights, source provenance, checksums, subtitles, audio levels, and accessibility.
- [ ] **Step 3:** Audit generated-media status separately from finished/exported media.
- [ ] **Step 4:** Obtain independent review and human acceptance.
- [ ] **Step 5:** Keep public release blocked until separate release authorization is recorded.
