# THE LINGO LEGACY — Portfolio Bill of Materials

**Snapshot:** 2026-12-16
**Status:** Initial architecture-derived inventory; incomplete pending repository, provider, license and account reconciliation.
**Cost target:** $0 incremental development spend. No paid resource is authorized by this register.

## Cost and evidence rules

This is a software, service, infrastructure and operational bill of materials, not a claim that every item is installed or free. Confirm prices against the exact account, region, plan, usage and license. Missing facts are UNKNOWN-BLOCKED.

| ID | Component | Scope | Cost posture | Evidence/status |
|---|---|---|---|---|
| BOM-001 | LINGO WARP | Portfolio orchestration | FREE-LOCAL / FREE-OSS | Architecture baseline; runtime unverified |
| BOM-002 | LINGOforge | Build, test, worker admission, release execution | FREE-OSS / FREE-LOCAL | Repository and CLI source exist; trusted worker execution unverified |
| BOM-003 | LINGOtrace | Telemetry, tracing, audit, evidence | FREE-OSS / FREE-LOCAL | Required capability; implementation/retention unverified |
| BOM-004 | LINGOcloud | Governed infrastructure | FREE-OSS-first | Architecture capability; resources and costs unverified |
| BOM-005 | GitHub repositories | Source control, review, issues, PRs | EXISTING-APPROVED / UNKNOWN-BLOCKED | Connected repositories observed; billing/entitlements unverified |
| BOM-006 | GitHub Actions | Source event/metadata integration | FREE-TIER-LIMITED / UNKNOWN-BLOCKED | Historical startup failures; not Forge execution authority |
| BOM-007 | Local Linux and Docker | Reproducible local/test execution | FREE-OSS | Available hardware and host setup not inspected |
| BOM-008 | Node.js / npm | Web and CLI toolchain | FREE-OSS | package.json requires Node >=20; exact runtime/lockfile validation pending |
| BOM-009 | Flutter / Dart | iOS, Android and cross-platform clients | FREE-OSS | Historical stack; installed toolchain/device builds unverified |
| BOM-010 | Next.js / React / TypeScript / OpenNext | Web applications | FREE-OSS | Canonical core README architecture; per-app inventory pending |
| BOM-011 | Cloudflare Workers / Pages | Edge runtime and delivery | FREE-TIER-LIMITED / UNKNOWN-BLOCKED | Existing resources reported; current usage, entitlements and charges unverified |
| BOM-012 | Cloudflare D1 | Product databases | FREE-TIER-LIMITED / UNKNOWN-BLOCKED | Seven DBs in prior inventory; schemas and bindings need reconciliation |
| BOM-013 | Cloudflare R2 | Object/evidence storage | UNKNOWN-BLOCKED | Prior entitlement request returned HTTP 403/code 10042; do not enable without approval |
| BOM-014 | Supabase PostgreSQL | Relational product data | FREE-TIER-LIMITED / UNKNOWN-BLOCKED | Project reported ACTIVE_HEALTHY; migration/table query timed out |
| BOM-015 | Firebase Authentication | Product authentication | FREE-TIER-LIMITED / UNKNOWN-BLOCKED | Accepted architecture baseline; settings, quotas and security rules need verification |
| BOM-016 | Stripe | Payments, subscriptions, refunds | PAID-APPROVAL-REQUIRED | Test mode only; live processing fees apply; live activation not authorized |
| BOM-017 | AWS EC2 | Candidate isolated execution host | PAID-APPROVAL-REQUIRED / FREE-TIER-LIMITED | Terraform scaffold only; no host provisioned or approved |
| BOM-018 | AWS CodeBuild | Possible ephemeral compute substrate | FREE-TIER-LIMITED / UNKNOWN-BLOCKED | Candidate only; account eligibility and Forge control integration unverified |
| BOM-019 | AWS ECS / Fargate / Batch | Optional container execution | PAID-APPROVAL-REQUIRED / FREE-TIER-LIMITED | Alternatives only; no deployment or cost approval |
| BOM-020 | AWS S3 / ECR / KMS / CloudWatch / CloudTrail | Artifact, image, key, logs and audit | PAID-APPROVAL-REQUIRED / FREE-TIER-LIMITED | Candidate components only; no resources established |
| BOM-021 | Open-source AI models / local inference | AI and agent workloads | FREE-OSS / FREE-LOCAL | Model license, hardware requirements and quality tests must be evaluated per model |
| BOM-022 | Playwright / Node test runner | Web and automation tests | FREE-OSS | package.json scripts present; current execution evidence not supplied |
| BOM-023 | SBOM / vulnerability scanning | Dependency/supply-chain security | FREE-OSS-first | Required control; scanner and evidence pipeline need verification |
| BOM-024 | App stores / device distribution | iOS and Android publication | PAID-APPROVAL-REQUIRED | Developer account fees/platform terms may apply; local builds are separate |
| BOM-025 | Domains / DNS / email | Public portfolio presence | EXISTING-APPROVED / PAID-APPROVAL-REQUIRED | Ownership, renewal and billing must be reconciled per domain/account |
| BOM-026 | B12 website builder | Approved marketing sites | UNKNOWN-BLOCKED | README describes role; account entitlement and site inventory not verified |
| BOM-027 | Media/design/creative software | LINGO Studios and media | FREE-OSS-first | Inventory and commercial-use license review pending |
| BOM-028 | Analytics/monitoring/support vendors | Portfolio operations | FREE-OSS-first | Avoid duplicate paid SaaS; current accounts and usage need audit |

## Product and department coverage

Coverage groups, not claims of implementation: corporate/portfolio command; platform engineering; identity and security; web and mobile; games; education and publishing; media and studios; world and AI products; commerce and loyalty; finance and payments; business operations; TV/device surfaces; and future products. All inherit this BOM and zero-cost mandate.

## AWS-specific note

AWS documentation currently describes up to $200 in credits for eligible new customers, with a Free account plan lasting up to six months or until credits are exhausted. Eligibility excludes existing/prior AWS customers in relevant circumstances. Free-plan resources can be suspended after expiry unless upgraded. Credits are temporary, not a permanent $0 hosting guarantee.

Sources:
- https://aws.amazon.com/free/free-tier-faqs/
- https://docs.aws.amazon.com/us_en/awsaccountbilling/latest/aboutv2/free-tier.html

Do not create or upgrade an AWS account, activate paid features, provision EC2/ECS/Fargate, enable R2, create NAT gateways or purchase storage merely to satisfy this BOM. Use account-specific read-only inventory first and obtain separate approval before any charge.

## Required completion fields

For each item, append vendor/product/exact SKU or plan; account owner and non-secret account identifier; region/environment; entitlement and renewal date; unit price, allowance, overage and tax treatment; monthly measured usage and estimated monthly cost; license/version and commercial-use compatibility; data classification/retention; owner/status/evidence/last-verified timestamp; and replacement/exit path.

## Current conclusion

The $0 development posture is a target and control policy, not proof of zero operating cost. Hosting, domains, app-store programs, payment processing, hardware, bandwidth and AI inference may still incur charges. Until account bills and entitlements are inspected, total monthly portfolio spend is **UNKNOWN — NOT VERIFIED**, not $0.
