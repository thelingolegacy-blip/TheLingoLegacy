# Portfolio L2 Specification Worklist — 2026-12-12

**Parent:** Core PR #800 (draft; unmerged)  
**Branch:** `docs/portfolio-completion-register-2026-12-12`  
**Source registry:** `docs/registry/portfolio-parity-registry.v1.json`  
**Coverage:** 62 product records across 15 divisions  
**Current result:** L2 work is structured, but no product is promoted to L2 by this worklist.

## Purpose and status

This worklist converts the L2 maturity definition into class-specific design deliverables and test-design requirements for every registered product. It is deliberately a **work queue**, not a completion certificate. Product-specific requirements must be reconciled with the user's prior decisions and existing source artifacts before they can be approved.

## L2 completion rule

A product reaches L2 only when all of the following exist and have an accountable reviewer:

1. Approved product brief: audience, problem, value, scope, exclusions, outcomes.
2. Product-specific user journeys, information architecture and interaction design.
3. Architecture and ownership boundaries, including runtime and integrations.
4. Versioned data/API/event contracts and data classification.
5. Identity, authorization, privacy, threat and abuse model.
6. Design system/assets with provenance and rights status.
7. Test plan covering functional, failure, security, accessibility and performance cases.
8. Named product owner, technical owner, independent reviewer and decision record.

A division-level template, repository name, mockup, preview URL or documentation baseline does not satisfy these criteria by itself.

## Product-class design controls

| Product class | Required design focus |
|---|---|
| Platform | Identity/tenant/entitlement, service ownership, APIs/events, data boundaries, SLO, threat model and accessibility |
| Game | Core loop, rules/state machine, controls, progression/economy, fairness/safety, persistence and device matrix |
| Commerce | Catalog, inventory, checkout, fulfillment, refunds, tax, sandbox payments, reconciliation and unit economics |
| Publishing | Canon, editorial workflow, rights, content structure, reader UX, moderation and distribution |
| Media | Creative/production bible, rights, asset provenance, production pipeline, playback/export, accessibility and distribution |
| Device | Hardware feasibility, ergonomics, power/thermal, sensors/privacy, firmware/connectivity, safety and prototype validation |
| Membership | Tier/benefit matrix, entitlement lifecycle, identity, billing/refunds, fraud controls and reconciliation |
| Operations | Operator workflows, RBAC/dual control, provider boundaries, audit, observability, incident and recovery runbooks |
| Concept | Feasibility, scope, operating model, dependencies, legal/IP, cost and stage-gated validation |
| Program | Mission/outcomes, beneficiary journey, governance, partners, funding, safeguarding and measurement |
| Financial | Ledger invariants, custody boundaries, authorization, fraud/compliance, settlement, reconciliation and recovery |

## Portfolio-wide blocking inputs

- Confirm the accountable product owner and intended customer outcome for each product.
- Reconcile prior specifications, creative canon, user decisions, design assets and IP/rights evidence.
- Verify the canonical repository, branch and baseline SHA—or document an approved concept-only record.
- Approve product-specific scope, UX, architecture and contracts.
- Complete independent review of each product's L2 packet.

## Product-by-product status

| Product ID | Product | Division | Class | L2 state | Required next action |
|---|---|---|---|---|---|
| DIV-01-P01 | THE LINGO LEGACY flagship website | LINGOlegacy | platform | NOT COMPLETE | Product discovery + source reconciliation + approved L2 packet |
| DIV-01-P02 | Portfolio gateway | LINGOlegacy | platform | NOT COMPLETE | Product discovery + source reconciliation + approved L2 packet |
| DIV-01-P03 | Shared design system | LINGOlegacy | platform | NOT COMPLETE | Product discovery + source reconciliation + approved L2 packet |
| DIV-01-P04 | LINGO ID entry | LINGOlegacy | platform | NOT COMPLETE | Product discovery + source reconciliation + approved L2 packet |
| DIV-02-P01 | Loyalty Lane Apparel | LINGOlane | commerce | NOT COMPLETE | Product discovery + source reconciliation + approved L2 packet |
| DIV-02-P02 | Designs & Promotions | LINGOlane | commerce | NOT COMPLETE | Product discovery + source reconciliation + approved L2 packet |
| DIV-02-P03 | Laundry-Cycle | LINGOlane | commerce | NOT COMPLETE | Product discovery + source reconciliation + approved L2 packet |
| DIV-02-P04 | Loyalty Lane Cycle | LINGOlane | commerce | NOT COMPLETE | Product discovery + source reconciliation + approved L2 packet |
| DIV-03-P01 | That’s My Lingo | LINGOslots | game | NOT COMPLETE | Product discovery + source reconciliation + approved L2 packet |
| DIV-03-P02 | Spades Is My Lingo | LINGOslots | game | NOT COMPLETE | Product discovery + source reconciliation + approved L2 packet |
| DIV-03-P03 | Uhno Lingo U-No | LINGOslots | game | NOT COMPLETE | Product discovery + source reconciliation + approved L2 packet |
| DIV-03-P04 | Lingo Lions Eruptions | LINGOslots | game | NOT COMPLETE | Product discovery + source reconciliation + approved L2 packet |
| DIV-03-P05 | Cashman Lingo Mania | LINGOslots | game | NOT COMPLETE | Product discovery + source reconciliation + approved L2 packet |
| DIV-04-P01 | Tricias Escape | LINGOarcade | game | NOT COMPLETE | Product discovery + source reconciliation + approved L2 packet |
| DIV-04-P02 | Doughboys Oasis | LINGOarcade | game | NOT COMPLETE | Product discovery + source reconciliation + approved L2 packet |
| DIV-04-P03 | Crazy Weasols | LINGOarcade | game | NOT COMPLETE | Product discovery + source reconciliation + approved L2 packet |
| DIV-04-P04 | Silly in Philly | LINGOarcade | game | NOT COMPLETE | Product discovery + source reconciliation + approved L2 packet |
| DIV-04-P05 | Jersey Shore: The Undead | LINGOarcade | game | NOT COMPLETE | Product discovery + source reconciliation + approved L2 packet |
| DIV-05-P01 | KottonsCode | LINGOlibrary | publishing | NOT COMPLETE | Product discovery + source reconciliation + approved L2 packet |
| DIV-05-P02 | The Block I Grew Up On | LINGOlibrary | publishing | NOT COMPLETE | Product discovery + source reconciliation + approved L2 packet |
| DIV-05-P03 | Say It Again | LINGOlibrary | publishing | NOT COMPLETE | Product discovery + source reconciliation + approved L2 packet |
| DIV-05-P04 | Dice Shift Hotel | LINGOlibrary | publishing | NOT COMPLETE | Product discovery + source reconciliation + approved L2 packet |
| DIV-05-P05 | Legacy Legends | LINGOlibrary | publishing | NOT COMPLETE | Product discovery + source reconciliation + approved L2 packet |
| DIV-06-P01 | Rise of Zavione | LINGOmedia | media | NOT COMPLETE | Product discovery + source reconciliation + approved L2 packet |
| DIV-06-P02 | Film | LINGOmedia | media | NOT COMPLETE | Product discovery + source reconciliation + approved L2 packet |
| DIV-06-P03 | Music | LINGOmedia | media | NOT COMPLETE | Product discovery + source reconciliation + approved L2 packet |
| DIV-06-P04 | Animation | LINGOmedia | media | NOT COMPLETE | Product discovery + source reconciliation + approved L2 packet |
| DIV-06-P05 | Storytelling | LINGOmedia | media | NOT COMPLETE | Product discovery + source reconciliation + approved L2 packet |
| DIV-07-P01 | askLINGO | LINGOworld | platform | NOT COMPLETE | Product discovery + source reconciliation + approved L2 packet |
| DIV-07-P02 | LINGOboom | LINGOworld | platform | NOT COMPLETE | Product discovery + source reconciliation + approved L2 packet |
| DIV-07-P03 | Travel | LINGOworld | platform | NOT COMPLETE | Product discovery + source reconciliation + approved L2 packet |
| DIV-07-P04 | Campus | LINGOworld | platform | NOT COMPLETE | Product discovery + source reconciliation + approved L2 packet |
| DIV-07-P05 | Support | LINGOworld | platform | NOT COMPLETE | Product discovery + source reconciliation + approved L2 packet |
| DIV-07-P06 | WiFi | LINGOworld | platform | NOT COMPLETE | Product discovery + source reconciliation + approved L2 packet |
| DIV-07-P07 | Voice | LINGOworld | platform | NOT COMPLETE | Product discovery + source reconciliation + approved L2 packet |
| DIV-07-P08 | Shield | LINGOworld | platform | NOT COMPLETE | Product discovery + source reconciliation + approved L2 packet |
| DIV-07-P09 | Lounge | LINGOworld | platform | NOT COMPLETE | Product discovery + source reconciliation + approved L2 packet |
| DIV-07-P10 | Donations | LINGOworld | platform | NOT COMPLETE | Product discovery + source reconciliation + approved L2 packet |
| DIV-08-P01 | MR. LINGO | LINGO LIFE | device | NOT COMPLETE | Product discovery + source reconciliation + approved L2 packet |
| DIV-08-P02 | LINGO ID | LINGO LIFE | device | NOT COMPLETE | Product discovery + source reconciliation + approved L2 packet |
| DIV-08-P03 | Smartwatch | LINGO LIFE | device | NOT COMPLETE | Product discovery + source reconciliation + approved L2 packet |
| DIV-08-P04 | Connected experiences | LINGO LIFE | device | NOT COMPLETE | Product discovery + source reconciliation + approved L2 packet |
| DIV-09-P01 | Creative production | LINGO Studios | media | NOT COMPLETE | Product discovery + source reconciliation + approved L2 packet |
| DIV-09-P02 | Original IP | LINGO Studios | media | NOT COMPLETE | Product discovery + source reconciliation + approved L2 packet |
| DIV-09-P03 | Studio production pipeline | LINGO Studios | media | NOT COMPLETE | Product discovery + source reconciliation + approved L2 packet |
| DIV-10-P01 | API registry | LINGO Nexus | platform | NOT COMPLETE | Product discovery + source reconciliation + approved L2 packet |
| DIV-10-P02 | Event contracts | LINGO Nexus | platform | NOT COMPLETE | Product discovery + source reconciliation + approved L2 packet |
| DIV-10-P03 | Service registry | LINGO Nexus | platform | NOT COMPLETE | Product discovery + source reconciliation + approved L2 packet |
| DIV-10-P04 | Identity and entitlement contracts | LINGO Nexus | platform | NOT COMPLETE | Product discovery + source reconciliation + approved L2 packet |
| DIV-11-P01 | Membership | LegacyXclub | membership | NOT COMPLETE | Product discovery + source reconciliation + approved L2 packet |
| DIV-11-P02 | Loyalty | LegacyXclub | membership | NOT COMPLETE | Product discovery + source reconciliation + approved L2 packet |
| DIV-11-P03 | Community | LegacyXclub | membership | NOT COMPLETE | Product discovery + source reconciliation + approved L2 packet |
| DIV-12-P01 | Email | LINGORise | operations | NOT COMPLETE | Product discovery + source reconciliation + approved L2 packet |
| DIV-12-P02 | DNS | LINGORise | operations | NOT COMPLETE | Product discovery + source reconciliation + approved L2 packet |
| DIV-12-P03 | Marketing | LINGORise | operations | NOT COMPLETE | Product discovery + source reconciliation + approved L2 packet |
| DIV-12-P04 | Operations command center | LINGORise | operations | NOT COMPLETE | Product discovery + source reconciliation + approved L2 packet |
| DIV-13-P01 | Future physical/digital property concepts | LINGO Towers | concept | NOT COMPLETE | Product discovery + source reconciliation + approved L2 packet |
| DIV-14-P01 | Community | Bridged Gap | program | NOT COMPLETE | Product discovery + source reconciliation + approved L2 packet |
| DIV-14-P02 | Support initiatives | Bridged Gap | program | NOT COMPLETE | Product discovery + source reconciliation + approved L2 packet |
| DIV-15-P01 | Demo wallet | Universal Legacy Wallet | financial | NOT COMPLETE | Product discovery + source reconciliation + approved L2 packet |
| DIV-15-P02 | Future ledger architecture | Universal Legacy Wallet | financial | NOT COMPLETE | Product discovery + source reconciliation + approved L2 packet |
| DIV-15-P03 | LINGO Coins | Universal Legacy Wallet | financial | NOT COMPLETE | Product discovery + source reconciliation + approved L2 packet |

## Safety and release boundary

All product records remain at L1 until their own evidence is approved. Acceptance remains `NOT_ACCEPTED`; authorization remains `NOT_AUTHORIZED`; release remains `PROTECTED_HOLD`.

This worklist does not authorize production deployment, DNS/routes, Cloudflare promotion, G02 activation, secret/identity changes, database migrations, live payments/custody/billing, app-store submission or paid infrastructure commitments.

## Source of truth

The machine-readable companion `docs/registry/product-l2-specification-worklist.v1.json` contains class-specific design and test deliverables for every product record. Changes to product requirements must be reconciled against existing canonical project materials and approved by the product owner before maturity is advanced.
