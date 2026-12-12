# THE LINGO LEGACY — Master Website, Commerce & Infrastructure Plan

Checkpoint: #612  
Inspection date: 2026-11-28  
Decision: B12 + Stripe + Cloudflare + GitHub form the target customer-facing and commerce architecture; DigitalOcean remains an optional isolated backend pilot.  
Release posture: planning and documentation only. No production mutation, live payment activation, infrastructure provisioning, DNS cutover, migration, or merge is authorized here.

## 1. Target architecture

| Layer | System of responsibility | Boundary |
|---|---|---|
| Portfolio marketing websites | B12 | Primary builder for approved public business sites, campaign pages, lead capture and editorial information. B12 hosts/edits these sites. Do not assume it is the app runtime or supports custom checkout/API embedding until tested. |
| Product applications | Existing Next.js + Cloudflare Workers/OpenNext | Keep authenticated products, accounts, games, wallets, dashboards and custom APIs here unless a separately approved migration proves otherwise. |
| Payments | Stripe | Hosted Checkout/payment links, subscriptions, refunds, Connect and invoicing only as required. Stripe is not the LINGO ledger or authorization authority. |
| Edge, DNS and delivery | Cloudflare | Retain production zone, Workers, Pages, routes and security. No DNS/route changes in this plan. |
| Source and release evidence | GitHub | Canonical repositories, PRs, commit-bound checks, artifacts and review records. |
| Optional compute | DigitalOcean | Isolated non-production workloads only after account-side Terraform plan, security and cost review, and separate apply approval. |
| Identity and authorization | LINGO ID + SAAAE | Server-side identity validation, default-deny RBAC/ABAC, approval records and audit enforcement. |
| Financial records | LINGO-owned ledger/services | Double-entry ledger and server-authoritative balances. Stripe events reconcile into LINGO records; browser state is never authoritative. |

## 2. Website and product routing

- Use B12 for public business/marketing sites, campaigns, lead capture and editorial information where its hosted-site model fits.
- Keep authenticated workflows, games, member accounts, wallets, dashboards and custom APIs in the existing Next.js + Cloudflare application.
- B12 sites may link to Cloudflare-hosted apps or Stripe-hosted Checkout. Verify B12's actual supported integration surface before promising embedded or direct checkout.
- Do not create one B12 site per brand by default. Consolidate shared corporate content; create separate brand sites only where audience, conversion path and ownership justify them.
- Preserve current canonical portfolio taxonomy; superseded names remain historical archive labels only.

## 3. Stripe integration contract

1. Begin in test mode and confirm the intended Stripe account and mode before account-specific work.
2. Keep secret keys server-side in managed secrets. Never place them in B12 page code, browser bundles, Git, Terraform state or CI logs.
3. Create Checkout sessions from a trusted LINGO server endpoint. Validate product, price, currency, customer, entitlement and return URL server-side.
4. Verify webhook signatures against the raw request body; reject invalid signatures.
5. Persist event IDs and enforce idempotency; handle retries, duplicates, replay and out-of-order delivery.
6. Grant entitlements only after verified server-side events and business rules, never from a browser redirect.
7. Implement refunds, disputes, cancellations, subscription changes and failed-payment handling.
8. Reconcile charges, refunds, fees, payouts and connected-account activity against the LINGO ledger; never combine currencies.
9. Use Connect only for a confirmed marketplace case with merchant onboarding, KYC, liability, fees, payouts and tax decisions.
10. No live charges, payouts, merchant onboarding or production webhook changes until test evidence and separate written authorization are accepted.

## 4. Security and governance

- Enforce SAAAE at every protected server action and data-access path: default deny, server-derived identity, RBAC + ABAC, explicit approvals and immutable audit records.
- Minimize personal data shared with B12 and Stripe. Define ownership, retention, deletion, consent, processor terms and incident responsibilities before launch.
- Use short-lived, narrowly scoped tokens for cross-platform handoffs. Never trust client-supplied role, price, balance, entitlement or payment status.
- Separate staging and production accounts, keys, webhooks, databases and domains.
- Apply least privilege, rate limits, abuse controls, redacted logs and tested alert routes.
- That’s My Lingo remains preview-only virtual-credit play: no wagering, cash-out or prize redemption.

## 5. Delivery waves and acceptance

| Wave | Work | Required evidence |
|---|---|---|
| 0 — Inventory | Inventory B12 sites, Stripe accounts/modes/products, Cloudflare routes, GitHub repositories, Firebase environments and application surfaces. | Owner-approved inventory, environment map and data-flow diagram. |
| 1 — B12 | Portfolio information architecture, shared content standards, accessible templates, lead forms and app handoff links. | B12 preview/published review, domain ownership, accessibility, privacy and form-delivery tests. |
| 2 — Stripe test | Server-created Checkout and signed webhook processing in non-production. | Signature, idempotency, retry, replay, refund, subscription and reconciliation tests. |
| 3 — Shared controls | LINGO ID, SAAAE, approvals, audit, ledger and entitlements. | Negative authorization tests, audit evidence, double-entry reconciliation and server-authoritative state. |
| 4 — Product pilots | One low-risk commerce journey (e.g. Loyalty Lane) and one authenticated surface. | End-to-end staging evidence, support/refund runbook, monitoring and rollback. |
| 5 — Portfolio rollout | Extend only proven reusable patterns across approved products. | Per-product scope, owner, test report, accessibility/privacy/security review and release authority. |
| 6 — Optional DO | Validate Terraform and decide whether dedicated compute is needed. | Account-side plan, exact cost, security review, restore test, runner identity/job/log/artifact evidence and separate approval. |

## 6. DigitalOcean pilot inspection

Related draft PR: https://github.com/thelingolegacy-blip/TheLingoLegacy/pull/681

- PR #681 is open, draft, targets main and is not merged.
- Head branch: feat/digitalocean-sovereign-platform-2026-11-28.
- Inspected head SHA: 0bd4bd0e46d3ddda52a075e5a8f72be4040e5576.
- Ten additive pilot files are present. Estimated baseline is $48.95/month, leaving $26.05 under the $75/month ceiling. This is a published-price estimate, not an account quote.
- Managed PostgreSQL and Spaces are disabled by default and require explicit variables.
- The actual account-side Terraform plan has not been generated. Terraform fmt/init/validate have not been independently verified in this inspection.
- Latest inspected PR workflow run 46184234160 concluded startup_failure; its job list was empty. The combined-status response contained no checks.
- No DigitalOcean token was used and no resources were provisioned.
- Before apply: verify MFA and scoped token, supply public SSH key and operator IPv4 /32, generate/review exact plan, inspect resources/firewall/lifecycle, confirm account cost <= $75, record plan hash, and obtain separate apply approval.

## 7. Final inspection findings

| Area | Finding | Status |
|---|---|---|
| Core GitHub repository | Exists; default branch main; administrative access available. | VERIFIED — metadata only |
| Web repository | Exists; private; README specifies Next.js + Cloudflare Workers/OpenNext. | VERIFIED — metadata/docs only |
| DigitalOcean PR #681 | Open, draft, unmerged; additive isolated pilot. | VERIFIED — keep draft |
| DigitalOcean CI | Latest inspected run failed before jobs started; zero jobs. | BLOCKED |
| Terraform plan | No account-side plan; no validation evidence in this inspection. | NOT VERIFIED |
| DigitalOcean account/security | No token or account controls inspected. | NOT VERIFIED |
| B12 site inventory | No connected B12 site list or generated site inspected. | NOT VERIFIED |
| B12-to-app handoff | Architecture specified; actual domain/form/handoff not tested. | NOT IMPLEMENTED / NOT VERIFIED |
| Stripe account/mode | No account selected or account configuration inspected. | NOT VERIFIED |
| Stripe code/tests | Integration contract documented; no implementation/test evidence inspected. | NOT IMPLEMENTED / NOT VERIFIED |
| Cloudflare production | Existing edge retained by design; no live zone/route probe performed. | NOT RE-VERIFIED |
| SAAAE / ledger | Requirements documented; enforcement/reconciliation evidence not inspected. | NOT VERIFIED |
| Portfolio taxonomy | Core root README contains legacy names and older release-gate wording that conflict with current portfolio taxonomy and checkpoint direction. | RECONCILIATION REQUIRED |

## 8. Required corrective actions

1. Reconcile the Core root README and active manifests with canonical portfolio names and current release-gate authority. Keep superseded names only in a clearly marked archive.
2. Inventory B12 sites/domains; choose the corporate hub and justified brand sites; validate domain ownership and supported integrations.
3. Select the intended Stripe account and confirm test mode; inventory products/prices and webhook endpoints before changes.
4. Implement and independently test server-side Stripe checkout, webhook and LINGO ledger integration in staging.
5. Repair GitHub Actions startup failure and obtain a real nonzero job execution with logs and artifact checksums.
6. Run Terraform fmt/init/validate and generate the exact DigitalOcean account-side plan; review cost and network exposure before any apply.
7. Produce commit-bound evidence for SAAAE, privacy, accessibility, backup/restore, monitoring, rollback and end-to-end product acceptance.

## 9. Release decision

**Architecture decision: ACCEPTED AS THE MASTER TARGET.**  
**Implementation completion: NOT YET ACCEPTED.**  
**Production promotion: BLOCKED / NOT AUTHORIZED BY THIS PLAN.**

Apply the governing rule: launch only what is safe; complete unfinished work; improve what is touched; protect what already works. The evidence chain remains:

SOURCE → EXECUTION EVIDENCE → VERIFICATION → ACCEPTANCE → AUTHORITY → PROMOTION

No plan, source file, preview or successful build alone proves production readiness.
