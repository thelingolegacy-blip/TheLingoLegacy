# LINGOzap — Implementation Roadmap v1

**Baseline:** 2026-12-12  
**Delivery posture:** Existing-platform integration; testnet-only; no real funds  
**Governing sequence:** Preserve → Repair → Verify → Accept → Authorize → Release

## Workstream A — Repair and verification foundation

- Keep Web PR #72 draft until its source checks, full test chain, type-check, lint, Next build, OpenNext build and isolated preview checks have real exact-head evidence.
- Resolve Core GitHub Actions startup admission issue #777 through repository/organization administration. Do not weaken required checks or enable quarantined self-hosted runners as a workaround.
- Require zero-secret, read-only, GitHub-hosted smoke job as the first admission proof.

**Exit:** Hosted jobs start, execute steps, produce inspectable logs and retained artifacts; independent reviewer accepts the exact commit.

## Workstream B — Money domain kernel

- Add pure integer-only asset amount primitives and per-asset journal invariants.
- Use USD minor units and BTC satoshis; reject floating point, exponent notation, excessive precision and unsafe integers.
- Model FX as linked, separately balanced asset legs; never net USD cents against sats.
- Add deterministic property/boundary tests before any storage or network adapter.

**Exit:** Unit tests pass on exact branch head and are independently reviewed.

## Workstream C — Ledger authority and persistence

- Inventory current D1, Firebase/Firestore, Supabase and other transactional stores, ownership, environments, backups, consistency guarantees, residency and restore drills.
- Approve exactly one authoritative transactional ledger store through an ADR.
- Implement append-only journal, per-asset balancing, atomic idempotency record, audit outbox, unique provider event IDs, concurrency-safe available-balance checks and reversal/adjustment transactions.
- Keep projections rebuildable and never accept client-provided balances as authority.

**Exit:** Store ADR accepted; migration/rollback tested in isolated non-production environment; concurrency and replay tests pass.

## Workstream D — Identity and policy integration

- Reuse existing LINGO ID identity and existing server-side token verification where compatible.
- Add SAAAE default-deny authorization per action, resource, subject, entitlement, jurisdiction and risk state.
- Bind every mutation to actor subject, authorization decision, idempotency key, correlation ID and policy version.
- Do not treat Firebase UID or client claims as authorization.

**Exit:** Negative tests for unauthenticated, expired, revoked, wrong-owner, wrong-tenant and denied-policy requests pass.

## Workstream E — Testnet wallet and Lightning

- Compare supported testnet SDKs and node/LSP sandbox options; document license, threat model, signing boundary, network pinning, webhook validation, limits, failure modes and vendor exit.
- Select provider only after independent security and architecture review.
- Enforce Bitcoin testnet at server policy and build configuration; reject mainnet invoice/address/network identity.
- Implement invoice create/decode, payment intent, lookup, status transitions, fee caps, webhook replay protection and reconciliation.
- Never automatically retry an ambiguous submitted payment; reconcile by payment hash/provider reference.

**Exit:** Testnet-only end-to-end fixtures and sandbox flows pass; no mainnet or customer funds.

## Workstream F — Web, mobile and platform integration

- Keep Web `/lingozap` separate from Universal Legacy Wallet `/wallet`.
- Integrate Web and existing Flutter clients to the same approved isolated API and LINGO ID session.
- Preserve existing Flutter application and reconcile prior mobile branches before adding feature code.
- Android: verify Gradle wrapper provenance, compile, debug artifact, emulator/device QA; keep release signing separate.
- iOS: generate a valid project with supported Flutter/Xcode tooling, compile/archive in approved environment, test simulator/device; no placeholder acceptance.
- LG webOS: schedule as a separate target with TV package, remote navigation, accessibility and device QA; no shared mobile binary assumption.

**Exit:** Separate platform build/test artifacts and product-owner acceptance for each target.

## Workstream G — Trust, compliance and release

- Complete threat model, privacy classification, abuse/fraud model, incident response, backup/restore, reconciliation and operational runbooks.
- Obtain independent accounting, security, legal/compliance and operational reviews.
- Future fiat rails, cards, bank transfers, managed custody and mainnet require named contracted partners, licensing/jurisdiction analysis, KYC/AML/sanctions controls, safeguarding/funds-flow design, consumer disclosures and separate written activation approval.

**Exit:** Independent reviews closed, evidence register complete, rollback proven, explicit owner release authorization recorded.

## Explicit exclusions from this roadmap

No production deployment, production DNS/Worker route changes, live payment provider activation, mainnet signing, fiat rail, card, customer deposits, customer-fund custody, production schema migration, new paid infrastructure, or release promotion is authorized by this roadmap.
