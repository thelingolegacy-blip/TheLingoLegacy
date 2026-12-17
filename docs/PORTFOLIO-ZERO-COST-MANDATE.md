# THE LINGO LEGACY — Portfolio Zero-Cost Ownership & Development Mandate

**Status:** Proposed for owner review; not yet merged or ratified.
**Scope:** Every current and future THE LINGO LEGACY department, product, studio, website, application, service and internal platform.
**Brand rule:** Use canonical star-free LINGO naming in product, interface, logo and promotional surfaces.

## Governing principle

LINGO's intellectual property and development direction remain under LINGO's control. The default target for creating, building, testing, documenting, maintaining and improving LINGO-owned software is **$0 incremental recurring spend**.

Prioritize free/open-source software, local execution, self-hosting, portable formats and reuse of already-approved resources. This does not mean third-party hosting, bandwidth, domains, app-store accounts, payment processing, AI inference, hardware or commercial licenses are inherently free.

## Portfolio coverage

This mandate applies to the parent portfolio and corporate operations; LINGO WARP, LINGOforge, LINGOtrace and LINGOcloud; LINGO ID, SAAAE, Nexus, Shield and verification; LINGOzap, LINGOslots, LINGOarcade and every game; LINGOlibrary, Kotton's Code and education; LINGOmedia, Rise of Zavione and LINGO Studios; LINGOworld and AI/community products; LINGOlane, Loyalty Lane Apparel, Laundry-Cycle, commerce and loyalty; LINGO LIFE, MR. LINGO, devices and TV; finance, ledger, analytics, marketing, support, rights, compliance and administration; and every future product or department.

## Mandatory spend controls

1. $0 is the default development and test budget.
2. No subscription, paid API, cloud resource, usage-based service, commercial license, app-store fee, domain renewal or hardware purchase may be initiated or expanded without explicit owner approval for the exact purpose and maximum amount.
3. A paid trial, promotional credit or introductory allowance must never be represented as permanently free.
4. Before using a free tier, verify account eligibility, region, duration, limits, overage behavior, billing-plan consequences and teardown.
5. Do not enter payment credentials, upgrade an account, activate a billable feature or accept paid terms as a side effect of setup.
6. Preserve the standing $25/month ceiling as a hard planning constraint, not spending authority. Preferred approved spend remains $0.
7. Apply budgets, alerts, quotas, resource policies and teardown controls wherever supported before any separately approved paid use.
8. If a task cannot be completed at $0, stop at the last safe point, document the blocker and present alternatives. Do not silently spend.

## Preferred technology order

Choose, subject to security and maintainability: (1) existing LINGO-owned approved capability; (2) local/offline execution; (3) free/open-source software with compatible license; (4) self-hosting on existing approved hardware; (5) provider free tier with verified eligibility and no-charge guardrails; (6) paid managed service only after separate explicit approval.

Open source does not mean free hosting, support, compute, data transfer or commercial licensing. Review each dependency's license, maintenance and security posture.

## Portfolio architecture requirements

- LINGO WARP coordinates priorities and department work.
- LINGOforge is the canonical LINGO-controlled engineering, worker admission, build, test, automation and release execution authority.
- LINGOtrace captures telemetry, audit events, evidence, tracing and incident reconstruction.
- LINGOcloud provides governed infrastructure capabilities under LINGOforge policy.
- GitHub is source control and review; a GitHub runner, hosted job or workflow badge alone is not proof of trusted LINGOforge execution.
- Product data remains environment-separated and governed by LINGO ID/SAAAE.
- Artifacts must be portable, checksummed and traceable to exact source, runtime and execution.
- Keep local/test, preview, staging and production separate. Promote immutable artifacts; do not rebuild during promotion.

If existing repository contracts conflict with this model, record an architecture decision and reconcile contracts before changing gate authority. Do not silently weaken a gate.

## Cost classification

| Classification | Meaning |
|---|---|
| FREE-LOCAL | No incremental provider charge for local use; hardware and power remain real-world costs. |
| FREE-OSS | Software license permits intended use at no license charge; hosting and support are separate. |
| FREE-TIER-LIMITED | Free only within explicit account, region, time and usage limits. |
| EXISTING-APPROVED | Already provisioned and authorized; current bill and renewal still require verification. |
| PAID-APPROVAL-REQUIRED | Recurring, metered, one-time, overage or commercial charge. |
| UNKNOWN-BLOCKED | Price, entitlement, account eligibility, license or usage cannot be verified. |

Never classify UNKNOWN-BLOCKED as FREE.

## Required department evidence

Each department must maintain a product/service inventory; accountable owner; software bill of materials and license inventory; infrastructure/external-service dependency map; cost classification and verified source; build/test commands and expected results; test execution record with exact commit, toolchain, timestamps and logs; artifact checksums and provenance; security, privacy, accessibility and recovery checks; blockers and next safe action; and independent acceptance before production or customer-facing release.

## No false completion

A document, scaffold, source commit, successful local check, preview, CI badge or free-tier advertisement does not prove a system is built, tested, established, secure or production-ready.

Allowed implementation states: NOT-INVENTORIED, INVENTORIED, DESIGNED, IMPLEMENTED, TESTED-PASS, TESTED-FAIL, ACCEPTED, ESTABLISHED-NONPRODUCTION, PRODUCTION-AUTHORIZED, BLOCKED / UNKNOWN. A state change requires linked, inspectable evidence. Production authorization remains a separate human decision.

## Ratification and change control

This file is proposed for owner review. Merge, publication as binding portfolio policy, and resulting spending or infrastructure changes remain separate decisions. Changes must be reviewed, versioned and auditable.
