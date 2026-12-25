# Portfolio Plan Crosswalk, Gap Analysis and Decision Register

**Parent:** #694  
**Companion:** PORTFOLIO-MASTER-PLAN-2026-11.md  
**Rule:** reconcile existing work; do not create competing authorities.

## 1. Existing plan crosswalk

| Domain | Existing authority / evidence | Current planning posture | Consolidation action |
|---|---|---|---|
| Enterprise execution / recovery | #612, #517, #480, #575, #625 | Multiple active master-level trackers | #612 remains execution work order; #517 control tower; #480 gap register. Link, do not clone checklists. |
| Core platform | #597–#601; PRs #594, #596 | Eight-wave plan; implementation and hosted CI unverified | Preserve Core V2 roadmap as platform delivery lane; validate overlap with current runtime before migration. |
| Portfolio registry / directory | PRs #511, #602, #638, #640; #585 | Several overlapping registries and directory proposals | One canonical registry schema and one accepted owner; classify 14-realm/20-entity/22-module inventories as different entity types, not competing counts. |
| Games World | #692 / PR #693; #651; #676 / #675 | Comprehensive spec; PR #693 is draft/unmerged | Retain Games World charter as domain authority; add game-by-game source and evidence inventory before implementation claims. |
| askLINGO | PRs #644/#645; #677; #657; #646/#647 | 24 architecture docs and 17 workstreams; facade remains disabled | Preserve v2 modules/tests; complete staging provider, policy, evaluation and security gates before enabling any facade. |
| Loyalty Lane Cycle | #604, #649, #690; PR #691; #546/#603 | Product and regional hub plans exist; provider access and live ops unverified | One Cycle product plan with regional subplans; distinguish hub targets from secured locations and simulation from machine control. |
| Loyalty Lane Apparel | #650 | Browse-only preview; Shopify API access reported unavailable | Keep Apparel storefront distinct from Cycle; complete supplier/SKU/stock/pricing and merchant integration readiness. |
| Kotton's Code | #652; #476; library plan | Studio and family preview exist; child-facing release not accepted | Maintain separate creator pipeline, IP canon, family experience and child privacy/safeguarding gates. |
| Media / creator | #677; PR #686; PR #572; Studio/EMS work | Creator/media integration proposals and partial prototypes | Separate creator tooling, content ownership, distribution and rights clearance; do not assume platform catalog rights. |
| Travel / campus / worldwide services | #638 and #677; LINGOworld registry | Domain concepts and architecture; provider/operating models not fully selected | Each service requires a product brief, operator, geography, provider contracts, service terms and legal/operational review. |
| Community / impact / donations | #677, #580, portfolio registry | Initiative and service proposals; legal/funding structures unresolved | Establish distinct nonprofit/for-profit/fiscal-sponsor and beneficiary records; no tax-deductible claims without verified status. |
| Studio / Enterprise Operations / EMS | #550–#552, #557, #562, #607/#608, #617 | Static/read-only prototypes and design artifacts; live integrations not connected | One control-plane experience: Main Hub, Resource Center, Release Center; 22 centers are responsibility taxonomy, not 22 separate applications. |
| Knowledge / intelligence | #566; PRs #562/#565; #569 | Architecture and isolated pilot; hosted execution and operational integration unverified | LKIS is knowledge service within shared platform; no second master control plane or duplicate registry. |
| Sovereign creation / IP ownership | #580; PR #569 | Charter proposed; operational status not proven | Integrate ownership, provenance, rights, consent and creator compensation into domain lifecycle. |
| Visual / UX | #680; PRs #640/#602/#548 | Portfolio restoration work open | One shared token/component system with product-specific brand expression; every control gets action/error/permission tests. |
| Infrastructure / security / SRE | #550, #575, #601, #507, #499, #470, #242 | Critical unresolved CI, identity, branch protection, route and operational gates | Keep production protected; perform read-only inventory, isolated fixes and independent verification in parallel. |
| Payments / commerce | #527, #457, #650, #690, #499 | Sandbox paths and merchant/provider gaps; live disabled | Separate customer checkout, digital entitlements, merchant settlement, gift-card stock, funded rewards and payroll. 
| Credit A&R Bank / Capital Intelligence | #694 / PR #695, D20 and approved 2026-11-30 architecture baseline | Existing 1–5 Gate is identified in the Credit A&R Bank app, but its source/project is unlocated; draft PR #698 adds a pure Loyalty Score/eligibility foundation; hosted CI is blocked, and current Core/D1 does not establish capital, grant, loan, A&R investment or Buy Credits lifecycle | Recover original app and preserve the 1–5 Gate; implement shared Loyalty, reputation, SAAAE and audit; keep grant, loan, A&R, internal allocation, virtual-credit and customer-payment ledgers separate; regulated activity requires authorized partners and counsel. |
| Legal / regulatory / rights | #677, #692, #580 and product-specific issues | Requirements cataloged; counsel/regulator/provider determinations outstanding | Create a jurisdiction/obligation matrix for each product before any regulated activity or public claims. |

## 2. Gap analysis

### Critical portfolio-level gaps
1. **Authority fragmentation:** multiple master plans and registries have overlapping names, entity counts and control-plane roles. Fix: one master registry; existing documents become domain plans or evidence sources.
2. **Source-to-runtime traceability:** repository, app, route, provider and deployed artifact mappings are incomplete or stale. Fix: source/runtime/provider ownership graph with exact IDs and freshness.
3. **Execution reliability:** Actions startup failures mean many CI workflows cannot produce hosted evidence. Fix: isolate GitHub-hosted runner recovery from product development; use deterministic local validation only as supplemental evidence.
4. **Identity and authorization:** identity provider/project mapping and cryptographic verifier remain unresolved in current issue records; client-side role claims are not authority. Fix: one identity contract and server-side SAAAE.
5. **Data architecture drift:** Firebase-primary, Supabase-primary and other database proposals coexist. Fix: explicit ADR; no parallel primary writes or migrations until approved.
6. **Control-plane overgrowth:** EMS, LECS, LKIS, Studio, Stack Engine, Control Tower and operations-center proposals risk duplicate registries and approval systems. Fix: one control-plane shell with bounded modules and shared records.
7. **Commercial readiness:** storefronts and reward experiences are ahead of supplier, merchant, inventory, tax, refund and fulfillment proof. Fix: catalog-only until merchant/stock/checkout paths are verified.
8. **Financial classification:** virtual coins, promotional credits, gift cards, merchant funds, payroll and potential gaming funds risk being conflated. Fix: separate ledgers, funding and reporting.
9. **Rights and safety:** music, books, images, likenesses, child content, games and public services need rights, consent, moderation and safety evidence.
10. **Platform claims:** iOS/Android/webOS/ThinQ and telecom/wearable compatibility must be demonstrated per surface; brand-wide claims are not acceptable.
11. **Operating capacity:** 22 centers and multiple divisions are proposed without verified named operators, staffing, SLAs or cost model. Fix: role-based ownership until actual assignments and funding exist.
12. **Measurement:** no single KPI dictionary across acquisition, activation, engagement, retention, revenue, service delivery and impact. Fix: define metrics and event contracts before dashboards.

### Proposed operating metrics
- Portfolio: % entities with canonical ID, owner role, source, current evidence and acceptance packet.
- Engineering: reproducible build rate, executed CI rate, escaped defects, rollback time, security finding age.
- Product: activation, first-value completion, weekly active users, retention, task success, crash-free sessions.
- Games: playable loop completion, session stability, verified score integrity, fairness and accessibility.
- Commerce: catalog completeness, inventory accuracy, checkout success, refund/dispute rate, fulfillment time and reconciliation variance.
- Loyalty Cycle: verified hub coverage, machine telemetry freshness, cycle completion accuracy, funded reward liability and merchant reconciliation.
- askLINGO: grounded answer rate, citation fidelity, refusal/safety quality, task success, latency and cost per successful task.
- Media/library: rights completeness, production cycle time, accessibility completion and distribution status.
- Operations: incident detection/response, restore test success, evidence freshness and support SLA attainment.
- Community/impact: eligible reach, service completion, consent quality, outcomes and funding accountability.

No numeric target is set until baseline data, cost and capacity are measured.

## 3. Architecture decision register

| ADR | Decision required | Recommended default | Evidence required before closure |
|---|---|---|---|
| ADR-001 | Canonical portfolio registry | One GitHub-owned schema and registry; directories and Studio views consume it | Compare PR #511, #585, #602, #638, #640; validate schema and consumers |
| ADR-002 | Master control-plane boundaries | One EMS/Enterprise Operations shell; Main Hub, Resource Center, Release Center, LKIS and Studio as bounded modules | Map #550–#552, #566, #580, #607, #617; eliminate duplicate records and write paths |
| ADR-003 | Primary data/identity platform | **ACCEPTED 2026-12-06:** Firebase Authentication is the sole identity provider; Supabase PostgreSQL is the primary application database for new/migrated data; no dual-primary writes | Verify Firebase staging project/config; restore Supabase DB inspection access; inspect schema/migrations/RLS/backups; validate Firebase JWT integration; test RLS and tenant isolation; approve migration/rollback before production |
| ADR-004 | Public website vs app runtime | Cloudflare remains intended product runtime/edge; marketing builder can be separate only if domain, content and handoff are proven | Reconcile Core README B12 proposal with Cloudflare-first architecture and actual site inventory |
| ADR-005 | Source repository topology | Core main is portfolio source of truth; Web and Enterprise remain bounded repos with explicit ownership and sync contracts | Inventory actual paths, deployment workflows, duplicated files and release coupling |
| ADR-006 | Payment provider | Keep live payments disabled; use provider-neutral adapter and sandbox-only implementation | Merchant identity, account capabilities, supported use, fees, webhook, refunds, tax, ledger and counsel |
| ADR-007 | Commerce catalog authority | One product/SKU source per merchant with mirrored read models | Shopify access recovery, SKU/variant/stock ownership, price and fulfillment proof |
| ADR-008 | LINGO ID identity authority | One canonical token/claims/session contract; providers are adapters, not competing identities | Issuer, audience, key rotation, revocation, MFA, recovery, data ownership and migration |
| ADR-009 | AI provider/model routing | Provider-neutral adapters, per-task evaluations and data/cost controls | Model tests, terms, retention, data residency, safety, availability and budget |
| ADR-010 | Gift-card and rewards sourcing | Inventory-backed reward catalog; no self-owned consumer card assumed as business stock | Supplier agreement, region, denomination, code security, funding, inventory reconciliation and support |
| ADR-011 | AppDeploy / deployment tools | No new AppDeploy production dependence; GitHub + Cloudflare path preferred | Existing account limits, export completeness, source reproducibility and approved replacement path |
| ADR-012 | Platform support | Per-title/per-service certification matrix; no blanket LG ThinQ or TV compatibility claim | SDK/device access, input/remote behavior, store requirements, privacy and test evidence |
| ADR-013 | Digital asset/IP provenance | Central rights/provenance metadata linked to each asset and published product | Ownership/assignment/license, releases, territory, term, derivative rights and takedown process |
| ADR-014 | Nonprofit/community structure | Separate entities/program accounting or qualified fiscal sponsor as counsel advises | Entity status, solicitation registration, tax treatment, governance, restricted-fund accounting |
| ADR-015 | Wagering boundary | Keep virtual demo entertainment separate; future real-money gaming is a new licensed program | Jurisdiction, operator/platform licenses, regulator approval, certified game/RNG, geolocation, KYC/AML, responsible gaming, processor and audit 
| ADR-016 | Credit A&R product classification and ledger boundary | Treat Credit A&R Bank as a capital-intelligence/creator-authorization portal; separate grants, loans, A&R investment, internal allocations, virtual credits and customer money; use licensed partners for regulated activity | Recover original app/source; verify provider capabilities and funding records; counsel review for banking, lending, securities, stored value, payments, tax and consumer disclosures; test ledger reconciliation and SAAAE controls |

Decision closure requires decision owner role, options evaluated, evidence, consequences, affected products, migration/rollback, review date and approval record. Recommendations are not decisions until accepted.

## 4. Duplicate and conflict handling rules

- Same concept with different names: record alias; do not delete historical names until references and routes are mapped.
- Same registry in multiple branches: choose one canonical schema; convert others to generated/read-only views after consumer migration.
- Multiple control-plane proposals: compose bounded modules; do not run multiple competing approval ledgers.
- Multiple backend proposals: no dual-primary writes.
- Existing unique product assets: preserve and link; no regeneration or overwrite without provenance review.
- Stale PRs: classify keep, stack, rebase, supersede or close only after inspecting unique commits and changed files.
- Conflicting status reports: prefer newest directly observed provider evidence, record source and timestamp, and keep UNKNOWN where inaccessible.

## 5. Minimum domain acceptance packet

Every domain plan must contain product brief/users/value/non-goals; canonical ID/name/brand/IP owner; source/routes/APIs/data/runtime; features/journeys/accessibility; security/privacy/content/age classification; provider/vendor contracts/funding/pricing/cost; legal/rights/regulatory/geographic obligations; operations/staffing/support/moderation/incident runbooks; prioritized backlog/dependencies/risks/assumptions; test matrix/evidence/acceptance authority/rollback.

## 6. Review disposition

This crosswalk is a planning synthesis from the open issue/PR inventory inspected for #694. It does not certify that every branch or external account was exhaustively enumerated. The next inventory pass must inspect changed files and exact branch heads for every linked open PR before merge, closure, retirement or migration decisions.
