# LINGOzap — Master Engineering Workorder

**Product:** LINGOzap  
**Parent:** THE LINGO LEGACY  
**Product tagline:** Cash becomes Bitcoin. Payments become instant.  
**Baseline date:** 2026-12-07  
**Status:** FOUNDATION WORKORDER — NOT AN IMPLEMENTED OR RELEASED PRODUCT  
**Canonical source repository:** `thelingolegacy-blip/TheLingoLegacy`  
**Base observed:** `main` at `91d636a4d628ef8ee0bec6f6ffb6911c4752efaa`  
**Execution branch:** `product/lingozap-master-foundation-2026-12-07`

## 1. Purpose and governing rules

Deliver LINGOzap inside the existing LINGO LEGACY platform without creating a competing repository, identity system, master wallet, ledger, database, deployment path, or release authority.

Execution law: **Preserve → Repair → Verify → Accept → Authorize → Release.**

This workorder authorizes non-destructive source inspection and isolated product-branch engineering. It does not authorize production deployment, production DNS/Worker changes, new paid infrastructure, real-money movement, customer-fund custody, bank/card partner activation, live Bitcoin transactions, secrets creation, production database migration, or bypass of existing CI/release gates.

## 2. Source inventory and constraints

### Verified during initial source inspection

- Canonical Core repository exists and is accessible with admin/maintain/push permissions.
- Canonical Core default branch is `main`; latest observed main commit for this workorder is `91d636a4d628ef8ee0bec6f6ffb6911c4752efaa` (2026-12-06).
- Core README defines Next.js/React/TypeScript on Cloudflare Workers/OpenNext, Firebase identity/data services where assigned, LINGO ID + SAAAE for server-side authorization, and a LINGO-owned server-authoritative double-entry ledger.
- Core README identifies Stripe as a payments integration but explicitly states Stripe does not replace LINGO identity, authorization, or ledger.
- Existing Flutter/Firebase/Cloudflare architecture and Android scaffolding have prior candidate/recovery work. The historical PR #613/#614 overlap is documented; do not recreate or independently merge a competing mobile scaffold.
- Existing wallet/ledger documents include game-wallet remediation and settlement specifications. These are product/game domain documents and do not prove a production financial ledger, Bitcoin wallet, Lightning node, custody system, or crypto compliance.
- Existing iOS status document says the iOS directory contains placeholder stubs and is not a valid signed Xcode project.
- Existing platform status records show Actions startup failures with zero jobs in prior attempts; local/static checks cannot substitute for hosted execution.
- Existing release posture is fail-closed. Preserve production, DNS, Cloudflare routes, secrets, payments, databases, and last-known-good state.

### Not established by this audit

- No existing LINGOzap implementation, Bitcoin/Lightning node, Lightning Service Provider (LSP) agreement, on-chain wallet, crypto custody service, fiat sponsor bank, ACH/FedNow/RTP integration, card issuer, KYC/AML provider activation, or production financial database was verified.
- Exact current Flutter root/package layout and all platform build outputs were not fully inventoried in this source-only pass.
- No bank, card, identity, exchange, custody, or Lightning provider credentials were inspected or requested.
- No testnet transaction or device build was executed.
- No external legal opinion, money-transmission analysis, licensing determination, or security certification is claimed.

## 3. Architecture decision baseline

### Reuse existing shared platform

- **Identity:** LINGO ID / existing Firebase identity integration where verified; authenticate server-side and map identity to a stable internal subject. Firebase authentication alone is not authorization.
- **Authorization:** SAAAE default-deny RBAC/ABAC, explicit product entitlements, approval records, and immutable audit events.
- **Application shell:** existing canonical Next.js/React/TypeScript and Cloudflare Workers/OpenNext runtime, subject to source/runtime compatibility review.
- **Mobile:** reuse and reconcile the existing Flutter foundation; do not add another cross-platform framework or parallel app.
- **Edge:** existing Cloudflare Workers and route ownership. No production route or DNS change in this phase.
- **CI/release:** existing GitHub workflows and protected release gates. Do not create duplicate runner systems or turn off guards.
- **Financial authority:** build LINGOzap-specific accounts and journal dimensions within a reviewed LINGO-owned ledger boundary. Never reuse game credits, Play Coins, XP, rewards, or promotional entitlements as money.
- **Data platform:** do not create a new database until current database inventory, ownership, environment, backup/restore, consistency, and data residency have been reviewed. D1 may hold product metadata/operational records where appropriate; do not assume D1 is the approved customer-funds ledger. Select one authoritative transactional ledger store through an ADR before implementing financial writes.

### Bounded LINGOzap services

1. Wallet and balance projection
2. Quote/conversion orchestration
3. Payment intent and routing
4. Lightning/on-chain adapter
5. Fiat partner adapter (future; disabled)
6. Custody/key-policy boundary
7. Reconciliation and audit
8. AI advisory/orchestration (read-only by default)
9. Merchant/developer API (future)

These are logical bounded contexts, not a mandate to deploy nine separate services. Begin as a modular monolith / bounded modules within the existing runtime unless measured load, security isolation, or provider requirements justify extraction.

### Money representation

- Fiat amounts: integer minor units (for USD, cents); never binary floating point.
- Bitcoin amounts: integer satoshis; never floating point.
- Asset/currency is explicit on every account, journal line, quote, transfer, and fee.
- A journal transaction balances independently per asset. FX/conversion is represented as linked, separately priced asset legs; never balance USD cents directly against satoshis.
- Every quote records source, timestamp, expiry, rate, spread/fee, rounding, limits, and user acceptance.
- User-visible balances are projections of posted journal entries plus clearly separated pending holds; client state is never authoritative.

## 4. Product scope and delivery gates

### P0 — Foundation

Deliver:
- repository/source inventory and architecture decision records;
- data ownership and database selection ADR;
- domain model, ledger invariants, API contract, event model;
- threat model, custody boundary, privacy classification, abuse/fraud controls;
- compliance obligations matrix and provider-selection criteria;
- mobile/web reuse map and design/accessibility baseline;
- CI checks and evidence register.

Acceptance:
- no duplicate repository, identity, database, wallet, or release authority;
- no client-side authoritative balances or role claims;
- every financial mutation has actor, authorization, idempotency, correlation, journal, and audit design;
- unresolved legal/provider decisions are explicit blockers.

### P1 — Testnet MVP (no real funds)

Deliver:
- responsive wallet UI showing testnet sats and clearly simulated USD equivalent;
- create/import test wallet using supported testnet-only key handling;
- Lightning invoice decode/create/pay/receive using a selected testnet-capable SDK/node/LSP sandbox;
- on-chain testnet receive/send only after independent key and transaction review;
- payment lifecycle state machine and explorer references;
- deterministic fixtures, integration tests, failure injection, and reconciliation tests.

Hard boundary:
- testnet-only network constants enforced server-side and in build configuration;
- no mainnet addresses, mainnet signing, fiat rails, customer deposits, card, cash-out, or real-value conversion;
- testnet coins and simulated fiat display are explicitly labeled as having no monetary value;
- no seed phrase, private key, or signing material in logs, analytics, crash reports, AI prompts, or server application logs.

### P2 — Regulated financial infrastructure (design/integration only until approved)

Requires named and contracted sponsor bank / money transmitter / exchange / custody / LSP partners as applicable; jurisdictional licensing analysis; KYC/AML/sanctions/transaction monitoring; funds-flow diagrams; safeguarding/segregation; dispute/refund/error handling; tax reporting; consumer disclosures; independent security and legal sign-off.

No provider integration may accept or move customer money before the relevant approvals and separate live activation authorization.

### P3 — AI money agent

Read-only insights first. Every proposed transaction must be rendered as a structured preview with exact amount, asset, destination, quote expiry, fees, and risk warnings. Execution requires a fresh user confirmation bound to the exact payload and server-side policy approval. AI must never hold keys, invent balances, change destination after confirmation, or autonomously execute transfers/DCA.

### P4 — Expansion

Cards, merchant acceptance, streaming payments, self-custody upgrades, developer APIs, multi-currency and international expansion each require their own provider, legal, privacy, security, reconciliation, support, and release acceptance.

## 5. Required domain model

Minimum logical records:

- `customers`: internal customer ID, identity subject, state, jurisdiction, created/updated timestamps.
- `wallets`: wallet ID, customer ID, network, custody mode, status, provider reference (non-secret), created timestamp.
- `ledger_accounts`: account ID, customer/house/system owner, asset code, account type, status.
- `journal_transactions`: transaction ID, type, status, idempotency key, actor, correlation ID, source, policy version, created/posted timestamps.
- `journal_entries`: entry ID, transaction ID, account ID, asset code, signed integer amount in the asset's base unit.
- `payment_intents`: intent ID, sender/recipient, asset, amount, network, destination hash/reference, expiry, status, quote ID, idempotency key.
- `quotes`: quote ID, base/quote asset, amounts, rate, source, spread, fees, expiry, acceptance timestamp.
- `external_events`: provider, external event ID, signature-verification status, received/processed timestamps, payload digest, outcome.
- `holds`: hold ID, account, asset, amount, reason, expiry, release/capture linkage.
- `audit_events`: actor, action, object, policy decision, before/after digests, correlation ID, timestamp.
- `approvals`: requested operation, exact payload digest, approver, decision, expiry, and one-time consumption state.
- `reconciliation_runs`: source/period, opening/closing control totals, differences, outcome, evidence reference.

Never store private keys, seed phrases, recovery codes, raw payment-card data, or authentication tokens in these records.

## 6. Payment state machine

`CREATED → QUOTED → AWAITING_CONFIRMATION → AUTHORIZED → ROUTING → SUBMITTED → SETTLED`

Terminal or exception states: `EXPIRED`, `CANCELLED`, `FAILED`, `REJECTED`, `REVERSED`, `UNKNOWN_REQUIRES_RECONCILIATION`.

- `SUBMITTED` is not `SETTLED`.
- Provider timeout after submission must become `UNKNOWN_REQUIRES_RECONCILIATION`, not a blind retry.
- Idempotency keys and provider event IDs are unique within their defined scope.
- Replayed webhooks cannot double-post.
- Reversals are new linked journal transactions; posted entries are never edited/deleted.
- Lightning payment preimage/settlement proof is validated by the adapter; on-chain finality follows explicit confirmation policy.
- User-facing receipt wording must match the actual settlement state.

## 7. Security and privacy requirements

- Threat model covers account takeover, SIM swap, phishing, device compromise, insider abuse, malicious AI/tool use, key theft, supply-chain compromise, invoice/address substitution, replay, double spend, channel liquidity failure, provider outage, sanctions exposure, fraud, data leakage and denial of service.
- Passkeys/biometrics are device unlock factors, not substitutes for server authorization.
- Step-up authentication and transaction confirmation bind to destination, amount, asset, fees, quote, and expiry.
- Use HSM/KMS/MPC only within a reviewed custody design; provider-managed custody requires explicit contract, audit and exit plan.
- Self-custody keys are generated and held on user-controlled devices; recovery/backup must be threat-modeled and tested. Never promise recoverability that the key architecture cannot provide.
- Webhook signatures, timestamp windows, replay protection, schema validation, rate limits, request-size limits, origin controls, and secret rotation are mandatory.
- Separate development/testnet/staging/production projects, credentials, keys, databases, webhooks, and network allowlists.
- Minimize PII; define retention/deletion, access logging, data-subject request, breach response, and vendor processing requirements.
- AI receives only the minimum scoped data required; no secrets, seed phrases, full PAN, or authentication tokens.

## 8. Verification matrix

| Gate | Required evidence | Current state |
|---|---|---|
| Canonical repository | repository metadata, base SHA, branch/PR | PASS — inspected |
| No duplicate LINGOzap branch | branch search | PASS — no matching branch observed before creation |
| Existing architecture reuse | source docs and code inventory | PARTIAL — shared architecture documented; runtime inventory incomplete |
| Ledger production implementation | code, migrations, atomicity/concurrency tests, reconciliation | NOT VERIFIED |
| Bitcoin/Lightning testnet | testnet node/SDK, network guard, integration tx evidence | NOT RUN |
| iOS build | Xcode project, signing, simulator/device test | BLOCKED / NOT READY per existing status |
| Android build | reproducible Gradle build, APK/AAB, signing and device test | NOT VERIFIED |
| Web responsive QA | browser matrix, accessibility, auth/session tests | NOT RUN |
| CI | exact-head executed jobs, steps, logs, artifacts | BLOCKED by prior Actions startup failures; current run not yet evaluated |
| Security | threat-model review, SAST/SCA/SBOM, pen test, independent sign-off | NOT RUN |
| Compliance | counsel/partner jurisdictional approval | NOT RUN |
| Production release | all prior gates plus explicit authorization | BLOCKED / FAIL-CLOSED |

## 9. Definition of done

A milestone is complete only when:
1. implementation exists at an exact commit SHA;
2. required tests executed at that SHA;
3. logs and artifacts are retrievable and checksummed;
4. independent reviewer verifies the evidence and invariants;
5. product owner accepts the result;
6. required legal/security/provider approvals exist;
7. release authority explicitly authorizes the relevant environment.

A document, mock, preview, source assertion, or successful compile alone is not a completed payment product.

## 10. Immediate engineering sequence

1. Complete a path-level inventory of existing Core web/mobile/auth/database/worker packages and current CI workflows.
2. Reconcile all candidate mobile work on one exact branch; do not merge competing Flutter scaffolds.
3. Approve ADRs for ledger store, wallet SDK/node, Lightning/LSP, custody, price source and fiat partner.
4. Implement pure money primitives and journal invariant tests before payment adapters.
5. Implement testnet-only adapter and network guard in isolated module.
6. Build responsive web and Flutter screens against mock/testnet adapters.
7. Execute tests locally only in a clean, uncredentialed, isolated environment; then obtain hosted CI evidence when runner admission is healthy.
8. Independent security review and device QA.
9. Keep production, mainnet, fiat rails, custody of customer funds and live conversion disabled pending explicit future authorization.

**Current disposition:** P0 architecture/workorder drafted. P1–P4 remain implementation and acceptance work. No production resource, route, secret, account, customer fund, or live payment was changed by this workorder.
