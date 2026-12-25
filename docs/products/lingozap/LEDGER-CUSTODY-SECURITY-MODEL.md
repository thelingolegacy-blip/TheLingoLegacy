# LINGOzap — Ledger, Custody and Security Model

**Status:** DESIGN BASELINE — NOT DEPLOYED  
**Network scope for MVP:** Bitcoin testnet only  
**Financial scope for MVP:** testnet sats and simulated fiat display only

## 1. Accounting invariants

1. The server-side ledger is authoritative; client balances are projections only.
2. All amounts are integers in the smallest unit: USD cents, satoshis, or another explicit currency minor unit.
3. Every journal entry has an asset code. A journal transaction balances per asset; no mixed-asset balancing.
4. FX is represented by linked asset-specific journal legs and an immutable accepted quote.
5. Posted journal entries are append-only. Corrections use linked reversal/adjustment transactions.
6. Every mutating request requires authenticated actor, SAAAE decision, idempotency key, correlation ID, policy version and audit record.
7. Journal entries, balance projections, idempotency result and audit outbox commit atomically in the selected authoritative transactional store.
8. Concurrency controls prevent overspend, double-spend accounting, duplicate webhook posting and duplicate conversion.
9. Pending, submitted, confirmed and settled are distinct states.
10. A provider balance is not a LINGO customer liability ledger. Reconciliation is mandatory.

## 2. Logical account classes

- Customer available balance (one account per customer and asset).
- Customer pending/held balance (one account per customer and asset).
- Provider clearing/receivable (one per provider and asset).
- Network fee expense (one per network and asset).
- Conversion inventory / exchange clearing (per asset and provider).
- Platform fee revenue (per asset; only when disclosed and authorized).
- Suspense / reconciliation exception (per asset; restricted operations access).
- Testnet faucet/fixture source (testnet-only, no monetary value).

Do not mix virtual game credits, loyalty points, promotional balances, gift-card liabilities, payroll funds, merchant settlement funds, or customer BTC with one another.

## 3. Minimum record shapes

### ledger_accounts

- account_id (opaque UUID)
- owner_type (customer | platform | provider | suspense)
- owner_id (nullable for system accounts)
- asset_code (USD | BTC | other ISO currency)
- unit_scale (USD=2; BTC base unit=sat)
- account_class
- status
- created_at

Unique: owner_type + owner_id + asset_code + account_class.

### journal_transactions

- transaction_id
- transaction_type
- lifecycle_status
- idempotency_scope
- idempotency_key
- actor_subject
- authorization_decision_id
- correlation_id
- source_system
- external_reference
- policy_version
- created_at
- posted_at
- reversal_of_transaction_id (nullable)

Unique: idempotency_scope + idempotency_key. External provider event IDs also unique by provider.

### journal_entries

- entry_id
- transaction_id
- account_id
- asset_code
- signed_amount_integer
- created_at

For every posted transaction and each asset: sum(signed_amount_integer) = 0. Enforce with transactional application logic plus database constraints/verification; never rely on client-side checks.

### payment_intents

- payment_id
- customer_id
- wallet_id
- direction (inbound | outbound)
- network (testnet for MVP)
- payment_method (lightning | onchain)
- amount_sats
- max_fee_sats
- actual_fee_sats (nullable until known)
- destination_digest (never log full secret-bearing invoice unnecessarily)
- quote_id (nullable)
- status
- idempotency_key
- created_at / expires_at / submitted_at / settled_at
- external_payment_reference
- failure_code (safe normalized code)

### quotes

- quote_id
- base_asset
- quote_asset
- base_amount_integer
- quote_amount_integer
- rate_numerator / rate_denominator (or fixed-precision decimal string)
- source
- quoted_at / expires_at
- fee_amount_integer
- spread_amount_integer
- rounding_rule
- accepted_at
- accepted_payload_digest

### provider_events

- provider
- external_event_id
- event_type
- signature_valid
- received_at
- processed_at
- payload_digest
- processing_result

Unique: provider + external_event_id.

### audit_events

- event_id
- actor_subject
- action
- target_type / target_id
- authorization_decision_id
- result
- reason_code
- correlation_id
- policy_version
- before_digest / after_digest
- created_at

Never store bearer tokens, seed phrases, private keys, recovery codes, full card numbers, or raw KYC documents in application logs or this general audit table.

## 4. Custody modes and boundaries

### MVP

- Non-custodial testnet wallet only.
- Key generation and signing remain in the wallet SDK/device boundary.
- Server may receive public wallet descriptors and payment metadata only.
- No production customer funds; no mainnet endpoint or key material.
- Network selection is pinned by server policy and compiled configuration, not user-supplied API fields.

### Future progressive custody

Managed custody, collaborative custody and full self-custody are distinct legal, operational and cryptographic products. They require separate ADRs, contracts, key ceremonies, HSM/MPC design, recovery threat model, proof-of-reserves/liability approach where applicable, insurance analysis, incident response, vendor exit plan, and independent audit. A one-tap UI cannot substitute for a safe key migration.

## 5. Lightning and on-chain adapter contract

- Adapter exposes createInvoice, decodeInvoice, payInvoice, lookupPayment, getNodeInfo, and networkIdentity.
- Startup refuses to run unless network identity is exactly the configured testnet.
- Validate invoice network, amount, expiry, payment hash, route/fee limits, and payment state.
- Never automatically retry a payment with ambiguous submission outcome; reconcile by payment hash/provider reference.
- Keep channel liquidity and routing errors distinct from insufficient user balance.
- Store payment preimage only if strictly necessary and protected; never emit it to logs or AI context.
- On-chain flow uses descriptor-based wallet handling and explicit confirmation policy; do not assume Lightning finality rules apply to on-chain transactions.

## 6. Transaction confirmation and AI boundary

Before a payment, display and bind:
- exact amount and asset;
- exact recipient/destination fingerprint;
- network;
- maximum and expected fee;
- exchange rate/spread if conversion is involved;
- quote expiry;
- irreversible-payment warning.

The confirmation token is single-use, short-lived, server-validated, and bound to a digest of the complete payment payload. Any change invalidates confirmation.

AI may summarize and propose; it cannot sign, possess keys, silently change recipients, or execute payments without a fresh user action. The user must confirm on a trusted UI surface.

## 7. Security controls and test cases

- AuthN: issuer, audience, signature, expiry, revocation/session state.
- AuthZ: SAAAE default-deny; resource ownership, jurisdiction, limits, risk state, and action-specific permission.
- Device: passkeys/biometrics, secure storage, jailbreak/root posture as risk signal, session revocation.
- API: schema allowlists, request limits, rate limits, replay protection, CSRF/origin controls where applicable.
- Provider: webhook signature and timestamp validation, unique event IDs, retry-safe event processing.
- Ledger: concurrent spend, idempotency replay, atomic rollback, per-asset balancing, reversal, reconciliation.
- Custody: key export/import boundaries, backup restore, device loss, compromise, rotation, provider outage and vendor exit.
- AI: prompt injection, tool allowlist, approval binding, amount/recipient substitution, sensitive data minimization.
- Supply chain: dependency lock, SAST, SCA, SBOM, signed build provenance, secret scanning and independent review.

Required negative tests:
- unauthenticated, wrong-owner, wrong-tenant, revoked and expired session;
- missing/denied SAAAE policy;
- duplicate idempotency key and replayed provider webhook;
- concurrent sends that would overdraw;
- network mismatch (mainnet invoice/address against testnet build);
- invoice expiry, invalid signature, amount mismatch, fee above approved cap;
- provider timeout after submission and reconciliation recovery;
- AI changes destination/amount after user confirmation;
- key/seed phrase appears in logs, telemetry, crash report, analytics or model input;
- reversal attempts to mutate a posted journal entry.

## 8. Unresolved architecture decisions

No selection is made here for LDK vs Breez SDK vs LND/CLN, Lightning Service Provider, custody provider, exchange, fiat sponsor bank, card issuer, price oracle, or primary transactional database. A documented proof-of-concept and vendor/legal/security comparison is required before selection. Do not treat a named product in an earlier brainstorm as a contracted or approved dependency.
