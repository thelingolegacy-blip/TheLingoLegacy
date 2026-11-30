# LOYALTY LANE CYCLE — Sandbox Implementation Plan

**Status:** Engineering specification / sandbox-only. Not a live financial product approval.
**Owner:** THE LINGO LEGACY
**Scope:** Reuse participating laundromats' existing machines, readers, and laundry cards.

## 1. Product truth

LOYALTY LANE CYCLE is a community-first rewards and laundry assistance application. It does not manufacture, replace, remotely operate, or control washers/dryers. The virtual washer/dryer is a customer-facing simulation and test harness.

A customer's existing laundromat card remains the physical credential used at the machine. The app can only load value to that card after the specific laundromat operator and card-system provider authorize a supported integration. Until then, card loading is a mock/sandbox adapter and must be labelled as simulated.

## 2. Separate balances and ledgers

Never combine these balance classes:

1. **Promotional L-Coins:** non-cash points earned through verified game activity, sponsored media, surveys, referrals, loyalty milestones, and scavenger hunts. Not wages, deposits, stored value, or a promise of cash.
2. **Funded Laundry Credits:** credits backed dollar-for-dollar by an identified sponsor, company community-assistance allocation, donation/grant, or approved merchant funding arrangement. Redeemable only for defined eligible laundry services or essentials.
3. **Payment and settlement ledger:** actual customer top-ups, payment processor events, refunds, fees, sponsor receipts, and merchant reimbursements.
4. **Payroll ledger:** actual wages and contractor payments for community jobs, maintained separately from promotional rewards.

A demo conversion rate (for example, 100 demo coins = $1 demo credit) is only a test fixture and must never be displayed as a real-world value promise.

## 3. Same-day test path

### Customer journey
1. Sign in with a test LINGO ID (or isolated demo identity).
2. Open the demo wallet and see separate Demo Coins and Demo Laundry Credits.
3. Complete simulated earn activities; each activity produces a uniquely identified, idempotent reward event.
4. Convert demo coins to demo laundry credits using an explicit confirmation and a recorded exchange rule.
5. Select a virtual washer/dryer cycle or an approved essentials item.
6. Confirm the simulated redemption; show a receipt, updated balances, and transaction history.
7. Show a clearly marked "Laundry card connection — partner integration pending" state. Do not accept or store full card numbers, PINs, CVVs, or magnetic-stripe data.

### Payment sandbox
- Stripe test mode only. No live charges, payouts, bank transfers, or stored-value promises.
- Treat customer-paid top-ups as a separate flow from earned promotional coins.
- Do not credit a wallet from a client-side success redirect. Credit only after verified server-side processor events and idempotent fulfillment.
- Do not enable production checkout in the Cloudflare Worker. The current `/api/create-checkout-session` endpoint intentionally returns `BILLING_DISABLED` / HTTP 410; retain that fail-closed behavior until a separately reviewed staging implementation exists.
- Apple Pay / Google Pay availability depends on the payment processor, domain/app setup, device, country, and merchant eligibility. A UI mock is not payment acceptance.

## 4. Provider-independent laundromat card adapter

Define a backend interface with operations equivalent to:
- `getCardBalance(partner, opaqueCardReference)`
- `requestAddValue(partner, opaqueCardReference, amount, currency, idempotencyKey)`
- `getLoadStatus(partner, providerTransactionId)`
- `voidOrReverseLoad(partner, providerTransactionId)` where the provider supports it.

Requirements:
- Use opaque provider card identifiers or token references; do not store PAN, track data, PIN, or CVV.
- Verify partner, location, card status, amount, available funded balance, and per-customer limits.
- Persist request, provider reference, status transitions, webhook/event evidence, and reconciliation result.
- Retry safely with idempotency; never double-load on timeouts.
- Keep a mock adapter for demos. Real adapter remains disabled until operator and provider authorization, sandbox credentials, technical documentation, and reconciliation procedure are documented.
- Existing card reader and machine remain operated by the laundromat.

## 5. Payment and card-issuing partner strategy

### Near-term: payment acceptance
Use a Stripe test-mode checkout/payment flow only after a staging implementation, webhook verification, and test evidence are available. The connected Stripe sandbox account currently reports that Issuing is not enabled. Stripe documentation says Issuing can be activated in a sandbox from the Dashboard, but live eligibility review is separate.

### Future branded debit/prepaid program
Evaluate SoFi Tech Solutions (formerly Galileo branding in some materials) as a full-stack card issuing/processing and program-management candidate. It advertises virtual and physical cards, digital wallet provisioning, and managed co-brand debit capabilities. This is a vendor candidate only; no LINGO agreement, sponsor-bank approval, program approval, or implementation access is established.

Do not assume a consumer reloadable prepaid/debit program can be launched instantly. Required diligence includes sponsor bank, card network, program terms, KYC/KYB, BSA/AML, sanctions, fraud, disputes, complaints, privacy, disclosures, funding/settlement, PCI scope, cardholder support, and legal review.

Stripe Issuing may be useful for an approved sandbox or commercial issuing use case, but it is not a substitute for selecting and approving a consumer debit/prepaid program structure. Do not create live cardholders or issue live cards without explicit program approval and customer authorization.

## 6. Security and accounting controls

- Server-side authorization and default-deny policy for all value-moving operations.
- Separate test and live secrets, accounts, webhook endpoints, and ledgers.
- Never trust client-supplied balances, reward totals, payment status, or provider load status.
- Enforce idempotency keys and unique event IDs.
- Maintain immutable audit records for earn, convert, fund, redeem, refund, reverse, and settle events.
- Apply velocity limits, duplicate-account checks, sponsor-ad validation, survey completion verification, and bot/fraud controls.
- No full payment-card data in application logs or databases.
- Reconcile processor events, funded reward liability, merchant credits, and settlement independently.
- Keep real employment wages outside the rewards wallet.

## 7. Test acceptance checklist

- [ ] Test identity can enter the isolated demo.
- [ ] Simulated earn events issue promotional demo coins exactly once.
- [ ] Conversion creates demo credits without representing them as real money.
- [ ] Virtual machine consumes only demo credits and produces a receipt.
- [ ] Ledger entries reconcile before and after redemption.
- [ ] Duplicate event and retry tests do not double-credit or double-redeem.
- [ ] Insufficient balance and invalid activity tests fail closed.
- [ ] Mock laundry-card adapter clearly identifies itself as simulated.
- [ ] No real card data, live payment, live issuing, or machine control is involved.
- [ ] Automated test execution evidence and browser/device QA are attached before acceptance.

## 8. Known blockers / evidence

- The Core Cloudflare Worker currently lists `laundry-cycle` as a platform module, but the inspected worker has no dedicated laundry-cycle API. Its checkout endpoint is intentionally disabled (HTTP 410).
- A read-only request to the connected Stripe sandbox Issuing API returned: "Your account is not set up to use Issuing." Dashboard sandbox activation is required before Issuing tests.
- SoFi Tech Solutions is a documented card-platform candidate, not a contracted LINGO provider.
- No laundromat card provider, operator agreement, API credential, or live card-load authorization has been established.
- The latest known Core CI runs are blocked by GitHub Actions `startup_failure`; no tests should be claimed as passing until jobs actually execute.

## 9. Release policy

This work is sandbox-only and must proceed on a feature branch through review. Keep production PROTECTED HOLD. Do not merge, deploy, enable live billing, rotate secrets, change production DNS, migrate production data, or activate a real card program without the required explicit authorization and verified acceptance evidence.
