# LINGO Portfolio — Domain Master-Plan Packets

**Parent:** #694 / PR #695  
**Purpose:** Convert the portfolio-wide charter into bounded, reviewable domain plans.  
**Status:** Planning baseline; all implementation and release states remain evidence-dependent.

Each packet below is a scope baseline. The product owner role, exact source repository/ref, runtime, provider, staffing, funding and legal status must be populated from evidence during the domain inventory. No placeholder is an actual assignment.

## D01 — THE LINGO LEGACY Flagship and Portfolio Gateway

**Purpose:** The canonical public entry point for the parent portfolio and the trusted navigation layer to every approved world.

**Scope**
- Corporate/portfolio home, product directory, search, categories, featured collections, product status and approved calls to action.
- Brand story, founder/leadership representation as approved, contact/support, trust, privacy, terms and accessibility.
- Route registry and canonical destination mapping; child products do not take over the apex root.
- Clear separation between public marketing pages, authenticated product apps and private Studio/admin routes.

**Work packages**
1. Audit every public route, page, menu, asset, redirect, metadata tag and external link.
2. Map each route to one product owner, source path, runtime, canonical URL and status.
3. Reconcile the existing B12 proposal with Cloudflare-hosted product runtime; do not move domains while unresolved.
4. Fix broken navigation and dead controls in isolated source changes.
5. Add privacy-safe SEO, structured metadata, sitemap and AI crawler policy.

**Acceptance:** route/control inventory complete; no dead controls; canonical links and asset provenance pass; mobile/desktop/accessibility checks pass; live status claims match evidence.

## D02 — LINGO ID, Profile, Wallet and Shared Identity

**Purpose:** One opt-in identity and account contract across independent products.

**Scope**
- Guest/demo mode where appropriate; registration, verification, sign-in/out, recovery, session expiry, consent, privacy settings, account export/deletion and revocation.
- Profiles, preferences, account linking, age/guardian boundaries and user-controlled cross-product sharing.
- Separate wallet views and ledgers for virtual XP/currency, funded promotional benefits, gift cards, merchant credits, payment/settlement and payroll; future regulated funds remain separate.

**Work packages**
1. Resolve identity issuer/project and canonical claims, audience, scopes and token lifecycle.
2. Implement cryptographic token verification, revocation, MFA for privileged operators and server-side RBAC/ABAC.
3. Define account linking, merge conflicts, recovery and deletion/export.
4. Define ledger contracts, idempotency, append-only history, reversals and reconciliation.
5. Build staging-only end-to-end tests and cross-user isolation tests.

**Acceptance:** positive and negative auth tests pass; no client-trusted role or balance writes; cross-user isolation proven; consent and deletion workflows tested; backups and recovery demonstrated.

## D03 — askLINGO / LINGOai Intelligence Platform

**Purpose:** Governed assistant, multimodal intelligence and bounded agent execution for approved LINGO workflows.

**Scope**
- Conversation modes, model/provider adapters, multimodal intake/output, prompt and context policy, memory/knowledge retrieval, citations, tool/agent registry, task orchestration, evaluation, safety, telemetry, cost and admin.
- Preserve existing askLINGO assets and disabled production facade.

**Work packages**
1. Reconcile all 17 v2 workstreams and 24 architecture/governance documents into one dependency matrix.
2. Define provider-neutral model adapter contracts, data classification and retention.
3. Implement exact-scope capability and agent registries; tools default disabled.
4. Add grounding/citation, prompt-injection, refusal, privacy, hallucination and regression evaluations.
5. Add per-task latency/cost budgets and user-visible controls.
6. Stage-test identity, approvals, audit and tool invocation before any facade enablement.

**Acceptance:** reproducible evaluation set and scorecards; citation fidelity and safety thresholds approved; no unauthorized tool execution; secrets remain server-side; production facade remains disabled until separate approval.

## D04 — LINGOworld Service Portfolio

**Purpose:** A coherent family of bounded services, not a single undifferentiated application.

**Service packets**
- **LINGOtravel:** destination discovery, itinerary planning, booking/search integrations, traveler support, provider handoff and clear agency/reseller role.
- **LINGOcampus:** course catalog, enrollment, learner accounts, curriculum, instructor operations, progress and credential truth.
- **LINGOsupport:** case intake, routing, SLA, status, knowledge base, escalation and privacy-safe support history.
- **LINGOvoice / LINGOphone:** telecom feasibility, carrier/number provider, emergency calling obligations, portability, billing and support.
- **LINGOwifi Home/Go/Global:** access provisioning, hotspot/device compatibility, network partner, privacy, billing and support.
- **LINGOshield:** threat model, protection boundaries, incident intake, responsible disclosure and verifiable security claims.
- **LINGOboom / LINGOlounge:** creator and community experiences, content moderation, age policy, rights and abuse response.
- **LINGOdonations:** verified recipient/sponsor, restricted-fund accounting, donor terms and solicitation/tax treatment.
- **Wearables / maps / connected devices:** OEM/platform SDK, hardware, permissions, data minimization, location/privacy and device support.

**Acceptance:** each service has a product brief, customer and operator, geography, service terms, partner/provider, cost model, support/incident process, data classification, legal review and end-to-end acceptance. Do not claim service availability before these exist.

## D05 — LINGOslots: Slot and Casual Casino-Style Entertainment

**Purpose:** Standalone, transparent virtual-credit entertainment experiences.

**Products:** That's My Lingo; UhNo Lingo University / U-No; Lingo Eruptions / Lingo Lions identity to be reconciled; Cashman Lingo Mania; other approved slot titles.

**Work packages**
1. Build a title-specific source/asset/game-bible inventory.
2. Preserve That's My Lingo 5×3 layout and Option 2 wagerUnits contract: total stake divided equally across 20 paylines with integer/fixed-point arithmetic.
3. Document symbol weights, paytable, lines, payout math, RNG/test seeds, max virtual exposure and rounding.
4. Build deterministic test vectors, boundary tests, debounce/idempotency and save/replay.
5. Show clear virtual-only, no cash value, no wagering and no prize redemption disclosures.

**Acceptance:** independently playable; server-authoritative score/reward events where shared services are used; math and fairness tests pass; no negative demo balance; no live payment/wagering/prize features.

## D06 — LINGOslots: Spades and Card Games

**Purpose:** A complete rules-correct card-game experience.

**Products:** Spades Is My Lingo and any card-game title confirmed in the canonical registry.

**Work packages**
- Deck integrity, shuffle/deal, bidding, turn order, legal moves, follow-suit, trump, trick resolution, nil/variants, partnership scoring and game end.
- Tutorial, AI difficulty, timeouts, pause/resume, reconnect, rematch, score explanation and match history.
- Multiplayer authoritative sessions, anti-collusion, anti-abuse and verified results.

**Acceptance:** deterministic rule suite covers all legal/illegal move cases; AI and timeout behavior tested; disconnect/reconnect and match settlement are reproducible; no wagering or cash prizes.

## D07 — LINGOarcade

**Products:** Tricia's Escape; Doughboy's Oasis; Crazy Weasols; Silly in Philly: The Streets Run on Loyalty; Jersey Shore: The Undead; additional accepted arcade concepts.

**Work packages**
1. Approve game bible, genre, core loop, characters, narrative canon, level map and difficulty curve per title.
2. Build a complete boot/tutorial/play/pause/restart/save/results/replay loop.
3. Define controls for touch, keyboard and controller/TV remote only where supported.
4. Complete level progression, enemy/obstacle behavior, scoring and accessibility.
5. Add offline, crash recovery, telemetry and per-title feature flags.

**Acceptance:** each title launches independently and completes its first full loop; saves/reloads; no soft-lock; asset rights documented; title-specific test suite and device matrix pass.

## D08 — LINGOlibrary and Publishing

**Purpose:** A governed catalog and distribution pipeline for LINGO-owned and properly licensed books.

**Products:** Kotton's Code publishing catalog, The Block I Grew Up On, Say It Again, Dice Shift Hotel, Legacy Legends and future approved titles.

**Work packages**
- Manuscript and editorial workflow, version/canon control, metadata, cover/interior design, illustration provenance, accessibility, formats, pricing, ISBN/imprint/distribution decisions, print/fulfillment and rights windows.
- Reader/catalog experience, search, previews, bookmarks/progress and accessible typography/audio where licensed.
- Author/creator contracts, royalties and permissions.

**Acceptance:** final manuscript and art approvals, rights/territory/format records, proof review, accessibility and metadata validation, distribution/fulfillment plan and support terms.

## D09 — Kotton's Code IP, Studio and Family Experience

**Purpose:** Protect the original Kotton's Code world while enabling a creator pipeline and age-appropriate family exploration.

**Work packages**
1. Lock canon, characters, world bible, season/episode/book inventory and rights.
2. Separate staff-only creator Studio from family-facing product.
3. Verify staff identity, least-privilege roles, asset pipeline and approval history.
4. Implement parent/guardian controls, age-appropriate settings, moderation, consent, data minimization and deletion/export.
5. Complete image/audio/story rights, accessibility, captions and reading support.

**Acceptance:** creator workflow role tests pass; all canon/assets have provenance; independent child privacy/safety review passes; no public child account or targeted child data collection before approval.

## D10 — LINGOlane Apparel, Designs and Promotions

**Purpose:** A standalone apparel and design-commerce brand with verified catalog and fulfillment.

**Work packages**
- Brand and product catalog, approved SKUs/variants, supplier identity, stock, price, imagery and product-rights records.
- Product detail, sizing, cart/checkout handoff, tax/shipping, order confirmation, returns/refunds, fulfillment and support.
- Designs & Promotions service catalog, creative brief, proof/approval, production and delivery terms.
- Inventory and order reconciliation; customer communication and chargeback/dispute handling.

**Acceptance:** merchant API access verified; catalog values match supplier/merchant source; checkout, refund and fulfillment tested in sandbox; no fabricated stock, pricing or successful order claim.

## D11 — Loyalty Lane Cycle / Laundry-Cycle

**Purpose:** Member and operator experience that coordinates verified laundry services and funded benefits.

**Work packages**
1. Separate Philadelphia and Cumberland County NJ regional operating plans.
2. Hub registry, verified hours, accessibility, operator agreements, service catalog and support.
3. Member identity, branch/staff scopes, service requests and read-only cycle tracking.
4. Provider-neutral machine/card adapter; machine control and card loading only through authorized operator/provider interfaces.
5. Beacon intake, assignment, acknowledgement, retries, escalation and audit.
6. Separate promotional coin, funded laundry-credit, payment/settlement and payroll ledgers.
7. Offline-safe directory and mobile notifications.

**Regional baseline:** Cumberland County target is nine hubs: three in Vineland, three in Millville and three in Bridgeton. Philadelphia coverage is a separate plan. A 24/7 target is not an operating-hours claim; verify sites and agreements.

**Acceptance:** member isolation and operator authorization pass; machine telemetry provenance and idempotency pass; reward credits are funded and reconciled; actual service hours and locations are verified; no unapproved card load or machine control.

## D12 — LINGOmedia, LINGOvox and Creator Studio

**Purpose:** Rights-aware creation, production and distribution workflows for audio, music, video and media IP.

**Work packages**
- Content intake, rights/consent/release records, metadata, versioning, editing, collaboration, review, captions/transcripts, moderation, export, publishing and takedown.
- Provider adapters for approved music/media services; user OAuth and scopes; API quotas and terms.
- Distinguish user-uploaded content, LINGO-owned IP, licensed catalog and third-party embeds.
- Reconcile LINGOvox / SOUNDLAUNCH-NEXUSSONICBOOM naming, askLINGO overlap and A&R feature ownership.

**Acceptance:** every published asset has ownership/license, permitted use, territory and term; provider calls are authorized; no distribution or catalog rights are implied by a connector alone.

## D13 — LINGO Studio and Enterprise Operations

**Purpose:** One governed operating interface for portfolio work, not a second source of truth.

**Modules:** Main Hub, Resource Center, Release Center, asset/creator Studio, knowledge center, product operations and role-specific responsibility centers.

**Work packages**
1. Reconcile the 22 responsibility-center taxonomy with current EMS/LECS/LKIS/Studio proposals.
2. Build read-only GitHub/source inventory first; add Cloudflare/Firebase/provider adapters only with scoped credentials.
3. Record status freshness, source IDs, partial failures and unavailable permissions.
4. Add evidence ledger, approvals, change records, audit, incident and release views.
5. Keep write actions disabled until server-side authorization, dual control and approval audit pass.

**Acceptance:** every dashboard field has provenance and timestamp; stale/unknown is visible; permissions and audit are tested; no browser secret or privileged mutation path; independent UI and security QA passes.

## D14 — LINGO Knowledge & Intelligence System

**Purpose:** Source-grounded organizational knowledge, retrieval, provenance and decision support.

**Work packages**
- Division onboarding templates, canonical source precedence, classification, owner, freshness and rights.
- GitHub-first ingestion; deterministic search and citation preservation before semantic/vector expansion.
- Contradiction handling, source freshness, deletion/retention, access filtering and audit.
- Provider-neutral AI retrieval with data classification and evaluation.
- Backup, restore, corruption recovery and integrity checks.

**Acceptance:** every answer can identify its source and freshness; restricted sources are not leaked; stale/contradictory content is surfaced; ingestion and restore tests pass; knowledge verification is not confused with product/release approval.

## D15 — Community, LegacyXclub, LINGO Impact and Bridged Gap

**Purpose:** Governed community, service and impact programs with clear beneficiary protections.

**Work packages**
- Program charter, target community, geography, eligibility, safeguarding, services, referral partners and complaint/appeal process.
- Funding source, restricted-fund controls, reporting, outcomes and conflict-of-interest policy.
- Community profiles, moderation, safety, privacy and consent.
- Nonprofit/for-profit/fiscal-sponsor structure and charitable solicitation review.

**Acceptance:** legal structure and claims verified; funding and beneficiary criteria documented; safeguarding and complaint workflows tested; no donation tax claims absent verified status.

## D16 — LINGO Campus and Education

**Purpose:** Learning products, curriculum and learner support with accurate credential claims.

**Work packages**
- Audience/age group, learning outcomes, curriculum, lesson structure, assessments, instructor role and accessibility.
- Enrollment, learner progress, content rights, moderation, guardian/learner privacy and retention.
- Credential policy and any accreditation/provider requirements.
- Instructor and support operations, refunds and learner complaints.

**Acceptance:** curriculum review, rights and accessibility pass; privacy/age policy and instructor roles are enforced; credentials are accurately described and independently verified.

## D17 — LINGOtravel

**Purpose:** Travel discovery and trip support, with transaction and agency responsibilities explicit.

**Work packages**
- Traveler personas, destinations, itinerary builder, search and supplier inventory.
- Decide whether product is informational, referral/affiliate, agency or reseller; define contracts, commission and customer support responsibility.
- Booking, payment, cancellation, refund, disruption and traveler support workflows only where provider agreements permit.
- Location/privacy controls and accessible mobile journeys.

**Acceptance:** provider access and commercial role verified; live inventory and pricing are source-backed; booking lifecycle and support obligations pass sandbox tests; all consumer terms and jurisdictional obligations reviewed.

## D18 — LINGO Infrastructure, Connectivity and Physical Expansion

**Purpose:** Long-horizon infrastructure and device domains, deliberately separated from software prototypes.

**Scope:** LINGOphone, LINGOwifi, wearables, device integrations, hospitality/housing, roads, street lighting, water, wastewater, drainage and sewer-flow monitoring.

**Work packages**
- Feasibility, jurisdiction, operator and procurement map.
- OEM/carrier/utility partnerships, standards, permits, data rights and service boundaries.
- Engineering design, safety case, qualified professional review, insurance, commissioning and maintenance.
- Cybersecurity, privacy, resilience, incident and continuity plan.
- Capital, operating cost, procurement and exit analysis.

**Acceptance:** no field deployment without approved design, qualified professionals, permits, insurance, contracts, safety inspections, funding and operating authority. Software simulation is never represented as physical infrastructure operation.

## D19 — Additional Concepts and New Ventures

**Items to reconcile:** TRDÉ, OASIS: Crews & Legacies, Multiplayer Rap Arena, Auto Racing Universe, LINGO Impact and any other proposed worlds.

**Work packages**
- Verify concept distinctness, naming, IP ownership, audience, problem, value, competitive landscape and business model.
- Decide whether each is a product, feature, campaign, character/world, internal tool or historical alias.
- Assign canonical ID only after the classification decision.
- Preserve historical names and assets; no premature public launch or domain purchase.

**Acceptance:** approved one-page concept brief, no duplicate with existing title, owner role, cost/risk estimate, IP/brand clearance path and explicit portfolio priority.

## 20. Universal domain completion checklist

A domain plan is not complete until it includes:
- Product brief, target users, value proposition, non-goals and canonical name/ID.
- Source repository/ref, routes, runtime, data, providers, assets and ownership.
- Feature inventory, user journeys, failure modes, accessibility and support.
- Security/privacy/content/age classification and threat model.
- Rights, legal, jurisdiction, contract and funding requirements.
- Operating roles, staffing assumptions, SLAs, incident and recovery.
- Cost model, unit economics, supplier/provider dependencies and budget.
- P0–P3 backlog, dependency graph, risks and decision records.
- Test matrix, evidence artifacts, independent acceptance and rollback.
- Release scope and separately recorded authorization.

## 21. Current completion semantics

These packets establish what each domain must finish. They do not assert that every detailed plan, implementation, provider connection, legal approval or test has already been completed. Each domain must be populated from source inspection and reviewed before its status advances.

## D20 — CREDIT A&R Bank / Capital, Loyalty and Reputation Platform

**Purpose:** Preserve and complete the existing Credit A&R Bank interactive app as a governed creator-authorization, capital-intelligence and community-capital portal. The product name is not a claim that LINGO is a chartered bank or authorized deposit-taking/lending/securities institution.

**Existing user-confirmed journey:** “1–5 Gate (Duolingo)” / Creation Authorization. Required creative files are uploaded, each must be marked heard using verifiable listening evidence, the member submits a 1–5 score, and creation unlocks only at 4/5 or higher. Recover the original app source before changing this gate; do not substitute the separate static game quality script or G02 infrastructure gates.

**Work packages**
1. Recover the original app builder/project, preview URL, source, assets, database and deployment records; inspect and preserve the existing UI and working gate.
2. Add server-verifiable upload, immutable asset version/hash, playback/listening evidence, score submission, anti-replay and creation-authorization events.
3. Implement the separate 180-day Loyalty Score model (Consistency 20%, Quality 25%, Impact 20%, Improvement Velocity 20%, Longevity 15%), event reconstruction, decay, anti-farming, disputes and appeals.
4. Reuse central SAAAE for server-side default-deny RBAC/ABAC, scoped approvals, revocation, policy versioning and append-only audit.
5. Implement non-transferable reputation credentials and the Community, Creator & A&R, and Institutional Stewardship governance chambers.
6. Separate Grant Capital, Loan Capital, A&R Legacy investment, internal capital allocations, virtual credits, customer payments/settlement, gift-card benefits and payroll into distinct workflows and ledgers.
7. Build sponsor/impact reporting and explore local and national Big Brothers Big Sisters pathways separately, with partner-approved youth safeguarding and privacy.
8. Add test-mode-only Buy Credits provider adapters, signed webhook verification, idempotency, refund handling and ledger reconciliation. Keep live payment disabled.

**Acceptance:** original 1–5 Gate is preserved and server-verified; 4/5 unlock is enforced; Loyalty Score is reconstructable and payment-independent; central authorization covers protected lanes; reputation is non-transferable/revocable; governance and conflict safeguards pass; financial ledgers remain separate and concurrency-safe; sponsor funds are traceable; youth safeguards pass; audit is complete; regulated services use authorized partners and qualified legal review.

**Current status:** architecture direction approved 2026-11-30; original Credit A&R Bank source location is UNLOCATED / SOURCE RECOVERY REQUIRED; no verified Capital Bank, grant/loan/A&R funding, or Buy Credits payment lifecycle is present in the inspected Core/D1 baseline. See `CREDIT-AR-CAPITAL-AND-LOYALTY-EXECUTION-PACKET.md` for the full specification and P0–P7 delivery plan. No real bank, deposits, funding balances, lending, investment commitments or partner agreements are implied.
