# Portfolio Plan Crosswalk, Gap Analysis and Decision Register

**Parent:** #694  
**Companion:** PORTFOLIO-MASTER-PLAN-2026-11.md  
**Rule:** reconcile existing work; do not create competing authorities.

## 1. Existing plan crosswalk

| Domain | Existing authority / evidence | Current planning posture | Consolidation action |
|---|---|---|---|
| Enterprise execution / recovery | #612, #517, #480, #575, #625 | Multiple active master-level trackers | #612 remains execution work order; #517 control tower; #480 gap register. Link, do not clone checklists. |
| Core platform | #597–#601; PRs #594, #596 | Eight-wave plan; implementation and hosted CI unverified | Preserve Core V2 roadmap as platform delivery lane; validate overlap with current runtime before migration. |
| Portfolio registry / directory | PRs #511, #602, #638, #640; #585 | Several overlapping registries and directory proposals | One canonical registry schema and one accepted owner; classify 14-realm/20-entity/22-module inventories as different entity types, not competing counts. |
| Games World | #692 / PR #693; #651; #676 / #675 | Comprehensive spec; PR #693 is draft/unmerged | Retain Games World charter as domain authority; add game-by-game source and evidence inventory before implementation claims. |
| askLINGO | PRs #644/#645; #677; #657; #646/#647 | 24 architecture docs and 17 workstreams; facade remains disabled | Preserve v2 modules/tests; complete staging provider, policy, evaluation and security gates before enabling any facade. |
| Loyalty Lane Cycle | #604, #649, #690; PR #691; #546/#603 | Product and regional hub plans exist; provider access and live ops unverified | One Cycle product plan with regional subplans; distinguish hub targets from secured locations and simulation from machine control. |
| Loyalty Lane Apparel | #650 | Browse-only preview; Shopify API access reported unavailable | Keep Apparel storefront distinct from Cycle; complete supplier/SKU/stock/pricing and merchant integration readiness. |
| Kotton's Code | #652; #476; library plan | Studio and family preview exist; child-facing release not accepted | Maintain separate creator pipeline, IP canon, family experience and child privacy/safeguarding gates. |
| Media / creator | #677; PR #686; PR #572; Studio/EMS work | Creator/media integration proposals and partial prototypes | Separate creator tooling, content ownership, distribution and rights clearance; do not assume platform catalog rights. |
| Travel / campus / worldwide services | #638 and #677; LINGOworld registry | Domain concepts and architecture; provider/operating models not fully selected | Each service requires a product brief, operator, geography, provider contracts, service terms and legal/operational review. |
| Community / impact / donations | #677, #580, portfolio registry | Initiative and service proposals; legal/funding structures unresolved | Establish distinct nonprofit/for-profit/fiscal-sponsor and beneficiary records; no tax-deductible claims without verified status. |
| Studio / Enterprise Operations / EMS | #550–#552, #557, #562, #607/#608, #617 | Static/read-only prototypes and design artifacts; live integrations not connected | One control-plane experience: Main Hub, Resource Center, Release Center; 22 centers are responsibility taxonomy, not 22 separate applications. |
| Knowledge / intelligence | #566; PRs #562/#565; #569 | Architecture and isolated pilot; hosted execution and operational integration unverified | LKIS is knowledge service within shared platform; no second master control plane or duplicate registry. |
| Sovereign creation / IP ownership | #580; PR #569 | Charter proposed; operational status not proven | Integrate ownership, provenance, rights, consent and creator compensation into domain lifecycle. |
| Visual / UX | #680; PRs #640/#602/#548 | Portfolio restoration work open | One shared token/component system with product-specific brand expression; every control gets action/error/permission tests. |
| Infrastructure / security / SRE | #550, #575, #601, #507, #499, #470, #242 | Critical unresolved CI, identity, branch protection, route and operational gates | Keep production protected; perform read-only inventory, isolated fixes and independent verification in parallel. |
| Payments / commerce | #527, #457, #650, #690, #499 | Sandbox paths and merchant/provider gaps; live disabled | Separate customer checkout, digital entitlements, merchant settlement, gift-card stock, funded rewards and payroll. 
| Credit A&R Bank / Capital Intelligence | #694 / PR #695, D20 and approved 2026-11-30 architecture baseline | Existing 1–5 Gate is identified in the Credit A&R Bank app, but its source/project is unlocated; draft PR #698 adds a pure Loyalty Score/eligibility foundation; hosted CI is blocked, and current Core/D1 does not establish capital, grant, loan, A&R investment or Buy Credits lifecycle | Recover original app and preserve the 1–5 Gate; implement shared Loyalty, reputation, SAAAE and audit; keep grant, loan, A&R, internal allocation, virtual-credit and customer-payment ledgers separate; regulated activity requires authorized partners and counsel. |
| Legal / regulatory / rights | #677, #692, #580 and product-specific issues | Requirements cataloged; counsel/regulator/provider determinations outstanding | Create a jurisdiction/obligation matrix for each product before any regulated activity or public claims. |

## 2. Gap analysis

### Critical portfolio-level gaps
1. **Authority fragmentation:** multiple master plans and registries have overlapping names, entity counts and control-plane roles. Fix: one master registry; existing documents become domain plans or evidence sources.
2. **Source-to-runtime traceability:** repository, app, route, provider and deployed artifact mappings are incomplete or stale. Fix: source/runtime/provider ownership graph with exact IDs and freshness.
3. **Execution reliability:** Actions startup failures mean many CI workflows cannot produce hosted evidence. Fix: isolate GitHub-hosted runner recovery from product development; use deterministic local validation only as supplemental evidence.
4. **Identity and authorization:** identity provider/project mapping and cryptographic verifier remain unresolved in current issue records; client-side role claims are not authority. Fix: one identity contract and server-side SAAAE.
5. **Data architecture drift:** Firebase-primary, Supabase-primary and other database proposals coexist. Fix: explicit ADR; no parallel primary writes or migrations until approved.
6. **Control-plane overgrowth:** EMS, LECS, LKIS, Studio, Stack Engine, Control Tower and operations-center proposals risk duplicate registries and approval systems. Fix: one control-plane shell with bounded modules and shared records.
7. **Commercial readiness:** storefronts and reward experiences are ahead of supplier, merchant, inventory, tax, refund and fulfillment proof. Fix: catalog-only until merchant/stock/checkout paths are verified.
8. **Financial classification:** virtual coins, promotional credits, gift cards, merchant funds, payroll and potential gaming funds risk being conflated. Fix: separate ledgers, funding and reporting.
9. **Rights and safety:** music, books, images, likenesses, child content, games and public services need rights, consent, moderation and safety evidence.
10. **Platform claims:** iOS/Android/webOS/ThinQ and telecom/wearable compatibility must be demonstrated per surface; brand-wide claims are not acceptable.
11. **Operating capacity:** 22 centers and multiple divisions are proposed without verified named operators, staffing, SLAs or cost model. Fix: role-based ownership until actual assignments and funding exist.
12. **Measurement:** no single KPI dictionary across acquisition, activation, engagement, retention, revenue, service delivery and impact. Fix: define metrics and event contracts before dashboards.

### Proposed operating metrics
- Portfolio: % entities with canonical ID, owner role, source, current evidence and acceptance packet.
- Engineering: reproducible build rate, executed CI rate, escaped defects, rollback time, security finding age.
- Product: activation, first-value completion, weekly active users, retention, task success, crash-free sessions.
- Games: playable loop completion, session stability, verified score integrity, fairness and accessibility.
- Commerce: catalog completeness, inventory accuracy, checkout success, refund/dispute rate, fulfillment time and reconciliation variance.
- Loyalty Cycle: verified hub coverage, machine telemetry freshness, cycle completion accuracy, funded reward liability and merchant reconciliation.
- askLINGO: grounded answer rate, citation fidelity, refusal/safety quality, task success, latency and cost per successful task.
- Media/library: rights completeness, production cycle time, accessibility completion and distribution status.
- Operations: incident detection/response, restore test success, evidence freshness and support SLA attainment.
- Community/impact: eligible reach, service completion, consent quality, outcomes and funding accountability.

No numeric target is set until baseline data, cost and capacity are measured.

## 3. Architecture decision register

| ADR | Decision required | Recommended default | Evidence required before closure |
|---|---|---|---|
| ADR-001 | Canonical portfolio registry | One GitHub-owned schema and registry; directories and Studio views consume it | Compare PR #511, #585, #602, #638, #640; validate schema and consumers |
| ADR-002 | Master control-plane boundaries | One EMS/Enterprise Operations shell; Main Hub, Resource Center, Release Center, LKIS and Studio as bounded modules | Map #550–#552, #566, #580, #607, #617; eliminate duplicate records and write paths |
| ADR-003 | Primary data/identity platform | **ACCEPTED 2026-12-06:** Firebase Authentication is the sole identity provider; Supabase PostgreSQL is the primary application database for new/migrated data; no dual-primary writes | Verify Firebase staging project/config; restore Supabase DB inspection access; inspect schema/migrations/RLS/backups; validate Firebase JWT integration; test RLS and tenant isolation; approve migration/rollback before production |
| ADR-004 | Public website vs app runtime | Cloudflare remains intended product runtime/edge; marketing builder can be separate only if domain, content and handoff are proven | Reconcile Core README B12 proposal with Cloudflare-first architecture and actual site inventory |
| ADR-005 | Source repository topology | Core main is portfolio source of truth; Web and Enterprise remain bounded repos with explicit ownership and sync contracts | Inventory actual paths, deployment workflows, duplicated files and release coupling |
| ADR-006 | Payment provider | Keep live payments disabled; use provider-neutral adapter and sandbox-only implementation | Merchant identity, account capabilities, supported use, fees, webhook, refunds, tax, ledger and counsel |
| ADR-007 | Commerce catalog authority | One product/SKU source per merchant with mirrored read models | Shopify access recovery, SKU/variant/stock ownership, price and fulfillment proof |
| ADR-008 | LINGO ID identity authority | One canonical token/claims/session contract; providers are adapters, not competing identities | Issuer, audience, key rotation, revocation, MFA, recovery, data ownership and migration |
| ADR-009 | AI provider/model routing | Provider-neutral adapters, per-task evaluations and data/cost controls | Model tests, terms, retention, data residency, safety, availability and budget |
| ADR-010 | Gift-card and rewards sourcing | Inventory-backed reward catalog; no self-owned consumer card assumed as business stock | Supplier agreement, region, denomination, code security, funding, inventory reconciliation and support |
| ADR-011 | AppDeploy / deployment tools | No new AppDeploy production dependence; GitHub + Cloudflare path preferred | Existing account limits, export completeness, source reproducibility and approved replacement path |
| ADR-012 | Platform support | Per-title/per-service certification matrix; no blanket LG ThinQ or TV compatibility claim | SDK/device access, input/remote behavior, store requirements, privacy and test evidence |
| ADR-013 | Digital asset/IP provenance | Central rights/provenance metadata linked to each asset and published product | Ownership/assignment/license, releases, territory, term, derivative rights and takedown process |
| ADR-014 | Nonprofit/community structure | Separate entities/program accounting or qualified fiscal sponsor as counsel advises | Entity status, solicitation registration, tax treatment, governance, restricted-fund accounting |
| ADR-015 | Wagering boundary | Keep virtual demo entertainment separate; future real-money gaming is a new licensed program | Jurisdiction, operator/platform licenses, regulator approval, certified game/RNG, geolocation, KYC/AML, responsible gaming, processor and audit 
| ADR-016 | Credit A&R product classification and ledger boundary | Treat Credit A&R Bank as a capital-intelligence/creator-authorization portal; separate grants, loans, A&R investment, internal allocations, virtual credits and customer money; use licensed partners for regulated activity | Recover original app/source; verify provider capabilities and funding records; counsel review for banking, lending, securities, stored value, payments, tax and consumer disclosures; test ledger reconciliation and SAAAE controls |

Decision closure requires decision owner role, options evaluated, evidence, consequences, affected products, migration/rollback, review date and approval record. Recommendations are not decisions until accepted.

## 4. Duplicate and conflict handling rules

- Same concept with different names: record alias; do not delete historical names until references and routes are mapped.
- Same registry in multiple branches: choose one canonical schema; convert others to generated/read-only views after consumer migration.
- Multiple control-plane proposals: compose bounded modules; do not run multiple competing approval ledgers.
- Multiple backend proposals: no dual-primary writes.
- Existing unique product assets: preserve and link; no regeneration or overwrite without provenance review.
- Stale PRs: classify keep, stack, rebase, supersede or close only after inspecting unique commits and changed files.
- Conflicting status reports: prefer newest directly observed provider evidence, record source and timestamp, and keep UNKNOWN where inaccessible.

## 5. Minimum domain acceptance packet

Every domain plan must contain product brief/users/value/non-goals; canonical ID/name/brand/IP owner; source/routes/APIs/data/runtime; features/journeys/accessibility; security/privacy/content/age classification; provider/vendor contracts/funding/pricing/cost; legal/rights/regulatory/geographic obligations; operations/staffing/support/moderation/incident runbooks; prioritized backlog/dependencies/risks/assumptions; test matrix/evidence/acceptance authority/rollback.

## 6. Review disposition

This crosswalk is a planning synthesis from the open issue/PR inventory inspected for #694. It does not certify that every branch or external account was exhaustively enumerated. The next inventory pass must inspect changed files and exact branch heads for every linked open PR before merge, closure, retirement or migration decisions.


## 7. Seven-wave transition execution crosswalk — 2026-12-09

**Authority:** #612 remains the execution work order; #704 remains the portfolio-wide completion register; #575 remains the cross-stack blocker register; #597 remains the architecture program; #480 remains the consolidated recovery/acceptance baseline; #601 remains the release-certification scope. This addendum maps the approved seven-wave plan onto those existing authorities. It creates no new issue, product, platform, or release authority.

### 7.1 Execution sequence and issue mapping

| Wave | Scope and exit evidence | Existing control records | Dependency |
|---|---|---|---|
| 1. CI and workflow restoration | Diagnose admission failures; prove hosted ubuntu-latest job creation, completed steps, retrievable logs, commit-correlated artifact and checksum; repeat successful runs. Keep G02 quarantined. | #612, #705; PRs #703 and #766–#767 where relevant | First critical path. No root cause may be inferred from startup_failure alone. |
| 2. Security and governance | Independently accept SAAAE staging enforcement, operator MFA positive/negative cases, CODEOWNERS, branch rules, required checks, least-privilege Actions and environment protections. | #706, #710, #765; #575 | Requires stable CI check identities from Wave 1 before required-check enforcement. Provider-side settings changes require owner/admin execution and read-back. |
| 3. Architecture consolidation | Establish one identity and authorization contract, canonical API/data/ledger ownership, event/idempotency rules, and responsibility boundaries. Reuse the existing Enterprise FORGE foundation; do not create a competing runner/control plane. | #597–#601, #761; existing Enterprise FORGE records; PR #768 | May proceed in parallel with Wave 4 after Wave 1's evidence lane is stable. |
| 4. Infrastructure and provider reconciliation | Reconcile source → build → artifact → runtime → provider provenance; validate isolated staging; reconcile Cloudflare routes/Workers/Pages/Access and Firebase/Supabase staging without production mutation. | #738, #761, #664 and relevant provider inventory records | May proceed in parallel with Wave 3. Production route, DNS, Worker, secret and data changes remain held. |
| 5. Product completion | Accept each product independently against build, backend, auth, APIs/data, complete user journeys, error states, accessibility, support, monitoring, rights/privacy and rollback criteria. | #704 and each existing product-specific issue; PRs #766–#768 as relevant | Starts only after shared architecture and provider contracts from Waves 3–4 are accepted for that product. |
| 6. Platform delivery | Verify reproducible browser, iOS, Android and LG webOS packages and supported-device journeys; validate signing, accessibility, store requirements and operational support. No blanket platform compatibility claim. | #704, #601 and existing mobile/platform product records | Depends on Wave 5 product acceptance. |
| 7. Release certification | Assemble immutable evidence, independent review, residual-risk disposition, rollback/restore proof and scoped human authorization. Production promotion is a separate decision, never an automatic workflow side effect. | #601, #612, #704, #575 | Final gate after all required prior wave exits. |

### 7.2 Work-package routing

| Package | Work | Authoritative home / output |
|---|---|---|
| 0 — Master control | Keep this crosswalk as the portfolio planning synthesis; #612 is the execution checklist and #704 is the portfolio acceptance index. Resolve conflicts through the decision register. | This document + #612 + #704; no duplicate tracker. |
| 1 — CI recovery | Read-only diagnosis, workflow inventory, exact action-pin inventory, minimal hosted canary, job/log/artifact/checksum evidence. | #705 and #612. |
| 2 — Governance | Branch rules, CODEOWNERS, SAAAE policy and operator challenge acceptance, required-check read-back. | #706, #710, #765. |
| 3 — Cloudflare | Route/script/Pages/DNS/Access inventory, deployment/version/source provenance, isolated staging parity and rollback evidence. | #738, #664, #704. |
| 4 — Firebase/Supabase | One identity contract, server-side authorization, PostgreSQL/RLS/ledger and backup/restore evidence in staging. | #761 and #597. |
| 5 — Product acceptance | Reusable product acceptance packet applied to each existing product; no menu-only or documentation-only acceptance. | #704 plus existing product-specific issues. |
| 6 — FORGE | Test existing Enterprise runner/supervisor isolation, restricted network, credential boundaries, clean-job behavior, artifact integrity, teardown and audit. | Existing Lingo-enterprise FORGE foundation and its current PR/issues; no duplicate FORGE project. |
| 7 — Evidence templates | Wave-exit manifest, independent reviewer record and separate production authorization record. | #612 / #601 evidence package; no automatic promotion. |

### 7.3 Dated evidence checkpoint — 2026-12-09

The following are direct read-backs from the connected GitHub, Cloudflare and Supabase integrations on this date. They are observations, not wave acceptance.

**GitHub / Core**
- Core, private Web and Enterprise repositories are accessible; each reports main as its default branch.
- Core main commit observed by recent-commit lookup: 91d636a4d628ef8ee0bec6f6ffb6911c4752efaa.
- Hosted zero-dependency canary run 47695553641 instantiated one job (146227583738) but concluded failure; its job-log endpoint returned BlobNotFound, step summary was empty, and no artifact was present. Root cause remains NOT VERIFIED.
- Lingo Studio Surface Integrity run 47695554815 concluded startup_failure with zero jobs and zero artifacts.
- PRs #766, #767 and #768 remain open drafts at this checkpoint. Their authored/local/preview evidence is not a substitute for exact-head hosted CI and independent acceptance.

**Cloudflare**
- Current read-back: active zone; 28 Worker routes, 15 Worker scripts, 8 Pages projects, 35 DNS records and 19 Access applications. The previous dated inventory recorded 17 Access applications; reconcile the difference rather than rewriting historical evidence.
- Both thelingolegacy.com/* and thelingolegacy.com/ route patterns target thelingolegacyv-5.
- Latest deployment record allocates 100% to Worker version 137. Version 378 is the latest uploaded version returned by the version inventory and is not the version allocated by that deployment record. Deployment metadata does not supply a source commit SHA.
- No route, DNS, Worker, Pages or Access configuration was changed during this checkpoint.

**Supabase**
- Project control-plane metadata reports ACTIVE_HEALTHY, PostgreSQL 17.6, us-west-2.
- Read-only table/extension inspection fails with PostgreSQL 28P01 authentication errors for the read-only database user; migration inspection fails with the same error for postgres. Security/performance/health checks report unavailable with a hibernation reason.
- No SQL, DDL, migration, data, credential or project setting was changed.

**Security / SAAAE**
- Staging Access policy read-back shows an allow policy with two included operator identities, MFA enabled, security key and TOTP accepted, and a one-hour session. This is policy configuration evidence only; interactive success, expiry/re-challenge, unauthorized denial and application-boundary JWT/RBAC/ABAC tests remain outstanding.

### 7.4 Current wave disposition

| Wave | State | Blocking evidence / next action |
|---|---|---|
| 1 | BLOCKED / IN PROGRESS | Owner/admin must inspect Actions policy, hosted-runner entitlement/quota/concurrency and retrieve provider-side diagnostics for the failed canary; then run an approved artifact-producing candidate and repeat successfully. |
| 2 | BLOCKED / IN PROGRESS | Establish stable required check names after Wave 1; owner/admin read-back of effective branch rules; complete interactive SAAAE/MFA negative tests and independent review. |
| 3 | IN PROGRESS | Reconcile the existing architecture decisions and shared identity/API/data/ledger contracts; no second primary database or duplicate FORGE platform. |
| 4 | BLOCKED / IN PROGRESS | Cloudflare source-to-runtime provenance remains incomplete; Supabase database credentials/introspection remain blocked; staging-only verification required. |
| 5 | NOT ACCEPTED | Apply product acceptance packets only after the relevant shared contracts and provider boundaries are verified. |
| 6 | NOT ACCEPTED | Platform-specific reproducible builds and device acceptance are not yet established. |
| 7 | BLOCKED | No final certification or production authorization until prior wave evidence is independently accepted. |

### 7.5 Change and authority controls

- Preserve last-known-good production state and all existing rollback references.
- No automatic transition from OBSERVED to PROVEN, ACCEPTED, AUTHORIZED or RELEASED.
- No merge, production deploy, DNS/route mutation, secret rotation, data migration, live payment, cashout, real-value reward or G02 activation is authorized by this plan.
- Owner-level GitHub/Cloudflare/Firebase/Supabase actions must be explicitly identified and supported by provider read-back; credentials must never be pasted into issues, source, logs or chat.
- Each wave exit must identify exact source revision, environment, workflow/run/job/step, logs, artifact/checksum, reviewer, acceptance record, rollback and timestamp as applicable.
- Production remains PROTECTED HOLD; G02 remains FAIL / UNVERIFIED.


## 7.6 Exact-head draft PR evidence refresh — 2026-12-09

This section supersedes any assumption that earlier preview evidence automatically applies to a newer pull-request head. Every test result below is scoped to its exact commit and environment.

### Current draft heads and workflow classification

| PR | Exact current head | Current pull_request run read-back | Job/artifact evidence | Current disposition |
|---|---|---|---|---|
| #766 — brand cleanup | `09db6b1228d172f351753dfd7ac1ebb4f598f738` | 18 runs; all concluded failure | 16 inspected runs each instantiated at least one job; zero artifacts. Seven representative jobs returned empty step arrays and Logs API BlobNotFound. Two run IDs were not inspected at job level in this checkpoint. | Job admission observed; failing stage/root cause NOT VERIFIED. Earlier 217-test preview belongs to prior head `35f8beb0bb2ef58620a82fdb6dc39ca86ca57ed8`, not this head. |
| #767 — registry/dispatch | `a324d5c45a047490ec866b6c441effeca6e9dc51` | One run, failure | One job instantiated; zero artifacts; empty step array; Logs API BlobNotFound. | Job admission observed; failing stage/root cause NOT VERIFIED. |
| #768 — LINGOzap foundation | `098afeeb67997cafc033f8a42d2119f01a0ef2af` | Two runs; both startup_failure | Both returned zero jobs and zero artifacts. | Pre-job admission failure; cause NOT VERIFIED. |
| #769 — transition crosswalk | `ca6db85e195e00af46e0ce9d75f45fc74df69114` | Two runs; both startup_failure | Both returned zero jobs and zero artifacts. | Pre-job admission failure; cause NOT VERIFIED. |

### CI interpretation and action

Do not collapse these results into a single runner diagnosis:
- **Admission failure:** run conclusion `startup_failure` and Jobs API returns zero jobs.
- **Admitted-job failure:** run conclusion `failure` and Jobs API returns one or more jobs. If the Steps API is empty and Logs API returns `BlobNotFound`, the failure stage remains unknown.
- **Accepted CI evidence:** exact tested SHA, job and completed step records, retrievable logs, commit-correlated artifact and checksum, and independent review.

The current-head PR #766 workflows inspected are read-only and use `ubuntu-latest`; the core CI workflow uses inline Git checkout rather than third-party checkout/setup actions. This code-level configuration does not prove that organization/repository Actions policy, hosted runner entitlement/quota, concurrency, or provider admission is healthy. Owner/admin read-back and provider-side log retrieval remain required.

### LINGO FORGE exact preview evidence

Existing Enterprise PR #25 remains the canonical FORGE foundation; no replacement runner platform is created.
- Exact preview source: `2c2662b1a9147b5baac4363fadfdb4479c422e51`.
- Cloudflare Pages preview deployment: `8ded3284-7757-433a-b9ac-b5b5d79213f3`; all queued/initialize/clone/build/deploy stages succeeded.
- Software contract suites: 12 + 16 = 28 passed, 0 failed, 0 skipped.
- Terraform estimate is $24/month and the configured ceiling is $75/month. This is a code-level guard, not a provider-enforced billing cap. No apply or paid resource provisioning occurred.
- Mock Docker tests do not establish host/kernel/VM isolation. Hardened image provenance, network and metadata denial, cgroup enforcement, externally supervised cleanup, artifact permissions, real-host tests, teardown/recreate and independent security acceptance remain blockers to untrusted job admission.

### Updated wave state

| Wave | State | Required next evidence |
|---|---|---|
| 1 — CI restoration | BLOCKED | Owner/admin effective Actions policy and hosted runner entitlement read-back; provider-side logs for admitted failures; exact-head successful hosted runs with steps/logs/artifacts/checksums. |
| 2 — governance | BLOCKED | Stable accepted check identities after Wave 1; effective ruleset/branch-protection read-back; interactive SAAAE positive/negative tests and independent review. |
| 3 — architecture | IN PROGRESS | Finish shared identity/API/data/ledger contract reconciliation; reuse Enterprise FORGE; preserve single canonical ownership. |
| 4 — infrastructure | BLOCKED / IN PROGRESS | Cloudflare source-to-runtime provenance; reconcile 19 Access apps against prior 17; restore Supabase read-only DB introspection; staging parity only. |
| 5 — products | NOT ACCEPTED | Each existing product independently meets its full acceptance packet on a verified shared foundation. |
| 6 — platforms | NOT ACCEPTED | Reproducible browser/iOS/Android/LG webOS builds and supported-device journey evidence. |
| 7 — release certification | BLOCKED | Independent evidence review, rollback proof and separate scoped human authorization after all required prior exits. |

**Authority boundary remains unchanged:** #612 execution work order; #704 portfolio completion register; #575 blocker register; #597 architecture program; #480 recovery/acceptance baseline; #601 release-certification scope. No issue duplication, PR merge, production promotion, DNS/route mutation, secret change, data migration, live payment, or G02 activation is authorized by this documentation update.