# THE LINGO LEGACY — Integrated Portfolio Master Plan

**Baseline:** 2026-11-29/30, America/New_York  
**Parent program:** #694  
**Execution authority:** #612 / #517  
**Architecture program:** #597  
**Recovery and acceptance register:** #480  
**Portfolio promise:** One Legacy. Many Worlds.  
**Release posture:** PROTECTED HOLD; fail-closed.

## 1. Executive mandate

This document integrates the portfolio's business, product, platform, creative, operational, commercial and release plans into one governed program. It is a portfolio coordination plan, not a declaration that every product is built, funded, legally cleared, certified or live.

The program has four outcomes:
1. One coherent portfolio: every division and product has a canonical identity, accountable owner role, source of truth, product brief, lifecycle state, dependencies and measurable definition of done.
2. One reusable enterprise foundation: identity, authorization, registry, API contracts, data governance, ledger boundaries, design system, observability, operations and release evidence are shared where appropriate—not reimplemented independently by every product.
3. Independent product delivery: every world can be developed, tested, operated and rolled back as a bounded product; a shared service outage must not silently corrupt or disable unrelated standalone experiences.
4. Evidence-led release: no status advances from concept to accepted/released without source, execution evidence, verification, acceptance and separately authorized promotion.

Controlling rule: **Launch what is safe. Complete what is unfinished. Improve what is touched. Protect what already works.**

## 2. Authority and document precedence

The following existing work remains authoritative within its domain. This plan reconciles and routes work; it does not erase or silently supersede detailed plans.

| Authority | Scope |
|---|---|
| #612 | Master execution work order, preservation, CI recovery and evidence sequence |
| #517 | Enterprise completion control tower and release-gate index |
| #480 | Consolidated ecosystem recovery and per-product gap register |
| #597–#601 | LINGO Core V2 architecture, platform waves, control plane, migration, SRE and launch readiness |
| #677 | Enterprise modernization directive: askLINGO, LINGOworld, discoverability and digital rights |
| #680 | Portfolio-wide visual, interaction and experience restoration |
| #694 | Portfolio-wide plan consolidation and cross-domain acceptance |
| #692 / PR #693 | Games World and game/store/rewards/promotions specification |
| #550–#552, #566–#569, #580, #607 | EMS, operations, knowledge/intelligence, sovereign creation and operating centers |
| #644–#645 | askLINGO v2.0 architecture and 17 parallel workstreams |
| #649–#650, #604, #690 | Loyalty Lane Cycle and Apparel product plans |
| #651–#652 | That's My Lingo and Kotton's Code product acceptance plans |
| #638, #640, #602 | Portfolio registry, Destiny Engine, directory and Studio/portfolio taxonomy proposals |

If two documents conflict, do not choose based on recency or file name alone. Record the conflict in the decision register, identify affected products and consumers, preserve both implementations until impact is understood, then approve one canonical direction through review.

## 3. Portfolio structure and product boundaries

### 3.1 Parent and shared governance
- THE LINGO LEGACY / LINGO: parent portfolio, flagship identity and enterprise governance.
- LINGOlegacy_MASTER: canonical governance, legal/brand/creative/product/engineering/operations/release/archive authority.
- LINGO Studio / Enterprise Operations: creation, asset management, project control, approvals, evidence, publishing and lifecycle operations. Studio is not a second source of truth.

### 3.2 Product divisions
1. **LINGOlane:** Loyalty Lane Apparel, Designs & Promotions, Loyalty Lane Cycle / laundry hubs and member services.
2. **LINGOslots:** That's My Lingo, Spades Is My Lingo, UhNo Lingo University / U-No naming reconciliation, Lingo Eruptions / Lingo Lions identity reconciliation, Cashman Lingo Mania.
3. **LINGOarcade:** Tricia's Escape, Doughboy's Oasis, Crazy Weasols, Silly in Philly, Jersey Shore: The Undead and any confirmed additional arcade titles.
4. **LINGOlibrary:** Kotton's Code as its own IP/world plus The Block I Grew Up On, Say It Again, Dice Shift Hotel, Legacy Legends and approved publishing/catalog products.
5. **LINGOmedia:** Rise of Zavione and approved music, video, creator and distribution properties; LINGOvox / Sonic Boom naming and scope must be reconciled against current askLINGO and media work.
6. **LINGOworld:** askLINGO/LINGOai, LINGOboom, LINGOtravel, LINGOcampus, LINGOsupport, LINGOwifi, LINGOvoice, LINGOshield, LINGOlounge, LINGOdonations and approved worldwide service domains.
7. **Community and impact:** LegacyXclub, LINGO Impact, Bridged Gap and community programs, each with distinct nonprofit/for-profit, funding and service boundaries.
8. **Identity and commerce foundations:** LINGO ID, Universal Legacy Wallet / Lingo Coins, commerce, gift cards and merchant integrations. These are shared platform capabilities, not independent public products unless explicitly registered as such.
9. **Credit A&R Bank / Capital Intelligence:** preserve the existing creator-authorization and capital-intelligence app as a distinct governed domain. It is a portal/product concept, not a claim of bank charter, deposit-taking authority or lending/securities licenses. See D20 and the dedicated execution packet.
10. **Additional concepts:** TRDÉ (working name; trademark, app-store, domain and legal clearance pending), OASIS: Crews & Legacies, Multiplayer Rap Arena, Auto Racing Universe and other proposals. Keep in a concept register until ownership, scope and distinctness are confirmed.

### 3.3 Canonical status vocabulary
Use only: CONCEPT, DISCOVERY, SPECIFIED, PROTOTYPE, IMPLEMENTING, USABLE ALPHA, BETA, RELEASE CANDIDATE, ACCEPTED, RELEASED, BLOCKED, RETIRED. A status must be timestamped, source-linked and freshness-aware. UNKNOWN is valid. A static preview, documentation PR, deployment label or successful build alone is not ACCEPTED or RELEASED.

## 4. Shared enterprise architecture

### 4.1 Control and source layers
- **GitHub:** canonical source for code, schemas, policies, registry, tests, evidence manifests and release records.
- **Cloudflare:** intended primary edge/runtime and delivery layer, preserving existing live resources until individually verified and approved.
- **Web clients:** existing Next.js/React/TypeScript/OpenNext surfaces; maintain separate product route ownership and reproducible build boundaries.
- **Mobile:** Flutter/iOS/Android work is a distinct build and distribution lane; preserve Android minSdk 21 unless a reviewed compatibility decision changes it.
- **LG webOS:** title-by-title feasibility and device QA; do not claim universal compatibility or ThinQ support without platform-specific proof.
- **Identity:** LINGO ID is the intended portfolio identity contract; identity provider and project mapping must be resolved before operational claims.
- **Authorization:** SAAAE: server-side default deny, verified identity, RBAC + ABAC, scoped approval records, immutable/tamper-evident audit and revocation.
- **Knowledge:** LKIS is the governed knowledge and retrieval capability; it must preserve provenance, classification, freshness and citations.
- **Operations:** EMS / Enterprise Operations Center provides Main Hub, Resource Center and Release Center capabilities as source-backed, read-only first.
- **Data:** product-owned data boundaries, versioned schemas, explicit retention, backups and tested restore. Do not introduce a second primary database without an accepted architecture decision.
- **Events:** versioned event envelopes, idempotency, retries, dead-letter handling, replay controls and correlation IDs.
- **Observability:** structured redacted logs, metrics, traces, synthetic probes, incident alerts and deployment provenance.
- **AI/provider layer:** provider-neutral server-side adapters, explicit model/cost/data controls, evaluation, refusal boundaries and user consent; no browser secrets.

### 4.2 Architecture principles
- Modular bounded contexts; no monolithic runtime coupling all worlds.
- API-first, schema-versioned, contract-tested interfaces.
- Least privilege and default deny; public routes are explicit exceptions.
- Fail closed for identity, payments, rewards, admin and privileged operations.
- Keep virtual/demo balances, promotional benefits, gift-card inventory, customer funds, merchant settlement, payroll and any future regulated gaming funds in separate ledgers and legal/accounting classifications.
- Keep source-to-runtime provenance: source commit → executed workflow → artifact digest → staged deployment → probes → acceptance → authorization.
- Preserve backward compatibility; migrations require rehearsal, reconciliation, backup and rollback proof.
- Offline/degraded modes must be explicit; never silently invent success or balances.

## 5. Division master-plan requirements

Every division must complete the same planning packet: purpose/users/value; canonical names and IP ownership; journeys/features/non-goals; architecture/repositories/routes/APIs/data/integrations; security/privacy/accessibility/age classification; legal/rights/regulatory analysis; operating model/support/moderation/recovery; commercial model/pricing/cost/funding; roadmap/dependencies/risks; tests/evidence/rollback/release authority.

### 5.1 LINGO flagship, identity and wallet
Deliver the portfolio landing experience, LINGO ID account lifecycle, profile/preferences/consent, secure recovery, account linking, session management and privacy controls. Wallet interfaces must show clearly separated ledgers and transaction types. No client-side balance writes. No real-value balance or payment claims until provider, ledger, accounting, legal and operational acceptance.

### 5.2 askLINGO / LINGOai
Preserve existing assets and disabled production facade. Complete the v2 foundation and its 17 workstreams as independent modules behind exact-scope policy. Required domains: conversation/modes, model/provider adapters, multimodal input/output, agent registry, tool capability registry, memory/knowledge, retrieval/citations, evaluation, safety, identity/authorization, cost controls, telemetry, admin, accessibility, client integrations and operations. Existing PR #644/#645 provide the current v2 planning baseline; local tests recorded there are not hosted CI or production acceptance. Provider calls, agent execution and privileged tools remain disabled until real staging credentials, policy adapters, evaluations and security acceptance exist.

### 5.3 LINGOworld services
Treat each service as a bounded product with its own customer, operator, service catalog, geography, terms, support and data classification. LINGOtravel needs itinerary/search/booking provider decisions and clear agency/reseller boundaries. LINGOcampus needs curriculum, enrollment, learner protection and credential truth. LINGOsupport needs case intake, routing, SLA and privacy. LINGOvoice, LINGOwifi, LINGOphone and wearables require telecom/device/OEM feasibility, carrier/provider agreements, privacy and support. LINGOshield needs a defined threat model and responsible disclosure. LINGOboom and LINGOlounge need content/community moderation and creator rights. LINGOdonations and impact work require charitable status, fiscal sponsor or other lawful structure before donation/tax-deductibility claims. Workforce, HR/payroll, housing/hospitality, roads, lighting, water and wastewater are future service domains requiring qualified operators, public procurement/utility rules, safety and jurisdiction-specific approvals—not assumed live services.

### 5.4 LINGOslots and LINGOarcade
Use the separate Games World charter and per-title acceptance. Every game must have a standalone loop, its own save namespace, deterministic testable rules, rights-cleared assets, accessible controls, performance budget, server-authoritative competitive results and rollback. That's My Lingo stays virtual-credit demo only; preserve 5×3 and the approved Option 2 wagerUnits total stake split equally across 20 paylines using integer/fixed-point arithmetic. Card games require deck/rules/AI/multiplayer integrity. No wagering, paid spins, deposits, cash-out or prize redemption in the baseline.

### 5.5 LINGOlibrary and Kotton's Code
Separate publishing IP from the reading/catalog platform and from the creator pipeline. Each book/series requires canon, manuscript/editing, illustration and asset rights, metadata, accessibility, formats, distribution rights, pricing and production/fulfillment decisions. Kotton's Code needs separate studio and family-facing experiences, guardian controls, child privacy, age-appropriate moderation, consent, data minimization, deletion/export and independent child-safety review before public child accounts or child-facing release.

### 5.6 LINGOlane
- **Apparel:** standalone brand storefront, approved SKU/variants, supplier/stock/pricing provenance, product rights, shipping/tax/returns, order support and secure merchant checkout. Existing Shopify API access is reported unavailable; keep catalog and checkout claims limited to verified capabilities.
- **Loyalty Lane Cycle:** laundromat discovery, member identity, partner/operator onboarding, hub registry, machine/provider adapters, cycle tracking, service requests, funded rewards and Beacon dispatch. Philadelphia and Cumberland County, NJ are separate regional plans. Cumberland target is nine hubs (three each in Vineland, Millville and Bridgeton); these are targets, not secured sites. 24/7 access requires verified operating hours and written operator agreements or owned/leased locations.
- Virtual machine simulation does not control physical machines. Reuse existing machine/readers/cards only with operator authorization and provider integration. No assumed access to CCI LaundryCard/FasCard APIs.
- Keep promotional coins, funded laundry credits, payment/settlement funds and payroll wages separate. No live card loading or issuance absent issuer, sponsor-bank, program, contract and compliance approval.

### 5.7 LINGOmedia and Studio
Separate creator tooling from published media and distribution rights. Complete asset intake, provenance, consent, releases, rights windows, metadata, editing, approvals, accessibility captions/transcripts, moderation, export, publishing and takedown. Music integrations (including SoundCloud) require supported APIs, user authorization, rights and platform terms. Do not claim catalog or distribution rights from a technical integration.

### 5.8 Community, education, impact and services
Every program needs a defined operator, beneficiaries, eligibility, geography, funding, safeguarding, consent, complaint process, outcome measurement and legal structure. Nonprofit status, donation deductibility, employment, payroll, housing, education credentials, health/safety or public utility authority must never be implied by brand language alone.

### 5.9 CREDIT A&R Bank and Capital Intelligence
Preserve the existing Credit A&R Bank interactive app and its “1–5 Gate (Duolingo)” / Creation Authorization workflow. Required creative files must be uploaded and marked heard using server-verifiable listening evidence; the member submits a 1–5 score; creation unlocks at 4/5 or higher. This gate is distinct from the portfolio Loyalty Score. Recover the original app source before replacing or recreating any feature.

Connect the portal to the shared Loyalty Score, non-transferable reputation credentials, central SAAAE authorization, three-chamber governance, audit and sponsor/impact reporting. Use the 180-day rolling score model and proposed privilege thresholds in D20, subject to pilot validation and versioned policy approval. Loyalty is based on verified contribution, not payment or popularity.

Keep Grant Capital, Loan Capital, A&R Legacy investment, internal capital allocations, virtual credits, customer payments/settlement, gift-card benefits and payroll separate. Loyalty can govern consideration in discretionary programs but cannot replace grant criteria, underwriting, affordability, securities eligibility or contractual terms. Actual deposit-taking, lending, securities/investment activity, stored value or money movement requires appropriately authorized partners and qualified legal/compliance review. The current app source is unlocated and no actual bank, deposits or funded balance is established by this plan. See D20 and `CREDIT-AR-CAPITAL-AND-LOYALTY-EXECUTION-PACKET.md`.

## 6. Commercial and financial architecture

Use a common commerce framework but separate regulated/accounting domains: product catalog and digital entitlements; physical merchandise orders, tax, shipping, returns and fulfillment; third-party gift-card inventory and code delivery; funded promotional rewards and merchant credits; customer payments and refunds; merchant settlement and reconciliation; payroll and contractor compensation; any future regulated gaming funds in a separate licensed program.

Every value-bearing operation requires server-side authorization, idempotency, ledger posting, reconciliation, audit, fraud/abuse controls, clear customer terms and support escalation. The master plan assumes $0 incremental spend until a scoped budget is approved. Do not promise rewards until funding and inventory are reserved. The user's Razer gift card is not assumed to be business-owned inventory or an approved reward pool.

## 7. Legal, rights, safety and compliance work

Maintain a jurisdiction and obligation register for corporate/entity, trademark/domain/app-store clearance; privacy/consumer protection/marketing consent; payments/stored value/card issuing/tax/refunds; sweepstakes/contests/tournaments; gambling/wagering licensing/geolocation/KYC/AML/responsible gaming; child/family privacy; employment/payroll; nonprofit/charitable solicitation; telecom/wireless/device/OEM; physical laundry facilities/utilities/construction/electrical/mechanical work/accessibility/fire/occupancy; content/music/book/video rights and likeness releases.

Legal research and draft policies can be prepared, but legal determinations, filings, licenses, certifications and provider contracts require qualified counsel, the relevant regulator/provider and authorized human sign-off.

## 8. Shared quality and acceptance standard

No product is accepted without canonical product ID and scope; reproducible build from exact commit; executed tests with actual logs/artifacts/checksums; functional journey and negative/error coverage; server-side authorization and data isolation; privacy/accessibility/content/rights/security review; performance/reliability/offline and backup/restore evidence as applicable; monitoring/support/incident/rollback runbooks; independent reviewer and acceptance record; explicit release authority for the exact product, environment, commit, artifact and rollout.

## 9. Portfolio delivery waves

- **Wave 0 — Truth and preservation:** inventory repos, branches, PRs, apps, assets, routes, providers, legal/rights records, funding and evidence. Classify retain, repair, consolidate, migrate, replace, retire or investigate. No deletion.
- **Wave 1 — Governance and unblockers:** resolve ownership and canonical registry; restore reproducible non-production execution; protect branches and secrets; reconcile platform decisions; establish SAAAE and evidence contracts.
- **Wave 2 — Shared platform spine:** LINGO ID contract, policy/approval/audit, API/event standards, product registry, design system, observability, feature flags and operations control plane. Keep read-only first.
- **Wave 3 — Product vertical slices:** complete one independently usable, testable core journey per priority product: flagship/identity, askLINGO staging, That's My Lingo virtual demo, Spades, Loyalty Lane Cycle demo/member journey, Apparel browse/catalog, Kotton's Code creator/family preview, LINGO library/media.
- **Wave 4 — Shared capabilities:** progression, funded rewards, referrals, notifications, commerce adapters, support, analytics, creator workflows and regional operations—only where product scope justifies them.
- **Wave 5 — Cross-portfolio integration:** link accepted products through opt-in identity, shared catalog, consistent design, deep links and cross-product progression without coupling standalone operation.
- **Wave 6 — Certification and controlled release:** device/browser QA, independent security/privacy/legal review, operational drills, platform certification, staged release candidate and explicit promotion decision.
- **Wave 7 — Expansion:** additional worlds, physical hubs, telecom/wearables, public infrastructure and regulated services only after product-market evidence, funding, contracts, permits and qualified operators.

## 10. Portfolio operating cadence and control

Maintain one portfolio registry and one dependency graph; division documents remain linked domain plans. Review P0/P1 blockers daily during active recovery, product acceptance weekly, portfolio investment and risk monthly. Every workstream reports owner role, objective, source/branch/PR, current state, next deliverable, dependency, risk, evidence, acceptance and rollback. Role placeholders are not named employees. Use change requests for architecture, scope, budget, data, provider or release changes. Escalate contradictions to the decision register; do not silently fork a master plan.

## 11. Current global disposition

- Portfolio master plan: DRAFTED FOR REVIEW on isolated documentation branch.
- Existing detailed plans: RECONCILIATION REQUIRED; do not treat open draft PRs as merged authority.
- Production: PROTECTED HOLD.
- G02/hosted CI: FAIL / UNVERIFIED until actual job execution, logs and artifact provenance are independently evidenced.
- Payments, gift-card issuance, redeemable rewards, wagering, cash-out, public child accounts and production provider integrations: NOT AUTHORIZED / NOT ACCEPTED.
- AppDeploy: do not use as a new deployment path; account exhaustion and architecture retirement notes remain relevant.
- B12, Firebase/Supabase and other competing target proposals: architecture decisions remain open until resolved in the decision register.
- No production systems, data, secrets, DNS, routes, billing or provider configuration changed by this document.

## 12. Final completion test

The portfolio plan is ready for owner review when every division has a completed planning packet, canonical source, accountable owner role, product lifecycle, prioritized backlog, dependencies, risk/compliance register and acceptance criteria; all architecture conflicts have a decision owner and due condition; and no duplicate authority remains. Product completion and release require their own evidence and approval.
