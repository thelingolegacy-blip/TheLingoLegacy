# KOTTONSCODE + DICE SHIFT HOTEL
## Cinematic Experience Refresh — Creative Master Build Prompt
Version: 1.0
Status: Proposal / source-only creative direction
Scope: Visual identity, episodic storytelling, animation, sound, interaction, gameplay, accessibility, and implementation acceptance criteria
Release authority: No production deployment, merge, public activation, account system, or paid service is authorized by this brief.

---

## 1. Mission

Reimagine KOTTONSCODE and Dice Shift Hotel as two distinct, premium LINGO LEGACY story experiences. Do not merely reskin existing pages. Build memorable worlds with a clear emotional promise, recognizable visual language, meaningful interaction, original sound, character and environment animation, and replayable gameplay.

Use first-principles product thinking:
- Start with the player experience and the core loop, not decorative features.
- Make every animation, sound, screen, and mechanic serve comprehension, emotion, feedback, or discovery.
- Prototype the smallest complete loop before expanding content.
- Prefer systems that can be reused safely over duplicated one-off effects.
- Measure responsiveness, comprehension, accessibility, and replay value rather than feature count.
- Preserve existing canon and source assets; do not overwrite or silently reinterpret established characters, stories, routes, or rights.

Build both experiences in parallel, but keep their brands, tone, progression, audio identity, and game mechanics distinct.

## 2. Shared quality bar

### Visual and motion system
- Cinematic composition with clear focal hierarchy and readable typography.
- Layered environments with foreground, midground, background, depth, parallax, atmospheric particles, and controlled lighting.
- Character motion driven by explicit state machines, not random CSS effects.
- Meaningful transitions between navigation, exploration, dialogue, puzzle, success, failure, and pause states.
- Micro-interactions provide immediate feedback without overwhelming the player.
- Touch-first layouts for phones and tablets; graceful desktop adaptation.
- Target 60 FPS on supported devices; dynamically reduce particles, shadows, and animation complexity on constrained hardware.
- Respect prefers-reduced-motion and provide a low-motion mode.

### Audio system
- Audio is muted by default until a deliberate user gesture enables it.
- Provide persistent, visible master mute and separate music / effects controls.
- Never autoplay speech or loud effects; avoid sudden peaks and repetitive fatigue.
- Use original or properly licensed audio only. Track provenance, license, duration, format, loudness, and intended use in an asset manifest.
- Use adaptive, layered ambience and event-driven sound cues; avoid one generic sound for every action.
- Provide captions or visual equivalents for meaningful spoken information and critical audio cues.
- Ensure gameplay remains understandable with audio off.

### Engineering and delivery
- Use a shared, documented animation/audio runtime where appropriate, but retain separate product themes and manifests.
- Lazy-load noncritical media; preload only assets required for the opening experience.
- Every asset includes ID, source/provenance, version, format, dimensions or duration, route owner, integrity metadata, and accessibility role.
- Provide loading, empty, error, fallback, pause, and recovery states.
- No fake live status, fake online players, fabricated rewards, or simulated backend success.
- Keep prototype progression local and clearly labeled. No child accounts, cloud saves, ads, payments, user-generated content, or behavioral profiling without separate privacy, safety, and governance approval.
- No gambling, wagering, cash-out, or real-money prize mechanics. Dice are puzzle and strategy instruments only.

---

# PART A — KOTTONSCODE

## 3. Brand and emotional promise

Canonical project identity: KOTTONSCODE / KottonsCode.
Creative promise: “Where pets become legends.”

Preserve the existing visual DNA:
- Matte black, deep charcoal, steel texture.
- Cyan/teal collar glow.
- Peaches mystic purple.
- Premium gold highlights.
- Warm, hand-drawn character charm and accessible storybook readability.

The refreshed world should blend premium cinematic craft with warmth, kindness, humor, and emotional safety. Do not make the world frightening, overstimulating, or visually noisy.

Existing story and character references to preserve:
- Kotton, Kimba, Jada, and Peaches.
- Book 1: “Kotton and the Sunny Key.”
- Episode 02: “Kimba’s Blue Clue Trail.”
- Core themes include bravery, asking for help, focus, kindness, teamwork, and playful learning.
- Existing concepts: Bone Hunt, Map Trail, Letter Pop, Badge Builder, ABC Trail, Number Garden, and Code Club.

Do not invent definitive character biographies, breed details, family relationships, or story canon where the source material is silent. Mark new ideas as proposals until approved.

## 4. KOTTONSCODE visual redesign

Create a consistent visual system for:
1. Main world / home hub.
2. Episode and story shelf.
3. Read-aloud story mode.
4. Exploration map.
5. Mini-game selection.
6. Activity / puzzle screen.
7. Local badge and keepsake board.
8. Adult-guided and educator information screens.

World design:
- Cozy neighborhood, storybook forest, garden paths, friendly indoor spaces, and magical discovery locations.
- Multi-plane backgrounds with drifting clouds, leaves, grass, light shafts, fireflies, soft weather, and time-of-day variations.
- Interactive props: paw prints, keys, books, gates, flowers, signs, puzzle pieces, and safe environmental objects.
- Use warm daylight and gentle color transitions. Keep foreground interaction areas visually distinct.

Character animation states:
- Idle / breathing.
- Blink and facial reaction.
- Look-at-target.
- Walk, trot, run, turn, stop.
- Sit, lie down, stretch, tail wag.
- Jump / hop / land with anticipation and follow-through.
- Sniff, investigate, celebrate, reassure, and ask for help.
- Dialogue / listening / thinking.
- Transition and recovery states.

Animation must be interruptible, state-aware, and synchronized with the character's current action. Avoid continuous idle loops that compete with reading or instruction.

## 5. KOTTONSCODE series and episode system

Treat the series as a connected story universe with standalone episode satisfaction and gentle continuity.

Proposed Season One structure:
1. **Kotton and the Sunny Key** — bravery, asking for help, first discovery.
2. **Kimba’s Blue Clue Trail** — focus, observation, sorting clues.
3. **The Great Bone Hunt** — memory, matching, search strategy.
4. **The Map of Helpful Paws** — directions, sequencing, teamwork.
5. **Letter Pop Garden** — letter recognition, phonetic play, sound matching.
6. **The Badge Builder Workshop** — creativity, patterns, construction, reflection.

This is a proposed season map, not approved canon. Preserve the two existing episodes and align new episodes with their established tone. Each episode should include:
- Short cinematic cold open.
- Clear story goal and emotional theme.
- 3–5 interactive beats.
- One meaningful choice or discovery.
- A short playable activity tied to the story.
- A calm, satisfying ending and optional reflection prompt.
- Adult/educator guidance where appropriate.
- Replay path that does not require account creation.

## 6. KOTTONSCODE gameplay loops

Primary loop:
Explore → notice a clue → interact → solve a small challenge → help a character → celebrate → reflect / replay.

Mini-game concepts:
- Bone Hunt: find visible and partially hidden objects using observation, memory, and clue hints. No timed pressure by default.
- Map Trail: follow paw prints and simple direction sequences; support tap-to-follow and optional drag interaction.
- Letter Pop: tap or match letters with spoken phoneme support, captions, and mute-safe visual cues.
- Badge Builder: combine earned local cosmetic pieces into a personal badge; no paid or randomized rewards.
- ABC Trail: match letters to objects and sounds.
- Number Garden: count, group, compare, and discover patterns.
- Code Club: beginner sequencing with move, turn, repeat, and simple cause/effect commands.

Difficulty should adapt through transparent, local, non-sensitive signals such as recent task success and user-selected difficulty. Never infer a child's traits or collect unnecessary personal data. Offer hints without shame, punitive failure, or manipulative streak pressure.

## 7. KOTTONSCODE sound direction

Create an original warm, playful sound identity:
- Neighborhood ambience: gentle breeze, birds, distant city life, leaves, soft environmental texture.
- Forest / garden ambience: birdsong, rustling leaves, water, gentle magical shimmer.
- Character Foley: paw steps differentiated by grass, wood, pavement, and indoor surfaces; collar movement; sniffing; soft movement.
- Interaction cues: page turn, clue found, key shimmer, puzzle placement, gentle success, helpful hint.
- Character voice: optional short original lines with calm delivery; never rely on voice alone for instructions.
- Music: warm melodic motifs with light acoustic / orchestral textures; adaptive intensity during discovery and resolution.

No shrill alerts, startling stingers, loud failure buzzers, or pressure-inducing countdown sounds.

---

# PART B — DICE SHIFT HOTEL

## 8. Brand and emotional promise

Dice Shift Hotel is a sophisticated mystery-adventure world. Preserve the established identity:
- Noir, retro, sophisticated.
- Plum (#5b21b6) and copper (#b45309) as signature colors.
- Art-deco geometry, brass details, dark wood, burgundy accents, warm practical lights, and cinematic shadow.
- Signature symbols may include dice, a hotel key, and a door frame.

The hotel should feel intriguing and alive, not horror-forward by default. Mystery comes from observation, deduction, shifting architecture, character motives, and environmental storytelling.

## 9. Hotel world and visual redesign

Design a navigable hotel with a coherent floor plan and readable landmarks:
- Arrival / lobby.
- Front desk and concierge.
- Elevator bank.
- Guest corridors and numbered rooms.
- Lounge / dining space.
- Service passages.
- Archive / records room.
- Restricted mystery spaces unlocked through story progression.

Every floor should have a distinct visual motif, lighting temperature, ambient sound, and gameplay purpose. Doors, elevators, signs, room numbers, wall art, clocks, lamps, windows, and hotel objects should support clues and navigation.

Use:
- Layered parallax and depth.
- Slow camera push-ins and pans during discoveries.
- Elevator transitions and door reveals.
- Subtle practical-light flicker only when story-relevant.
- Animated dice with believable weight, bounce, roll, settle, and readable faces.
- Room-shift transitions that preserve spatial orientation.
- Distinctive character silhouettes and restrained animation.

Avoid random maze changes that make navigation unfair. Any shifting layout must communicate the rule, preserve a way to reason about it, and provide a recovery path.

## 10. DICE SHIFT HOTEL core gameplay proposal

Core loop:
Arrive → observe → gather clues → roll / allocate dice → change a room or system → test a hypothesis → unlock a lead → resolve a chapter.

Dice are a strategic puzzle language, not gambling:
- Dice faces represent symbols, values, directions, or action types.
- Players choose where and when to use limited dice actions.
- Room mechanisms respond to combinations, order, and timing.
- Rolls should be deterministic or clearly bounded when randomness is used; explain the odds and avoid pay-to-randomize.
- Puzzle outcomes should reward deduction, planning, and exploration rather than luck alone.

Proposed mechanics:
1. **Room Shift:** spend a limited in-level action to rotate, swap, or reconfigure connected room states according to a visible rule.
2. **Keyed Dice:** match a die face to a door, clue, or mechanism symbol.
3. **Elevator Logic:** choose a route based on floor clues, character statements, and changing access conditions.
4. **Evidence Board:** connect discovered clues and distinguish confirmed facts from hypotheses.
5. **Character Conversations:** ask questions, revisit dialogue, and compare statements against physical evidence.
6. **Time / Event Windows:** optional environmental cycles that change clues, not punitive real-time countdowns.
7. **Chapter Resolution:** present a reasoned conclusion and show which clues support it; allow replay to explore alternate interpretations.

These mechanics are proposals pending prototype validation. Do not claim they are already implemented.

## 11. DICE SHIFT HOTEL chapter / series structure

Build a season-style mystery anthology with a persistent hotel mystery connecting chapters.

Proposed progression:
- Prologue: The Check-In — establish the hotel, its rules, and the first impossible room change.
- Chapter 01: The Room That Wasn't There — spatial reasoning and the first room-shift puzzle.
- Chapter 02: The Elevator Ledger — route logic, records, and conflicting clues.
- Chapter 03: The Copper Key — symbol matching, object inspection, and access rules.
- Chapter 04: The Guest in Two Rooms — timelines, testimony, and evidence comparison.
- Chapter 05: The Floor That Moves — multi-room planning and layered mechanisms.
- Finale: The Hotel's Hidden Pattern — combine prior discoveries into a fair, evidence-based resolution.

This is a proposed narrative structure, not approved story canon. Each chapter must have a clear objective, a satisfying standalone resolution, and a meaningful link to the larger mystery.

## 12. DICE SHIFT HOTEL sound direction

Create an original noir hotel soundscape:
- Lobby: restrained lounge piano / brushed percussion, clock movement, distant conversation texture.
- Corridors: carpet-soft footsteps, room tone, distant elevator bell, subtle HVAC.
- Elevator: mechanical movement, cable hum, floor chime, door slide.
- Rooms: distinct acoustics and object-specific sounds.
- Dice: hand contact, roll surface variation, bounce, settle, and a unique readable confirmation cue.
- Discovery: restrained copper / glass / piano motif.
- Mystery reveal: musical tension built through harmony and texture, not loud jump scares.

Use adaptive stems and spatial placement where supported. Keep dialogue intelligible and allow separate control of music, ambience, and effects.

---

## 13. Shared animation architecture

Implement a reusable state-based motion system:
- Scene state: boot, menu, explore, dialogue, puzzle, success, pause, error, transition.
- Character state: idle, move, inspect, react, speak, celebrate, recover.
- Environment state: static, ambient, interactive, event, transition.
- Audio state: muted, enabled, ambience, dialogue, effect, ducking.

Rules:
- Animation and audio events must be triggered by game state, not unrelated timers.
- Prevent overlapping duplicate audio events.
- Provide cancellation and cleanup when scenes change.
- Respect reduced motion and low-power settings.
- Use deterministic timing for puzzle-critical feedback.
- Never hide essential information inside an animation.
- Ensure pause truly pauses gameplay timers, animations, and nonessential audio.

## 14. Mobile interaction and accessibility

- Large touch targets and clear tap affordances.
- No hover-only interactions.
- Keyboard and assistive-technology support.
- Captions, readable text, contrast, and focus visibility.
- Reduced-motion mode and static fallbacks.
- Audio-off gameplay parity.
- Avoid color-only puzzle instructions.
- Support portrait-first layouts where practical, with landscape layouts only when they materially improve a game.
- Preserve user progress locally only where appropriate and clearly disclose persistence behavior.

## 15. Performance, reliability, and asset governance

Targets:
- 60 FPS target on supported devices; graceful 30 FPS fallback on constrained devices.
- Responsive image/video formats and bounded texture sizes.
- Lazy-load chapter assets and stream long audio loops.
- No large asset bundle blocking the first interaction.
- No console errors, broken routes, unhandled media failures, or dead controls.
- Asset manifests validate file existence, dimensions/duration, provenance, and route ownership.
- Use original, licensed, or clearly attributed assets only.
- Test iPhone Safari, Android Chrome, tablet, and desktop breakpoints.

## 16. Prototype and acceptance gates

Build in this order:
1. Inventory existing source, assets, routes, lore, and current behavior.
2. Record preserved canon and gaps; do not duplicate existing assets.
3. Create visual direction boards and responsive screen maps for both products.
4. Prototype one complete playable loop for each property.
5. Add state-based character / environment animation.
6. Add original sound and mute-first controls.
7. Add episode / chapter progression and local demo save only if privacy-safe.
8. Run functional, accessibility, responsive, performance, and asset-provenance checks.
9. Publish an evidence report with screenshots, test results, changed files, commit SHA, and unresolved issues.
10. Request human review before merge, staging activation, or release.

Acceptance requires:
- Every visible control works or is explicitly disabled with an explanation.
- Every gameplay loop can be completed and replayed.
- No critical instruction depends on sound or motion.
- Reduced-motion and muted modes remain fully playable.
- Character and environmental animation do not obscure controls or text.
- All assets have documented provenance.
- No child data collection or unapproved external service is introduced.
- No production deployment, merge, or public activation occurs without the existing LINGO release authorization sequence.

## 17. Final creative instruction

Make both properties feel unmistakably different:
- KOTTONSCODE should feel warm, expressive, safe, playful, emotionally intelligent, and full of discovery.
- DICE SHIFT HOTEL should feel atmospheric, elegant, mysterious, strategic, and intellectually rewarding.

Push the craft and ambition. Do not confuse ambition with unnecessary complexity. Deliver a polished first playable loop, prove it works, then expand the universe with discipline.

**One Legacy. Many Worlds.**
