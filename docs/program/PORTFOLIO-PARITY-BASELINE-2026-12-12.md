# Portfolio Parity Baseline — 2026-12-12

**Program authority:** Master Completion Control #704; Master Execution Work Order #612; CORE V2 #597.  
**Parent coordination PR:** Core PR #800 (draft).  
**Status:** All 15 portfolio divisions have been normalized to the same **L1 Registered & Governed** baseline.  
**Important:** L1 is a common governance/documentation floor, not a claim that products have equal code maturity or are functionally complete. No product is promoted to L2+ without evidence.

## 1. Parity rule

The portfolio had uneven records: some divisions had repositories, prototypes, route entries or detailed specifications; others were concept-level. This baseline gives every division the same minimum record structure, task lifecycle, evidence requirements, security boundary and acceptance path.

**Target for this pass:** L1 for every division.

**Not claimed:** working runtime, complete features, production readiness, approved design, passing CI, accepted security, published content, active commerce, app-store readiness or release authorization.

## 2. Canonical maturity ladder

| Level | Meaning | Evidence required |
|---|---|---|
| L0 | Unregistered / discovery incomplete | Discovery task and preservation record |
| L1 | Registered & governed | Canonical identity, scope, source candidates, owner boundary, dependencies, risk, lifecycle, evidence contract and acceptance criteria |
| L2 | Designed & specified | Approved brief, architecture, UX, data/API contracts, design system, test plan |
| L3 | Implemented | Source changes, build/setup scripts, asset provenance, migrations/config as permitted |
| L4 | Executed | Exact-SHA build/tests actually run with job/step/log/artifact evidence |
| L5 | Verified | Reproducible pass results, runtime/preview, security/accessibility/performance checks |
| L6 | Accepted | Independent product and technical acceptance |
| L7 | Authorized | Explicit human release authorization for defined scope/environment |
| L8 | Released & operated | Controlled deployment, post-release checks, monitoring, recovery and support |

A product cannot skip levels. One level is not implied by a later-looking artifact (for example, a preview URL does not establish L4 or L5).

## 3. Portfolio parity register

All rows below are **L1_REGISTERED_AND_GOVERNED**. Repository names are candidate source mappings from the accessible GitHub repository inventory; they are not asserted as canonical source-of-truth until verified against commit history, build provenance and product ownership.

| ID | Division | Products in scope | Candidate repositories | Class | L1 state |
|---|---|---|---|---|---|
| DIV-01 | LINGOlegacy | THE LINGO LEGACY flagship website; Portfolio gateway; Shared design system; LINGO ID entry | TheLingoLegacy, TheLingoLegacy-Web, Lingo-enterprise | platform | REGISTERED; source mapping to verify |
| DIV-02 | LINGOlane | Loyalty Lane Apparel; Designs & Promotions; Laundry-Cycle; Loyalty Lane Cycle | Loyaltylaneapparel | commerce | REGISTERED; source mapping to verify |
| DIV-03 | LINGOslots | That’s My Lingo; Spades Is My Lingo; Uhno Lingo U-No; Lingo Lions Eruptions; Cashman Lingo Mania | THATS-MY-LINGO, thats_my_lingo_app, Spades_is_my-lingo, Spades-is-my_Lingo | game | REGISTERED; source mapping to verify |
| DIV-04 | LINGOarcade | Tricias Escape; Doughboys Oasis; Crazy Weasols; Silly in Philly; Jersey Shore: The Undead | Tricia-escape-, Games | game | REGISTERED; source mapping to verify |
| DIV-05 | LINGOlibrary | KottonsCode; The Block I Grew Up On; Say It Again; Dice Shift Hotel; Legacy Legends | Kotton-code-engine, kottens-code-engine, Lingolegends | publishing | REGISTERED; source mapping to verify |
| DIV-06 | LINGOmedia | Rise of Zavione; Film; Music; Animation; Storytelling | Theriseofzavione, Tv-os | media | REGISTERED; source mapping to verify |
| DIV-07 | LINGOworld | askLINGO; LINGOboom; Travel; Campus; Support; WiFi; Voice; Shield; Lounge; Donations | Backend, lingo_backend, chatbot | platform | REGISTERED; source mapping to verify |
| DIV-08 | LINGO LIFE | MR. LINGO; LINGO ID; Smartwatch; Connected experiences | Tv-os, thelingolegacy-hub | device | REGISTERED; source mapping to verify |
| DIV-09 | LINGO Studios | Creative production; Original IP; Studio production pipeline | LINGO_LEGACY_HQ | media | REGISTERED; source mapping to verify |
| DIV-10 | LINGO Nexus | API registry; Event contracts; Service registry; Identity and entitlement contracts | Backend, lingo_backend, Lingo-enterprise | platform | REGISTERED; source mapping to verify |
| DIV-11 | LegacyXclub | Membership; Loyalty; Community | Lingo-enterprise, TheLingoLegacy | membership | REGISTERED; source mapping to verify |
| DIV-12 | LINGORise | Email; DNS; Marketing; Operations command center | lingo_documentation, Lingo-enterprise | operations | REGISTERED; source mapping to verify |
| DIV-13 | LINGO Towers | Future physical/digital property concepts | LingoLegacy-MasterBlueprint | concept | REGISTERED; source mapping to verify |
| DIV-14 | Bridged Gap | Community; Support initiatives | LINGO_LEGACY_HQ | program | REGISTERED; source mapping to verify |
| DIV-15 | Universal Legacy Wallet | Demo wallet; Future ledger architecture; LINGO Coins | Lingofi-core, Backend | financial | REGISTERED; source mapping to verify |

## 4. Standard product record — required for every product

Every product, not only each division, must have:
- Stable `product_id`, canonical display name, division, version and lifecycle status.
- Problem, audience, value proposition, product boundaries and out-of-scope functions.
- Accountable business/product owner and engineering/security/content approver roles.
- Canonical repository, source branch, commit SHA, artifact location and build instructions; if no repo exists, a documented concept record and owner-approved creation task.
- Canonical route or explicit `NO_PUBLIC_ROUTE` state; routes must not be invented.
- Environments (local, test, staging, preview, production) and promotion restrictions.
- Dependencies, APIs, events, data stores, third-party providers and integration owners.
- Data classification, privacy/retention, identity/authorization and abuse/threat model.
- Design asset manifest, source/provenance, rights/permissions, accessibility and responsive targets.
- Setup, configuration template, secrets boundary, migrations and rollback plan.
- Test matrix, exact commands, expected outputs and evidence manifest.
- Acceptance criteria, independent reviewer, release conditions, operational owner and next milestone.

## 5. Universal phase gates — identical across all divisions

0. G0 Inventory and preservation: canonical product ID, product brief, source repo/branch/SHA, artifact inventory, accountable owner, data classification, IP/rights and dependencies.
1. G1 Design and contract: user journey, information architecture, design tokens, API/event/data contracts, threat model, accessibility requirements and acceptance tests.
2. G2 Build and setup: isolated branch, reproducible local setup, pinned toolchain, environment separation, build scripts, generated assets with provenance, configuration template and rollback plan.
3. G3 Static verification: formatting, lint, type checks, schema validation, route checks, dependency and secret scans, policy tests with exact command output.
4. G4 Runtime verification: exact-head CI, unit/integration/E2E, preview, service health, logs, artifacts and checksums.
5. G5 Product acceptance: functional walkthrough, mobile/browser/device QA, accessibility, privacy, security, performance, rights and user acceptance.
6. G6 Independent acceptance: reviewer independent of implementation, evidence review, findings and explicit accept/reject.
7. G7 Release readiness: immutable artifact, SBOM, environment mapping, rollback, support and monitoring plan, approvals.
8. G8 Authorization and release: separate human authorization, controlled rollout, smoke test, telemetry and rollback trigger.
9. G9 Operate and improve: incident/support process, SLO/SLA, backup/restore, data retention, versioning and next backlog.

## 6. Product-class acceptance extensions

### Platform / identity / APIs
- Authentication and authorization are distinct; server-side authorization is mandatory.
- Tenant boundaries, token issuer/audience/expiry, claims, session revocation, rate limits and audit are tested.
- API schemas, versioning, idempotency, retry/dead-letter behavior and compatibility are registered.

### Games / entertainment
- Each title has a rules bible, original asset rights, playable core loop, save/resume, responsive controls, accessibility and deterministic test suite.
- Demo virtual credits are non-cash, non-transferable and non-redeemable. No wagering, cashout or prize redemption is inferred.
- RNG/fairness and game-economy claims require reproducible independent tests.

### Commerce / membership / wallet
- Catalog, inventory, pricing, orders, entitlement, refunds and reconciliation have explicit source-of-truth owners.
- Payment and wallet operations remain sandbox/demo until separately approved; never mix virtual game credits with cash balances.
- No live charges, transfers, cashout, paid provider activation or financial commitments without separate approval.

### Publishing / film / music / animation / studios
- Manuscript/media/asset provenance, creator credits, rights, permissions, age/audience rating and distribution scope are recorded.
- Draft creative material is not treated as cleared or published content.

### Mobile / wearable / connected devices
- iOS, Android, tablet and LG webOS feasibility are assessed separately.
- Signing credentials remain owner-controlled; device permissions, supported-device matrix, accessibility, crash/performance and store policies are verified.
- Holographic MR. LINGO is a concept requiring hardware feasibility validation, not a normal smartwatch display capability.

### Operations / AI / automation
- Human owner, executor identity, least privilege, consent, approval binding, idempotency, audit, kill switch and rollback are mandatory.
- No self-approval, production self-deployment, hidden billing, or unattended privileged actions.

## 7. Portfolio-wide sprint order

All divisions use the same sprint IDs; parallel execution is allowed where dependencies are satisfied.

| Sprint | Shared exit artifact |
|---|---|
| S00 | Source inventory, baseline SHA, owner, dependency/risk/rollback |
| S01 | Approved product brief, user journey, architecture, design and acceptance tests |
| S02 | Isolated implementation, setup guide, config templates, asset registry |
| S03 | Static checks with captured output |
| S04 | Exact-head runtime build, tests, logs, artifacts and preview |
| S05 | Functional, mobile/device, accessibility, security, privacy, performance and rights QA |
| S06 | Independent acceptance report |
| S07 | Release candidate, SBOM, rollback, support and approvals |
| S08 | Explicit human authorization and controlled release |
| S09 | Monitoring, incident/support, backup/restore and next iteration |

## 8. Immediate parity backlog

1. Verify canonical repository/source mapping for each product; resolve duplicate and legacy repos without deleting or merging anything.
2. Complete the product-level catalog beneath each division, including every named game, book, media title, service, device and operational tool.
3. Capture a source baseline SHA and setup reproducibility for each canonical repo.
4. Normalize design-system tokens, route contracts, metadata, asset provenance and responsive/accessibility requirements.
5. Add one product-specific acceptance packet per product; reuse shared templates, not generic pass claims.
6. Restore exact-head CI and artifact evidence before marking runtime execution complete.
7. Resolve the active Cloudflare Worker v137 versus uploaded v378 provenance gap; no deployment by inference.
8. Resolve Firebase/Supabase staging auth/config and SAAAE/Sentinel test evidence.
9. Produce one cross-product integration test matrix for LINGO ID, entitlements, API/event contracts, wallet boundaries and mobile clients.
10. Independently review each division's acceptance packet before release planning.

## 9. Current blockers inherited by all downstream products

- GitHub Actions job-admission/startup failures prevent reproducible CI evidence.
- G02 remains quarantined and FAIL/UNVERIFIED.
- Firebase/Supabase staging integration remains unresolved.
- Cloudflare root/www route ownership is mapped to `thelingolegacyv-5`; active v137 and latest uploaded v378 differ in version alias and source intent. No deploy.
- Web front-door PR #75 is draft; source read-back is not runtime test or acceptance.
- Security, privacy, accessibility, legal/rights, operational recovery and independent acceptance remain product-specific gates.

## 10. Protected change boundary

No production deployment, DNS/route mutation, Worker/Pages promotion, secret change, identity mutation, database migration, live payment, billing commitment, app-store submission or G02 activation is authorized by this baseline. Preserve → Repair → Verify → Accept → Authorize → Release remains mandatory.

## 11. Definition of “same level”

At this stage, every division is normalized to L1. The next portfolio balancing target is to bring every division to L2 (approved brief, architecture, UX/design system, data/API contracts, test plan) before allowing any division to be described as uniformly “designed.” Products may advance independently when evidence exists, but the dashboard must report actual per-product levels and the portfolio minimum. The portfolio level is the **lowest verified level among in-scope products**, not the average.

## 12. Exact-head CI retry evidence — 2026-12-12

The failed Core PR #800 workflow jobs were retried using GitHub's failed-job retry operation after the parity files were added. The retry operation was accepted by GitHub, but all resulting runs again concluded failure:

| Run | Workflow | Jobs returned | Artifacts | Disposition |
|---|---|---:|---:|---|
| 48964723768 | Isolated Hosted Runner Probe | 1 | 0 | FAILED; steps unavailable |
| 48964723783 | LINGO Forge Bootstrap Baseline (Non-G02) | 1 | 0 | FAILED; steps unavailable |
| 48964723802 | Crimson Smoke UI static validation | 1 | 0 | FAILED; steps unavailable |
| 48964723790 | LINGO Legacy CI Validation | 3 | 0 | FAILED; steps unavailable |

The jobs API returned null step arrays for all five job records; no artifacts were produced. This does not establish a source-code test failure or a passing test. The CI execution blocker remains OPEN. The Web PR #75 workflow retry was rejected by GitHub with HTTP 403 because that run cannot be retried; no further claim is made for Web CI.

**Disposition:** CI is still BLOCKED / UNVERIFIED. Preserve all run IDs. Continue provider/job-admission diagnosis; do not activate G02 or bypass required checks.
