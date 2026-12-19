# Blueprint Studio Phase 2 — Operational UI/UX Contract

**Document status:** Source/build specification  
**Scope:** Blueprint Studio, Creative OS Assets Library, Automation Layer, Production Dashboard, shared media contract  
**Canonical repository:** `thelingolegacy-blip/TheLingoLegacy`  
**Release disposition:** PROTECTED HOLD; production activation is not authorized by this document.

> This document defines the target operating contract. A documented screen, manifest, route, automation rule, or asset does not prove that it is implemented, deployed, available at runtime, or accepted. Record unknown states as UNKNOWN; do not infer success from source presence.

## 1. Creative OS source of truth

| Layer | Responsibility | Authoritative output |
| --- | --- | --- |
| Assets Library | Stores approved and candidate creative/technical assets with provenance, rights, versions, integrity, accessibility, and lifecycle state | Versioned creative inventory and asset records |
| Blueprint Studio | Composes eligible assets into website, app, game, cinematic, and brand-specific experiences | Screen/flow blueprints and build specifications |
| Automation Layer | Validates metadata, proposes tags/routes, prepares launch material, and records QA evidence | Auditable automation events and work queues |
| Production Dashboard | Coordinates assets, projects, dependencies, schedules, testing, and publishing readiness | Operator command center and readiness reports |
| Phase 2 Wireframes | Defines screens, controls, navigation, motion, audio, fallbacks, and acceptance criteria | Build-ready interaction contracts |

### Authority and precedence

1. LINGOforge remains the sole canonical build, engineering, test-orchestration, and release platform.
2. LINGOtrace remains the evidence and observability layer.
3. LINGO ID remains the identity boundary; each studio must consume the approved identity/session contract rather than create a competing identity store.
4. LINGO Shield and LINGO Command retain policy enforcement and human oversight responsibilities.
5. GitHub is source control and review evidence only. It is not a substitute for trusted LINGOforge execution evidence.
6. No studio may self-certify its own release. Independent review and explicit human authorization remain mandatory.

## 2. Asset Library taxonomy

The nine canonical collections are:

1. `01_BRAND_SYSTEM` — logos, marks, typography references, color tokens, taglines, brand rules, intro/reveal concepts.
2. `02_CHARACTER_DATABASE` — character sheets, 2D/3D models, rigs, expressions, costumes, voice records, animation sets.
3. `03_WORLD_BUILDING` — environments, locations, maps, props, materials, lighting, particles, ambience.
4. `04_UI_UX_LIBRARY` — navigation, buttons, icons, menus, cards, HUD elements, loading, empty, error, and confirmation states.
5. `05_MOTION_LIBRARY` — logo reveals, route transitions, character motion, interaction feedback, reward effects, event animation.
6. `06_AUDIO_LIBRARY` — theme and background music, UI cues, ambience, dialogue, notifications, transcripts, mute-safe equivalents.
7. `07_PRODUCT_ASSETS` — apparel, books, merchandise, product imagery, mockups, packaging, catalog media.
8. `08_MARKETING_ENGINE` — trailers, posters, thumbnails, social variants, ad concepts, campaign templates, approved copy.
9. `09_TECH_ASSETS` — code components, API contracts, animation components, schemas, manifests, build configuration, deployment descriptors.

### Required asset record

Every candidate asset must carry the following fields. Missing values remain explicitly null or pending; never invent provenance, dimensions, rights, or hashes.

| Field | Requirement |
| --- | --- |
| `asset_id` | Stable unique identifier |
| `version` | Immutable semantic or sequence version |
| `name`, `description` | Human-readable title and purpose |
| `category`, `tags` | One canonical collection and controlled tags |
| `source`, `creator`, `owner` | Origin and accountable ownership |
| `rights_status`, `license_evidence` | Rights classification and inspectable evidence |
| `type`, `mime_type` | Media or technical asset type |
| `dimensions`, `duration`, `file_size` | Applicable technical properties |
| `route_owner`, `project_ids`, `surfaces` | Approved destinations and consuming projects |
| `integrity.sha256` | Verified content digest; pending until computed from actual bytes |
| `accessibility_role`, `alt_text`, `transcript` | Semantic role and required accessible alternative |
| `motion_fallback`, `audio_fallback` | Static/visual alternatives where applicable |
| `lifecycle_status` | Controlled lifecycle value |
| `review_evidence`, `approver`, `approved_at` | Review record; absent until an authorized review occurs |

### Asset lifecycle

`PROPOSED → INGESTED → METADATA_VALIDATED → RIGHTS_REVIEW → CREATIVE_REVIEW → ACCESSIBILITY_REVIEW → TECHNICAL_QA → APPROVED → PUBLISHED → ACTIVE`

Exception states: `REJECTED`, `BLOCKED`, `RETIRED`, `SUPERSEDED`.

- `APPROVED` means review requirements are satisfied; it does not mean deployed.
- `PUBLISHED` means the approved asset is present in an authorized published manifest; it does not alone prove runtime delivery.
- `ACTIVE` requires independently observed runtime use and evidence tied to the deployed version.
- A rights or integrity failure blocks downstream promotion.
- Replacing an asset creates a new version; do not silently overwrite an approved version.
- Retiring an asset must preserve history and identify known consumers before removal.

## 3. Production Dashboard modules and screen contracts

| Module | Main controls | Required screens |
| --- | --- | --- |
| Assets | Ingest, tag, search, version, compare, request review, approve/reject, publish request | Asset Vault, Asset Detail Drawer, Version History, Approval Queue |
| Projects | Create workspace, assign studio, set owner, inspect status/dependencies | Project Board, Project Detail, Studio Status, Dependency Map |
| Timeline | Milestones, sprint windows, event drops, release windows | Calendar, Kanban, Milestone Detail, Release Checklist |
| Testing | QA notes, defects, performance, accessibility, device feedback | QA Board, Issue Detail, Evidence Viewer, Gate Summary |
| Publishing | Prepare destination, inspect readiness, request authorization, view rollout | Publish Center, Destination Detail, Launch Checklist, Rollout Log |

### Shared application shell

- Header: LINGO identity, current workspace/project, environment indicator, user/session menu.
- Primary navigation: Overview, Assets, Projects, Timeline, Testing, Publishing.
- Secondary context: selected project, studio lane, current milestone, filters.
- Global utilities: askLINGO launcher, help, notifications, command search.
- Persistent environment banner: distinguish local, preview, staging, and production using explicit source-backed state.
- Every view must provide loading, empty, error, permission-denied, stale-data, and offline states.
- Do not display a green/live/healthy status unless the corresponding health contract has current evidence.

### Wireframe contracts

#### A. Production Overview
- Entry: authenticated operator → Creative OS → Overview.
- Exit: selected project, asset queue, timeline item, QA issue, or publish checklist.
- Primary CTA: Open Project Board.
- Secondary CTAs: Review Assets; Open QA Board.
- Data: project status, open blockers, pending approvals, milestone dates, recent evidence.
- Motion: short panel entrance; static layout is the fallback.
- Sound: none by default; no critical status may depend on sound.
- QA event: `creative_os.overview.opened`.
- Acceptance: all summary counts reconcile to their underlying records; stale or unavailable data is labeled.
- Destination: internal operator dashboard only.

#### B. Asset Vault
- Entry: Overview → Assets.
- Exit: asset detail, version history, review queue, project association.
- Primary CTA: Add Asset (opens a controlled intake flow; does not auto-publish).
- Secondary CTA: Filter; Compare Versions.
- Data: taxonomy, tags, lifecycle state, source, rights state, owner, version, integrity.
- Motion: drawer transition; reduced-motion uses immediate state change.
- Sound: optional, muted by default.
- QA event: `creative_os.assets.vault_opened`.
- Acceptance: search/filter are deterministic; lifecycle and rights states are visible; candidate assets are excluded from runtime manifests.
- Destination: internal asset registry.

#### C. Asset Detail Drawer
- Entry: Asset Vault → selected asset.
- Exit: back to vault, version compare, review request, project detail.
- Primary CTA: Request Review.
- Secondary CTA: View Source; Compare Versions.
- Data: complete asset record, provenance, preview, digest, consumers, approvals, change history.
- Motion: drawer with focus management; static/instant fallback.
- Sound: none.
- QA event: `creative_os.assets.detail_opened`.
- Acceptance: unknown metadata is visibly pending; no approval control is available to an unauthorized role; digest is only shown as verified after calculation against actual bytes.
- Destination: internal asset registry and review queue.

#### D. Project Board
- Entry: Overview → Projects.
- Exit: project workspace, dependency map, timeline, studio lane.
- Primary CTA: Open Workspace.
- Secondary CTA: View Dependencies.
- Data: owner, project type, stage, blocked tasks, linked assets, gates, target milestone.
- Motion: card hover/lift only when motion is enabled; static focus treatment is equivalent.
- Sound: none.
- QA event: `creative_os.projects.board_opened`.
- Acceptance: every project links to an owner and current work state; missing data is marked UNKNOWN, not complete.
- Destination: project workspace.

#### E. Timeline and Release Checklist
- Entry: Project → Timeline or global Timeline.
- Exit: milestone detail, linked task, QA gate, publish readiness.
- Primary CTA: Open Milestone.
- Secondary CTA: View Release Checklist.
- Data: planned dates, dependencies, owners, blockers, gate state, evidence links.
- Motion: optional timeline interpolation; static calendar/kanban fallback.
- Sound: optional reminder only after user opt-in.
- QA event: `creative_os.timeline.milestone_opened`.
- Acceptance: dates are timezone-aware; blocked dependencies cannot be silently marked complete; release checklist distinguishes planned from verified.
- Destination: project schedule.

#### F. QA Board and Evidence Viewer
- Entry: Testing → QA Board.
- Exit: issue detail, linked asset/project, evidence record.
- Primary CTA: Record QA Finding.
- Secondary CTA: Open Evidence.
- Data: environment, build/commit, device/browser, steps, expected/actual result, severity, evidence, reviewer.
- Motion: none required.
- Sound: none.
- QA event: `creative_os.qa.finding_recorded`.
- Acceptance: PASS requires reproducible criteria and evidence; FAIL/BLOCKED/NOT RUN remain distinct; source inspection is not runtime QA.
- Destination: LINGOtrace-linked evidence record and issue queue.

#### G. Publishing Center
- Entry: Publishing → Publish Center.
- Exit: destination checklist, rollout log, rollback record.
- Primary CTA: Prepare Release Candidate.
- Secondary CTA: View Destination Requirements.
- Data: approved build, artifact digest, environment, destination, rights/accessibility status, required approvals, rollback plan.
- Motion: none required.
- Sound: none.
- QA event: `creative_os.publishing.readiness_opened`.
- Acceptance: preparation is not authorization; production action remains disabled unless all required gates and separate human authorization are satisfied.
- Destination: authorized release workflow only; no direct publish shortcut.

## 4. Studio pipelines

All studios share the same controlled sequence:

`BRIEF → DESIGN → ASSET_SELECTION → BUILD → PREVIEW → QA → ACCEPTANCE → AUTHORIZATION → PUBLISH`

The first six stages can be worked in non-production contexts as authorized. Acceptance, authorization, and publication are separate states. A studio cannot skip stages or self-approve its own output.

### Website Studio
Homepage, portals, landing pages, storefront pages, member dashboard.
- Define route ownership, responsive breakpoints, content model, navigation, SEO metadata, error/empty states.
- Required checks: link integrity, keyboard navigation, focus visibility, contrast, responsive layout, asset rights, route loading.
- Output: route/screen blueprint, content manifest, QA checklist.

### App Studio
Splash, login, profile, dashboard, rewards, store, settings.
- Use LINGO ID for identity/session; do not duplicate account authority.
- Define offline, expired-session, denied-permission, loading, retry, and error flows.
- Output: screen map, navigation graph, API/data contract, platform QA matrix.

### Game Studio
Concept → character → environment → gameplay → animation → sound → testing → launch.
- Define game state, input, tutorial, pause/resume, progression, accessibility, save boundaries, and virtual reward rules.
- Real-money wagering, cash-out, prize redemption, or payment activation are out of scope absent separate compliance and release authorization.
- Output: game design blueprint, interaction map, asset manifest, test scenarios.

### Cinematic Studio
Scene → camera → lighting → animation → voice → sound → final render.
- Record source rights, character/voice permissions, scene timing, captions/transcripts, audio mix, render settings, and fallback poster.
- Output: shot list, timeline, source manifest, caption/transcript package, render acceptance checklist.

### Brand Studios
That’s My Lingo, Kotton’s Code, Loyalty Lane, Obsidian Closet, and other approved brand workspaces.
- Each brand has a governed brand bible, character/mark rights, tone, typography, palette, product rules, and approval owner.
- Shared assets may be reused only when their surface permissions and rights allow it.
- Output: brand-specific component and campaign blueprint.

## 5. Shared Studio Media & Production contract

### Visual system
- Canonical direction: Crimson / White / Shadow Noire; black/obsidian surfaces with Crimson Shadow `#C41E3A` accents.
- Maintain semantic color tokens for text, surface, border, focus, success, warning, and error.
- Use a consistent LINGO icon family with accessible names; decorative icons must be hidden from assistive technology.
- Brand marks remain concepts until approved by brand owner and rights review. Do not substitute an unreviewed concept for the final identity.

### Motion
- Motion categories: ambient, entrance, route transition, hover/focus, card/reel, character, reward, and event.
- Every animated state must have a reduced-motion equivalent.
- Avoid flashing, forced motion, and motion that blocks task completion.
- Motion must never be the only carrier of status or meaning.

### Audio
- Mute-first; no autoplay music or voice.
- Navigation and interaction cues are optional and user-controlled.
- Provide visual feedback for every sound cue.
- Music/voice rights, voice consent, provenance, and permitted use must be recorded.
- Audio generation or paid mastering must follow the separately approved membership/entitlement model and cost authorization.

### Loading, error, and responsive behavior
- Branded boot/loading shell with deterministic static fallback.
- Route-level loading and error boundaries; meaningful retry and recovery paths.
- Mobile, tablet, and desktop layouts must be specified and reviewed independently.
- Lazy-load noncritical media; preload only critical above-the-fold resources.
- Use responsive images and explicit dimensions/aspect ratios to reduce layout shift.
- Cache behavior must be versioned and compatible with rollback.

### Runtime asset contract

Canonical media directories:

- `/assets/visuals`
- `/assets/audio`
- `/assets/animation`
- `/assets/icons`
- `/assets/video`
- `/assets/manifests`

Every runtime manifest entry must resolve to a versioned asset record and include an integrity digest, route/project owner, media type, technical dimensions/duration, and accessibility metadata. A candidate asset must not be referenced by a production route.

### Shared Studio OS lanes
- Unified shell and navigation.
- askLINGO launcher boundary.
- Shared identity/session boundary.
- Shared route registry.
- Health/readiness contract.
- Telemetry contract.
- Error boundary and loading/error/empty states.
- Media availability and integrity observation.

A contract declaration is not proof that its service, integration, or telemetry is operational. Each shared capability needs its own implementation and runtime evidence.

## 6. Automation Layer

### Target flow

`ASSET_ADDED → INTAKE_VALIDATION → AUTO_TAG_SUGGESTED → RIGHTS_CHECK_QUEUED → STORED → STUDIO_ROUTE_PROPOSED → REVIEW → APPROVED → AVAILABLE_TO_AUTHORIZED_STUDIOS → MARKETING_DRAFT_CREATED → QA_NOTE_TRACKED`

“Available everywhere” means discoverable to authorized workspaces through the registry. It does not mean automatically copied into every runtime bundle.

### Automation rules

| Rule | Trigger | Action | Guard / failure behavior |
| --- | --- | --- | --- |
| Intake validation | New asset record | Validate required fields and file type | Reject malformed record; retain reason |
| Auto-tag suggestion | Metadata extracted | Suggest taxonomy/tags | Human review for ambiguous tags |
| Rights routing | Rights fields missing or restricted | Queue rights review | Block publishing and marketing use |
| Studio routing | Project/surface metadata present | Propose eligible studio associations | Respect route ownership and permissions |
| Manifest preparation | Asset approved and selected for a build | Generate candidate manifest entry | Never activate production automatically |
| Marketing draft | Approved campaign-eligible asset | Create draft variants/copy | No auto-posting, paid spend, or unapproved claims |
| QA tracking | QA result recorded | Link finding to build, asset, and project | Missing evidence stays NOT VERIFIED |
| Version retirement | New version supersedes old | Mark prior version superseded after dependency review | Do not delete history or break consumers |

### Automation safety
- All actions are idempotent and auditable.
- Preserve actor, trigger, timestamp, input version, output, and result.
- Require human review for rights, brand, public marketing, and release decisions.
- Never infer approval from a missing review.
- Never create paid services, purchases, external account connections, or provider mutations.
- Never post externally or spend advertising budget automatically.
- Retry transient errors safely; quarantine repeated or integrity-related failures.

## 7. Wireframe and interaction definition of done

Every screen and user journey must document:

- Stable screen ID, owner, version, status, and intended user role.
- Entry path, exit path, back behavior, and deep-link behavior.
- Primary CTA, secondary CTA, disabled states, and permission rules.
- Data sources, API dependencies, loading/error/empty/offline states.
- Required asset IDs and approved versions.
- Animation trigger, duration class, reduced-motion fallback, and static state.
- Sound cue, user opt-in, mute-safe behavior, and visual equivalent.
- Keyboard order, focus management, semantic labels, contrast, and screen-reader behavior.
- Analytics/QA event name and privacy classification.
- Test setup, steps, expected result, actual result, and evidence location.
- Acceptance criteria, publishing destination, rollback behavior, and approver.

A wireframe is not accepted solely because it looks complete. Interaction, accessibility, responsive behavior, and data dependencies must be reviewable.

## 8. Acceptance matrix

| Gate | Required proof | Failure disposition |
| --- | --- | --- |
| Source integrity | Reviewed commit, versioned files, no secrets | BLOCKED |
| Asset integrity | Actual bytes, computed SHA-256, manifest match | BLOCKED |
| Rights | Creator/owner and license/permission evidence | BLOCKED |
| Brand | Approved brand direction and mark usage | BLOCKED |
| Accessibility | Keyboard, focus, semantics, contrast, reduced motion, captions/alternatives | FAIL or NOT RUN |
| Static validation | Schema, lint, type, link, and manifest checks actually executed | NOT VERIFIED until logs exist |
| Runtime validation | Deployed preview/staging, route observations, console/network checks | NOT VERIFIED until observed |
| Device/browser QA | Supported viewport/device/browser results | NOT VERIFIED until executed |
| Security | Auth boundary, authorization, input validation, data/privacy review | BLOCKED |
| Acceptance | Independent reviewer and explicit decision | PENDING |
| Release | All governing gates plus separate human authorization | HOLD |

Record each check as one of `NOT STARTED`, `IN PROGRESS`, `BLOCKED`, `FAILED`, `NOT RUN`, `VERIFIED`, or `ACCEPTED`. Do not collapse these statuses.

## 9. Publishing and platform destination map

| Destination | Preparation requirements | Activation boundary |
| --- | --- | --- |
| Web | Route ownership, approved manifest, preview QA, security/accessibility checks | Separate authorized deployment |
| iOS App Store | App build/signing, privacy disclosures, device QA, store metadata | Explicit release approval and account authorization |
| Google Play | Android build/signing, data safety disclosures, device QA, store listing | Explicit release approval and account authorization |
| LG webOS / ThinQ surfaces | Device/platform compatibility, packaging, remote/input QA, store policy | Separate platform review and publication authorization |
| Social channels | Approved creative, copy, rights, captions, destination links | Manual review and manual posting only |
| Commerce | Catalog accuracy, product rights, fulfillment/support readiness | Checkout/payment activation separately gated |

Store readiness is not store submission. Submission is not approval. Approval is not public release.

## 10. Promotion Hub guardrails

- Maintain a manual campaign queue with asset, copy, channel, owner, review state, schedule proposal, and destination.
- Proposed promotion windows are planning metadata only; no automatic publication or spend is permitted.
- Surveys must disclose purpose, data collected, retention, and contact/consent path.
- Payment providers, checkout, subscriptions, paid ads, and real-value reward redemption remain design-only until their own compliance, security, provider, cost, and release approvals are documented.
- Report impressions/conversions only when a connected data source and measurement contract are verified; do not fabricate performance metrics.

## 11. Implementation sequence

1. Reconcile this contract against existing `docs/blueprint-studio-phase-2.md`, `studio/production-feature-manifest.json`, existing studio directories, and open asset-foundation work. Do not create duplicate registries.
2. Define and validate asset-record and manifest schemas.
3. Build the Assets Vault and project/timeline/QA/publishing wireframes in an isolated branch.
4. Implement local/preview-only UI states using fixture data clearly labeled as fixtures.
5. Add static schema and manifest checks; record actual command output and commit correlation.
6. Integrate LINGOforge/LINGOtrace contracts only through approved interfaces; do not invent a parallel executor.
7. Perform independent responsive, accessibility, security, and runtime QA.
8. Submit evidence for human acceptance.
9. Keep production activation disabled until the governing G02 and downstream release gates pass and separate release authorization is recorded.

## 12. Current implementation truth

At the time this document is authored:
- The Phase 2 outline exists in the repository.
- The shared production feature manifest declares `production: false`.
- Existing media and asset foundation work is staged; its draft PR describes the monogram as a concept and the media pipeline as disabled.
- The target screen contracts, lifecycle, automation rules, and acceptance matrix in this document are specifications, not verified runtime features.
- No claim is made that the dashboard, automation workers, media delivery, asset vault, or platform publishing are operational.
- No paid services, purchases, external account connections, production asset activation, or production deployments are authorized by this document.

**Required sequence:** PRESERVE → REPAIR → VERIFY → ACCEPT → AUTHORIZE → RELEASE.

**Runtime truth sequence:** SOURCE → BUILD → DEPLOY → LIVE OBSERVATION → VERIFICATION → ACCEPTANCE.

Production remains PROTECTED HOLD. Missing evidence means UNKNOWN, not PASS.
