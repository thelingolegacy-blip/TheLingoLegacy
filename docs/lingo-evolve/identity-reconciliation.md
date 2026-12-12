# LINGO EVOLVE — Portfolio Identity Reconciliation

**Status:** OPEN / READ-ONLY RECONCILIATION  
**Purpose:** Prevent the 44 initiative entries from creating duplicate products, superseded names, competing registries or accidental route/runtime changes.

## Governing rule

The 44 entries supplied for LINGO EVOLVE are preserved as requested initiative records. They are not automatically 44 independent public products. The existing Core README and portfolio crosswalk distinguish realms, products, services, shared platform capabilities, creative IP and operating programs. The canonical registry must classify each entry and link it to its existing authority before any rename, merge, split, new repository, public route or product-count claim.

The initial DNA registry therefore uses `UNCLASSIFIED_PENDING_RECONCILIATION` for entity type and `PENDING_CANONICAL_RECONCILIATION` for identity. This is intentional, not a missing implementation.

## Confirmed source-level conflicts and mappings to resolve

| LINGO EVOLVE initiative entry | Existing portfolio authority / observed conflict | Required disposition |
|---|---|---|
| LINGOarena | Core README explicitly identifies LINGOarena as a superseded historical label, not an active product name. | Preserve as a historical reference only unless the owner explicitly reopens the name through a portfolio decision. |
| Uhno Lingo U-No | Core README uses Uhno Lingo U-No; game charter uses UhNo Lingo University / U-No. | Resolve canonical title, short name and product-vs-mode scope. |
| Lingo Lions Eruptions | Game charter lists Lingo Eruptions and separately flags Lingo Lions as potentially a distinct title, character/world or naming variant. | Keep identity unresolved; do not merge or split without creator decision and source inventory. |
| Tricia's Escape | Core README and game charter use Tricias Escape; supplied initiative uses Tricia's Escape. | Reconcile punctuation/display name and preserve title canon. |
| Doughboys Oasis | Core README/game charter use Doughboys Oasis / Doughboy's Oasis variants. | Confirm exact canonical spelling and product identity. |
| KottonsCode | Core README uses KottonsCode; master plans also refer to Kotton's Code as its own IP/world, with separate publishing catalog and family experience. | Distinguish brand/IP, book/audio catalog, studio pipeline and family-facing experience. |
| KottonsCode Children's Book & Audio | Overlaps the KottonsCode publishing/catalog and family-experience work, but may be a distinct content line. | Classify as creative IP, catalog, product experience or subproduct; link to #652 and library plans. |
| SonicLINGOboom | Existing portfolio work references LINGOvox / Sonic Boom naming and scope reconciliation with askLINGO and media work. | Resolve canonical name, rights, media ownership and relationship to LINGOmedia before route or asset work. |
| Lingo City / Legacy Legends | Legacy Legends is listed under LINGOlibrary; Lingo City is not in the canonical Core README product map. | Separate the city/world concept from the Legacy Legends publishing/game property; do not combine automatically. |
| Lingo Coins / Universal Legacy Wallet | Portfolio master plan classifies Universal Legacy Wallet / Lingo Coins as shared identity/commerce foundation capabilities, not independent public products unless registered as such. | Treat as a platform capability and keep all ledger classes separate. |
| LINGO ID | Core README and domain plans treat LINGO ID as shared portfolio identity. | Classify as platform capability; do not create a duplicate account product or identity authority. |
| LINGO Nexus | Existing plans describe Nexus as shared integration/API/event infrastructure. | Classify as platform capability and reconcile with existing registry/control-plane work. |
| LINGO Studios | Existing plans distinguish Studio/Enterprise Operations and creator production modules from the product directory. | Classify the specific scope as operating program, platform capability or product after crosswalk. |
| LINGO LIQUIDATORS | Existing governance describes bounded agent/workforce roles and separate financial-liquidation restrictions. | Classify as an operating program/agent workforce; no financial liquidation, trading or payout authority is implied. |
| LINGO Enterprise | Existing Enterprise Operations/control-plane plans overlap this label. | Reconcile whether it is the enterprise product surface, control-plane module or operating program; avoid a second control plane. |
| LINGOworld | Canonical Core README lists LINGOworld as a service realm containing multiple bounded services. | Keep realm distinct from individual service entries such as LINGOtravel, LINGOsupport and LINGOvoice. |
| LINGOtravel | Canonical Core README lists LINGOtravel under LINGOworld. | Classify as a bounded service/product within the realm; provider, agency/reseller and booking boundaries remain required. |
| LINGOvoice | Canonical Core README lists LINGOvoice under LINGOworld. | Classify as a bounded service; telecom/provider and accessibility requirements remain separate. |
| LINGObooking | Not listed in the current Core README canonical product map. | Treat as a proposed service/product; reconcile overlap with LINGOtravel booking workflows before creating a second booking engine. |
| LINGOfi | Not listed in the current Core README canonical product map. | Preserve as a proposed connectivity initiative; reconcile against LINGOwifi and existing connectivity work without assuming equivalence. |
| LINGOproJtec | Not listed in the current Core README canonical product map; wearable work has separate hardware/OEM feasibility constraints. | Classify as an R&D program/product only after mapping existing wearable specs and prototypes. |
| LINGOacademy | Not listed in the current Core README canonical product map. | Classify as a proposed learning service or platform capability and reconcile existing curriculum/education work. |
| LINGOzap | Not listed in the current Core README canonical product map; separate LINGOzap engineering work order exists. | Link to its dedicated engineering authority and retain its Lightning-first financial and custody boundaries. |
| AZORA | Separate creative-series canon exists and must remain its own IP/series. | Classify as creative IP and companion experience; preserve age 8–12/co-viewing requirements. |

## Additional portfolio-level reconciliation

1. **Entity count:** do not describe 44 entries as 44 separately deployed products until entity types and boundaries are approved. The portfolio has prior 14-realm, 20-entity and 22-module inventories; the existing crosswalk says these are different entity types, not competing counts.
2. **Games catalog:** the Games World authority defines a canonical 13-title catalog plus additional tracked projects. LINGO EVOLVE feature identities must attach to those game records rather than silently creating new game IDs.
3. **Name and canon:** spelling, apostrophes, capitalization, subtitle and brand identity are creator/portfolio decisions. Preserve supplied wording as a display alias pending explicit resolution.
4. **Repository ownership:** do not create a repository per initiative entry. Map to existing canonical Core, Web, Enterprise and dedicated product repositories only after inspecting ownership and source state.
5. **Shared capabilities:** LINGO ID, wallet/coins, Nexus, AI and Enterprise Operations must not become competing sources of truth or duplicate control planes.
6. **Feature ownership:** a feature can be delivered by a shared service while remaining product-specific in UX and acceptance criteria.
7. **No automatic route or product launch:** registry inclusion does not authorize public navigation, domain, DNS, route, provider, billing or release changes.

## Required reconciliation fields

For each entry, record:
- canonical portfolio ID and canonical display name;
- supplied alias(es) and history;
- entity type: PRODUCT, SERVICE, PLATFORM_CAPABILITY, CREATIVE_IP, OPERATING_PROGRAM or SUBPRODUCT;
- parent realm/division and owning master plan/issue;
- dedicated source repository/path and current branch/ref;
- runtime, route and provider only when verified;
- accountable owner role and reviewer;
- data classification, audience/age, rights and regulatory boundaries;
- dependencies, product-specific KPIs and acceptance tests;
- lifecycle state and evidence references.

## Exit criteria

Identity reconciliation is complete only when every entry has an approved canonical ID, entity type, parent/division, authoritative source and accountable owner role, with conflicts resolved or explicitly retained as blocked decisions. No rename, merge, split, public route or release follows from this document alone.


## 44-entry source-alignment pass — 2026-12-12

**Method:** Read-only comparison against Core `README.md`, `docs/master-program/PORTFOLIO-PLAN-CROSSWALK-AND-DECISION-REGISTER.md` and `docs/master-program/PORTFOLIO-DOMAIN-MASTER-PLAN-PACKETS.md` on the PR's `main` base snapshot (`cf49678572ddcf69d50608926119e9b2212dac62`). This is a source-alignment inventory, not a creator-approved rename, entity classification, ownership assignment or route authorization.

| # | Preserved LINGO EVOLVE initiative identity | Existing source alignment | Reconciliation disposition |
|---:|---|---|---|
| 1 | Dice Shift Hotel | Listed in LINGOlibrary in the supplied portfolio map and publishing domain D08. | Attach the feature concept to the existing title record; preserve publishing/game scope distinction. |
| 2 | Lingo Lions Eruptions | Games domain D05 identifies “Lingo Eruptions / Lingo Lions” as unresolved title identity. | BLOCKED pending creator decision; do not merge, split or rename. |
| 3 | Crazy Weasols | Listed under LINGOarcade; D07 covers the arcade title family. | Attach to existing game title inventory and game bible. |
| 4 | Cashman Lingo Mania | Listed under LINGOslots; D05 defines virtual-credit slot entertainment boundaries. | Attach to existing title; virtual-only, no wagering, cashout or prize redemption. |
| 5 | Rise of Zavione | Listed under LINGOmedia in Core README. | Attach to existing media/IP record; rights, canon and publication status remain separately evidenced. |
| 6 | Tricia's Escape | Listed as “Tricias Escape” in Core README; D07 uses “Tricia's Escape”. | Preserve supplied display alias; reconcile punctuation against title canon without creating a second game. |
| 7 | LINGOarena | Core README explicitly marks this as a superseded historical label. | HISTORICAL / NOT ACTIVE PRODUCT; retain only as a legacy alias unless formally reopened. |
| 8 | Obsidian Closet & Design | No matching canonical product entry found in the reviewed Core README or domain packets. | UNMAPPED; preserve concept and feature identity; require portfolio decision before assigning a product ID or route. |
| 9 | Say It Again | Listed under LINGOlibrary; D08 covers publishing/catalog responsibilities. | Attach to existing library title record; distinguish title/IP from reader/catalog features. |
| 10 | SonicLINGOboom | D12 requires reconciliation of LINGOvox / SOUNDLAUNCH-NEXUSSONICBOOM naming, askLINGO overlap and media ownership. | BLOCKED pending canonical name, scope, rights and owner decision. |
| 11 | LINGOfi | Not listed in Core README; connectivity/infrastructure work is within D04/D18 boundaries. | UNMAPPED PROPOSAL; compare against LINGOwifi and existing connectivity work; do not assume equivalence or authorize network operations. |
| 12 | Silly in Philly | Listed under LINGOarcade; D07 names “Silly in Philly: The Streets Run on Loyalty”. | Attach to existing game title; preserve supplied short name as alias pending canon confirmation. |
| 13 | The Block I Grew Up On | Listed under LINGOlibrary; D08 covers publishing. | Attach to existing title/IP and publishing record; community-memory features need separate consent/provenance controls. |
| 14 | LINGOproJtec | Not in the Core README product map; D18 covers wearables/device feasibility and physical infrastructure boundaries. | Preserve as R&D/product concept; map to existing wearable specs before implementation. Holographic projection remains feasibility research. |
| 15 | LINGOarcade | Portfolio architecture uses LINGOarcade as a game realm/division; D07 is its domain plan. | Treat as a parent realm/domain, not a duplicate individual game. Child titles retain their own identities. |
| 16 | Uhno Lingo U-No | Core README uses “Uhno Lingo U-No”; D05 uses “UhNo Lingo University / U-No”. | BLOCKED pending canonical title, short name and product-vs-mode decision. |
| 17 | LegacyXclub | Listed as an additional portfolio concept; D15 covers community/LegacyXclub/impact boundaries. | Preserve as a distinct community/club concept; legal structure, eligibility and operating model remain unverified. |
| 18 | LINGOslots | Core README places individual slot titles under LINGOslots; D05 is the domain authority. | Treat as a game realm/domain, not a duplicate slot title. |
| 19 | LINGOvoice | Listed under LINGOworld; D04 includes LINGOvoice / LINGOphone telecom boundaries. | Classify as a bounded service candidate within LINGOworld; provider, telecom and emergency-calling obligations remain open. |
| 20 | LINGOlibrary | Core README identifies LINGOlibrary as a portfolio realm; D08 governs catalog/publishing. | Treat as a parent realm/domain, not a duplicate book or reader product. |
| 21 | Jersey Shore: The Undead | Listed under LINGOarcade; D07 includes this title family. | Attach to existing game title and canon inventory. |
| 22 | KottonsCode Children's Book & Audio | D08 covers Kotton's Code publishing catalog; D09 separately governs Kotton's Code IP, Studio and family experience; crosswalk #652 confirms separate responsibilities. | Preserve as a content-line initiative linked to KottonsCode; do not create a second IP or family app before catalog/experience ownership is resolved. |
| 23 | LINGOmedia | Core README lists LINGOmedia and Rise of Zavione; D12 governs media, LINGOvox and Creator Studio. | Treat as a media realm/domain with rights-aware creator/distribution modules; not a competing catalog or rights authority. |
| 24 | LINGOsupport | Listed under LINGOworld; D04 defines bounded support service functions. | Classify as a service candidate within LINGOworld; operator, SLA, case data and support process require verification. |
| 25 | LINGO Rise | No matching entry in the reviewed Core README or domain packets. | UNMAPPED; compare against existing email/DNS/campaign command-center work before assigning a product identity or creating a parallel operations console. |
| 26 | LINGO LIQUIDATORS | Existing governance describes bounded agent/workforce roles; portfolio crosswalk separates operating centers and financial controls. | Treat as an operating-program/agent-workforce candidate, not an independent financial-liquidation product. No trading, payout or liquidation authority. |
| 27 | Spades Is My Lingo | D06 is the Spades/card-games domain plan; the Core README places it under LINGOslots. | Attach to existing card-game title record; rules correctness and virtual-only boundaries apply. |
| 28 | AZORA | Separate AZORA creative-series canon exists; it is not a Core README portfolio realm entry. | Preserve as distinct creative IP and companion experience; maintain its own canon, audience and child-safety gates. |
| 29 | LINGO Studios | Listed as an additional portfolio concept; D13 consolidates Studio and Enterprise Operations into one governed operating interface. | Classify the specific feature scope as a bounded creator module or operating program; do not create a second control plane. |
| 30 | LINGOacademy | Not listed in the Core README product map; D16 governs campus/education. | UNMAPPED; reconcile against LINGOcampus and existing curriculum before creating a separate education service. |
| 31 | Doughboys Oasis | Listed under LINGOarcade; D07 uses “Doughboy's Oasis” while the Core README uses “Doughboys Oasis”. | Preserve alias; confirm apostrophe/title canon against existing game bible. |
| 32 | KottonsCode | Core README lists KottonsCode under LINGOlibrary; D08 and D09 explicitly separate publishing from IP/Studio/family experience. | Preserve one IP/brand authority with linked publishing and family-experience workstreams; do not collapse them into one undifferentiated app. |
| 33 | Lingo Coins / Universal Legacy Wallet | Core README lists Universal Legacy Wallet / Lingo Coins as additional concepts; D02 and portfolio crosswalk define shared identity/wallet and separate ledger boundaries. | PLATFORM CAPABILITY candidate; no second wallet, ledger or identity source. Keep virtual, promotional, gift-card, merchant, payment and payroll records separate. |
| 34 | Loyalty Lane Apparel | Core README places Loyalty Lane Apparel under LINGOlane; crosswalk identifies #650 and separates Apparel from Cycle. D10 governs apparel/design commerce. | Attach to LINGOlane/Apparel authority; keep distinct from Loyalty Lane Cycle and verify supplier/SKU/merchant integrations. |
| 35 | Lingo City / Legacy Legends | Legacy Legends is listed under LINGOlibrary; Lingo City is not in the Core README product map. | SPLIT DECISION REQUIRED: preserve Legacy Legends as existing library title; keep Lingo City as separate unmapped world/concept until creator decision. |
| 36 | LINGO Enterprise | Crosswalk D13 consolidates Enterprise Operations, Studio and EMS into one control-plane experience. | Resolve whether this label names the enterprise-facing product surface or operating program; no second control plane or approval ledger. |
| 37 | LINGO Nexus | Listed as an additional portfolio concept; crosswalk describes Nexus as shared integration/API/event infrastructure. | PLATFORM CAPABILITY candidate; use existing integration authority and avoid duplicate registries, APIs or event control planes. |
| 38 | Loyalty Lane Cycle | Crosswalk identifies #604/#649/#690 and separates Cycle from Apparel; D11 governs Cycle operations. | Attach to existing Cycle product authority; hubs, machine integrations, rewards and funded ledgers require independent verification. |
| 39 | LINGOworld | Core README identifies LINGOworld as a service realm containing bounded services. | Treat as a parent realm/domain, not a duplicate individual service or monolithic app. |
| 40 | askLINGO / LINGOai | Core README lists askLINGO/LINGOai under LINGOworld; D03 is the intelligence platform authority and crosswalk says production facade remains disabled. | Attach to existing AI platform; preserve disabled facade, exact-scope tools and staging/security gates. |
| 41 | LINGO ID | Core README and D02 identify shared portfolio identity; crosswalk ADR-008 requires one canonical identity contract. | PLATFORM CAPABILITY candidate; one issuer/claims/session authority, no duplicate account product or identity provider. |
| 42 | LINGObooking | Not listed in Core README; D17 defines travel booking responsibilities and provider/agency boundaries. | UNMAPPED; determine whether this is a planning feature within LINGOtravel or a distinct service before any second booking engine. |
| 43 | LINGOtravel | Listed under LINGOworld; D04 and D17 govern travel discovery, provider handoff and booking/agency boundaries. | Classify as a bounded service within LINGOworld; do not infer booking, agency or reseller authority without contracts. |
| 44 | THAT'S MY LINGO | Core README places it under LINGOslots; D05 defines its virtual-credit game boundary and title-specific work. | Attach to existing flagship game authority; retain virtual-credit demo only, with no real-money wagering, cashout or prize redemption. |

### Reconciliation pass outcome

- **44 of 44** supplied initiative identities were enumerated and compared against the reviewed Core README and domain-plan sources.
- **44 of 44** retain their original initiative display names and feature concepts in the registry.
- This pass records source alignment and disposition only. It does **not** mark any identity canonical, approve an entity type, assign an owner, verify a repository/runtime/route, or authorize implementation or release.
- Explicitly unresolved decisions remain open: Lingo Lions/Eruptions; Uhno/UhNo; Tricia's/Tricias; Doughboys/Doughboy's; SonicLINGOboom/LINGOvox/SOUNDLAUNCH-NEXUSSONICBOOM; KottonsCode publishing/IP/family boundaries; Lingo City vs Legacy Legends; LINGO Enterprise/Enterprise Operations; LINGObooking/LINGOtravel; LINGOacademy/LINGOcampus; LINGOfi/LINGOwifi; and unmapped concepts.
- The next authority step is to inspect the linked domain-specific issues and source inventories, then obtain creator/owner decisions for unresolved names and boundaries. Until then, registry identity and entity-type fields remain pending by design.
