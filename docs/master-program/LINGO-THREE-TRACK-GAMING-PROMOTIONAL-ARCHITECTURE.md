# LINGO Three-Track Gaming & Promotional Architecture

**Status:** Approved architecture direction; isolated implementation foundation only  
**Date:** 2026-12-13  
**Authority:** THE LINGO LEGACY  
**Control repository:** `thelingolegacy-blip/TheLingoLegacy`  
**Parent specification:** `docs/master-program/MASTER-GAMES-COMMERCE-REWARDS-PROMOTIONS-AND-REGULATED-GAMING-CHARTER.md`  
**Related controls:** Issues #692, #480, #575, #601, #612, #704  
**Production posture:** PROTECTED HOLD. This document does not authorize merge, deployment, payment activation, wagering, prize redemption, provider onboarding, production data migration, or release.

## 1. Decision record

Build three distinct operating tracks under the LINGO ecosystem:

1. **LINGO Commercial Store & Virtual Economy** — paid non-redeemable entertainment credits, subscriptions, cosmetics, themes, avatars, digital products, and separately governed loyalty benefits.
2. **LINGO Casino Partner Network** — partner-operated and partner-controlled regulated gaming integrations. The licensed operator, not LINGO, owns player gaming accounts, deposits, withdrawals, wagering balances, KYC/AML, geolocation decisions, responsible-gaming controls, and gaming-fund accounting.
3. **LINGO Sweepstakes & Promotions** — traditional free-entry promotional drawings and giveaways, plus a separate dual-currency casino-style sweepstakes research module.

Both sweepstakes models are included. The dual-currency model is a non-operational research module only. Pennsylvania access is explicitly denied. No jurisdiction is enabled by default.

The three tracks may share a LINGO identity entry point and presentation layer only where lawful and contractually approved. Shared identity does not imply shared balances, consent, eligibility, or authority.

## 2. Non-negotiable separation model

| Domain | Authority | Permitted value | Prohibited bridge |
|---|---|---|---|
| Commercial virtual economy | LINGO product services | Purchased entertainment credits, XP, cosmetic entitlements, subscriptions | No cash-out, wagering, prize conversion, or transfer to casino/promotional ledgers |
| Casino partner | Licensed operator | Operator-defined gaming funds and gaming credits | No LINGO custody, pooling, conversion, or settlement of player gaming funds |
| Traditional promotions | LINGO campaign service, subject to approval | Free entries, disclosed merchandise/prize entitlements | No purchase-linked advantage; no conversion from purchased credits |
| Dual-currency research | Research/configuration only | Synthetic test fixtures and legal-mechanics documentation; no player value | No purchase, issuance, gameplay, redemption, payout, or production account |

Use separate schemas, service credentials, storage namespaces, event topics, access scopes, reports, reconciliation, terms, and feature flags. A unified profile must not expose a merged balance.

Every ledger is append-only. Corrections use reasoned compensating events. Never net, transfer, or reconcile one domain against another.

## 3. Track A — Commercial Store & Virtual Economy

### Product scope
- Catalog and purchase flow for digital cosmetics, avatars, themes, emotes, game expansions, and subscriptions.
- Optional purchased entertainment credits for virtual gameplay, clearly labeled as having no cash value.
- Free loyalty/engagement grants with their own source and campaign identifiers.
- Receipts, order history, entitlement restoration, refunds, chargeback handling, tax classification, customer support, and reconciliation.
- Admin catalog lifecycle: draft → review → approved → active → paused → retired.

### Economy invariants
- Purchased entertainment credits are non-transferable and non-redeemable.
- Credits cannot be wagered for real money, exchanged for cash, used as sweepstakes entries, or converted to prizes.
- XP, loyalty points, promotional benefits, gift cards, merchant credits, and paid entertainment credits remain distinct asset classes.
- Client-side balance changes are never authoritative. All grants and spends require server-side authorization, idempotency, immutable journal events, and reconciliation.
- No paid checkout or payment provider is activated in this implementation increment. Start with catalog, order-intent, sandbox contracts, and disabled-by-default checkout.

### Acceptance
- Product and asset rights are recorded.
- Pricing, tax, merchant/provider permitted-use, refunds, disputes, inventory, support, privacy, and consumer terms are reviewed.
- Payment sandbox lifecycle and signed webhook tests pass before any payment integration can be considered.
- Production payment activation requires separate provider, legal, finance, security, and owner approvals.

## 4. Track B — LINGO Casino Partner Network

### Operating model
LINGO supplies approved IP, software, integration adapters, and contracted services. Each partner remains the licensed operator and system of record for gaming activity.

Partner-controlled responsibilities:
- Player gaming account and gaming-fund ledger.
- Deposits, withdrawals, payment methods, chargebacks, and settlement.
- Age/identity verification, KYC/AML and sanctions controls where required.
- Geolocation, excluded-user enforcement, responsible-gaming controls, and player support.
- Game certification, RNG/math approvals, regulator reporting, and gaming records.

LINGO-side responsibilities:
- Partner registry, contract and license evidence, product/version allowlist, integration health, approved content delivery, support escalation, and audit correlation.
- Strictly scoped service-to-service adapter; no general-purpose wallet or balance-write API.
- Read-only status and reconciliation references where contractually permitted. No direct access to raw payment credentials or unnecessary player data.

### Partner onboarding gates
1. Verified legal entity, operator license, jurisdictions, product permissions, and contract.
2. Approved integration scope, security assessment, data-processing terms, and service identity.
3. Certified game/version and regulator/provider approvals where required.
4. Test-environment contract tests, negative authorization tests, reconciliation and incident drills.
5. Independent acceptance, named approver, exact build/configuration record, rollback, and separate release authorization.

No partner is treated as live because a directory entry, API key, test response, or mock adapter exists.

## 5. Track C — Sweepstakes & Promotions

### C1. Traditional free-entry giveaways
Supported campaign types may include LINGO merchandise giveaways, launch drawings, event promotions, and other non-wagering prize promotions.

Required before publication:
- Sponsor/administrator, eligibility, exclusions, residence/age rules, entry period and time zone.
- Official rules, entry limits, no-purchase-necessary disclosures, free-entry method, equal treatment of entry methods where required, odds methodology, prize details/approximate retail value, funding and inventory proof.
- Auditable random selection, winner verification, notification, alternate-winner procedure, delivery evidence, tax and registration/bonding review where applicable.
- Privacy, consent, retention, fraud/bot controls, complaint and appeal procedures.
- Jurisdiction-specific legal review and campaign-specific publication approval.

No purchase, paid credit, paid spin, subscription, deposit, or casino activity may improve odds or be required for entry. Do not assume an AMOE, “free” label, or promotional name makes a campaign lawful.

### C2. Dual-currency casino-style sweepstakes — research-only
Included solely for architecture comparison, counsel review, risk analysis, and synthetic test fixtures.

Hard restrictions:
- No player-facing issuance of either currency.
- No purchase or bundled purchase that produces sweepstakes currency.
- No casino-style gameplay using promotional currency.
- No prize redemption, cash-equivalent payout, transfer, or withdrawal.
- No payment, wallet, identity, game, or prize provider integration.
- No public marketing, user enrollment, or production route.
- No jurisdiction enabled by default.
- **Pennsylvania is explicitly denied and must remain disabled.**

Any future request to move beyond research requires a new product-specific written legal opinion for each jurisdiction, regulator/provider review where applicable, updated threat and consumer-protection assessment, separate architecture review, and a new explicit owner authorization. A configuration flag alone cannot authorize operation.

## 6. Identity, permissions, and consent

A single LINGO ID may authenticate a user across approved experiences, but each track must obtain and enforce its own:
- Terms acceptance and version.
- Age/region eligibility decision.
- Consent and data-sharing purpose.
- Account status and suspension/exclusion state.
- Role and scope authorization.
- Retention and deletion policy.

Do not infer casino eligibility or sweepstakes eligibility from commercial-store access. Do not expose one track's sensitive data to another by default. Privileged operations use SAAAE, MFA, least privilege, maker/checker separation, and immutable audit.

## 7. Feature-gate model

All gates default to disabled when absent, malformed, stale, or unverifiable.

| Capability | Initial state | Required evidence to change |
|---|---|---|
| Commercial catalog browsing | Preview permitted | Content/rights and accessibility checks |
| Paid virtual-credit checkout | DISABLED | Provider permitted-use, legal/finance review, sandbox evidence, security acceptance, explicit release approval |
| Commercial credit cash-out / transfer | PERMANENTLY PROHIBITED by this design | Requires a new architecture and legal review; not a configuration change |
| Casino partner adapter | TEST CONTRACT ONLY | Verified partner license/contract, jurisdiction approval, certified product, security and release gates |
| Traditional sweepstakes authoring | DRAFT ONLY | Approved campaign packet and legal/operational review |
| Traditional sweepstakes publication | DISABLED until campaign approval | Campaign-specific signed approval and jurisdiction eligibility |
| Dual-currency research | RESEARCH ONLY | Research artifacts only; no player operations |
| Dual-currency Pennsylvania | DENY | No override in this implementation |

Feature gates are enforced server-side. Client hiding is not a security control. A missing jurisdiction, unknown location, unavailable approval record, or failed policy lookup results in denial.

## 8. Data and service boundaries

Proposed bounded services:
- `commercial-catalog`: products, prices, SKUs, digital entitlements.
- `commercial-credit-ledger`: purchased non-redeemable entertainment credits only.
- `commercial-orders`: order intent, provider references, refunds, entitlement fulfillment.
- `casino-partner-registry`: operator evidence, allowed jurisdictions, products, adapter versions.
- `casino-integration-gateway`: allowlisted partner APIs; no custody or balance mutation.
- `promotion-campaigns`: campaign drafts, official-rules versions, eligibility and approvals.
- `promotion-entry-ledger`: entry records and audit; no commercial-credit debit.
- `promotion-draw-service`: reproducible draw records, witness/evidence, winner verification.
- `dual-currency-research`: synthetic models and test fixtures only; no user or financial tables.

Every event carries track, domain, schema version, actor/service identity, timestamp, correlation ID, idempotency key where applicable, and evidence reference. Do not put full payment credentials, gift-card codes, or unnecessary PII in logs.

## 9. Required abuse, security, and accounting controls

- Server-authoritative state and deny-by-default authorization.
- Append-only journals and compensating entries; no destructive balance edits.
- Per-track service accounts, database permissions, keys, queues, and storage namespaces.
- Cross-ledger transfer rejection at API, persistence, and reconciliation layers.
- Idempotency, replay protection, concurrency/overspend prevention, rate limits, bot/fraud detection, and anomaly alerts.
- Maker/checker approval for pricing, refunds, promotional grants, campaign publication, draw overrides, and partner allowlists.
- Signed webhooks, provider-reference validation, and reconciliation against the provider's source of truth.
- Privacy minimization, retention/deletion controls, incident response, and independent security review.
- Responsible-gaming controls remain the licensed operator's responsibility for its product; LINGO must verify contractual allocation and escalation paths.

## 10. Implementation sequence

**Wave 0 — Preserve and reconcile**
- Reuse the controlling master charter and existing That’s My Lingo virtual-credit implementation.
- Inventory existing store, reward, casino-studio, promotion, identity, ledger, and partner artifacts.
- Record exact repositories, branches, commits, routes, schemas, and test evidence before changing source.

**Wave 1 — Contract foundation**
- Add versioned track manifest, ledger-domain allowlist, policy evaluator, and negative tests.
- Prove cross-ledger transfers and client-side balance writes are rejected.
- Keep checkout, casino operations, prize redemption, and dual-currency player functions disabled.

**Wave 2 — Commercial track**
- Build catalog, entitlement, order-intent, non-redeemable credit ledger, receipts, refunds, and sandbox-only payment adapter.
- Reuse existing LINGO ID and SAAAE contracts; do not create a competing identity or authorization plane.

**Wave 3 — Traditional promotions**
- Build campaign drafting, official-rules versioning, eligibility, free-entry intake, entry audit, draw evidence, winner verification, and prize fulfillment tracking.
- Require a complete campaign approval packet before publication.

**Wave 4 — Casino partner network**
- Build partner registry and mock/test adapter contracts.
- Verify partner-controlled identity, gaming balances, payments, compliance and responsible-gaming ownership.
- No live partner integration until all partner and jurisdiction gates pass.

**Wave 5 — Dual-currency research**
- Produce threat model, legal-question matrix, synthetic model comparison, and jurisdiction gate tests.
- Keep all player-facing and value-bearing functions absent, not merely hidden.

**Wave 6 — Independent acceptance**
- Run exact-commit tests, security review, privacy/accessibility review, accounting reconciliation, operational drills, and rollback rehearsal.
- Record evidence and separate acceptance from authorization and release.

## 11. Minimum acceptance tests

1. Commercial credit purchase intent cannot create a balance before verified provider settlement and approved fulfillment.
2. Commercial credits cannot be transferred, redeemed, withdrawn, wagered, or converted into entries/prizes.
3. XP, loyalty benefits, gift cards, merchant credits, promotional entries, and casino funds cannot be netted or exchanged.
4. A user with commercial access is not automatically eligible for casino or sweepstakes access.
5. Casino requests cannot read or mutate LINGO commercial or promotion balances.
6. Partner outage or invalid partner evidence fails closed; no synthetic test record counts as LIVE evidence.
7. Traditional promotion cannot publish without complete rules, eligibility, prize funding, legal and operational approvals.
8. Purchase or subscription state cannot change free-entry odds or eligibility.
9. Draw inputs, algorithm/version, seed or reproducibility evidence, witness, result, and winner verification are auditable.
10. Dual-currency research endpoints reject player identities, purchases, currency issuance, gameplay, redemption and payouts.
11. Pennsylvania dual-currency access is denied even if a generic feature flag is mistakenly true.
12. Missing/unknown jurisdiction, stale approval, invalid signature, replay, wrong owner, concurrent request, and database failure all fail closed.
13. Every correction preserves the original ledger event and records actor, reason, approval, and correlation ID.
14. Tests demonstrate independent failure and disable behavior for each track.

## Implementation checkpoint — current draft branch

The current draft branch contains:
- A fail-closed policy evaluator for the four bounded track domains and ledger-domain allowlists.
- Cross-ledger transfer rejection and explicit Pennsylvania dual-currency denial, including common PA jurisdiction aliases.
- Domain contract helpers for sandbox-settlement commercial credit grants, non-redeemable credit spends, traditional promotion drafts, campaign approval evaluation, free-entry records, deterministic draw-input manifests, casino partner test-readiness, and a read-only admin status projection.
- Unit tests for policy boundaries and the service contracts.
- A focused `npm run test:gaming` command and registration of `src/gaming/*.test.mjs` in the root test suite.
- A read-only static three-track panel added to the existing `admin-command-center/index.html`.

These are domain-level contracts and a static preview. They do not provide durable database persistence, authenticated APIs, signed webhook verification, production identity integration, provider connections, a real-time admin feed, actual draw execution, live payment processing, or a live casino integration. The static panel explicitly identifies itself as a non-live status preview.

### Evidence at this draft checkpoint
- Source files were fetched back from the branch after creation/update.
- Tests are authored and registered but have not been independently executed in a successful CI run.
- GitHub Actions runs associated with the current draft commits continue to report failure/startup failure in existing workflows; qualifying logs/steps were not available for this checkpoint.
- No successful exact-head acceptance, independent review, merge, deployment, or production promotion is claimed.

## 12. Current implementation status

This PR is the first isolated architecture/contract increment. It is not a finished storefront, casino integration, sweepstakes platform, payment integration, legal opinion, certification, or production release. Existing That’s My Lingo remains virtual-credit entertainment only. G02 remains FAIL / UNVERIFIED and production remains PROTECTED HOLD.

**No production resources, DNS/routes, secrets, payment providers, live gaming partners, player balances, or production data were changed.**
