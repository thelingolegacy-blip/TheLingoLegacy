# Portfolio Priority and Parallel Execution Plan

**Parent:** #694  
**Operating mode:** parallelize independent, reversible work; serialize shared foundations and irreversible transitions.  
**Budget baseline:** $0 incremental spend until a scoped budget is approved.  
**Production:** PROTECTED HOLD.

## 1. Priority model

- **P0 — Protect and unblock:** security, source preservation, CI execution, identity/authorization, release governance, data integrity, production drift and evidence reliability.
- **P1 — Deliver core value:** standalone working product journeys, shared platform spine, high-priority products, accessible UX, support and observability.
- **P2 — Scale engagement and commerce:** progression, funded rewards, referrals, leaderboards, stores, creator workflows, campaign automation and analytics.
- **P3 — Expansion and regulated/physical services:** wagering, card issuance, telecom, wearables, public infrastructure, new regions, large physical footprints and other high-capital/regulatory domains.

P0/P1 do not mean all work must be serial. Work can proceed in parallel where dependencies and blast radius are isolated.

## 2. Ten parallel lanes

| Lane | Scope | First deliverable | Depends on | Exit evidence |
|---|---|---|---|---|
| A. Governance and source integrity | #612/#517/#480/#550; repo/PR/asset/route inventory; canonical registry | Dated source-to-runtime inventory and duplicate/conflict map | Read-only repo access | Exact refs, owners, freshness, preservation refs, reviewed registry |
| B. CI and engineering reliability | #575/#663/#437/#242; hosted Actions recovery; portable local tests | Minimal hosted job with real job ID, runner identity, executed steps, logs and artifact | GitHub/org policy and hosted capacity | Repeatable successful runs and retrievable checksummed artifacts |
| C. Core platform and security | #597–#601/#507/#520/#521; LINGO ID, SAAAE, APIs/events, data boundaries | Approved architecture decisions and staging-only contract tests | Lane A; provider/project identity | Signature/authZ negative tests, idempotency, audit and isolation evidence |
| D. Master operations and knowledge | #550–#552/#566/#580/#607; EMS, LKIS, operations centers | Read-only Main Hub/Resource/Release data model and source freshness contract | Lanes A/C | Live-source provenance, role boundaries, stale/partial failure tests |
| E. Experience and discoverability | #680/#677; design tokens, routes, SEO, AI search visibility | Route/control/asset inventory and design-system reuse map | Lane A; approved assets | Every control disposition, accessibility/performance evidence, no dead CTA |
| F. askLINGO and intelligence | #644/#645/#677; 17 workstreams | Workstream-to-contract matrix and isolated staging evaluation plan | Lanes B/C/D | Provider-grounded evals, exact-scope policy, citation/safety/cost evidence |
| G. Games World | #692/#693/#651; games, card games, slots, shared progression | Per-title repository/asset/readiness ledger and first playable vertical slices | Lanes A/B/C; no payment dependency for virtual demo | Standalone build/test evidence, deterministic rules and title acceptance |
| H. LINGOlane commerce and services | #604/#649/#650/#690/#546/#603 | Apparel/Cycle separate product maps; partner/hub/SKU/provider blockers | Lanes A/C; merchant/operator participation | Verified catalog, member isolation, machine/operator contracts, funded reward proof |
| I. Library, media, creator and education | #652/#638/#677/#686/#572; Kotton's Code, books, creator studio, education | Canon/IP/rights register and separate creator/family journeys | Lane A; rights/guardian review where relevant | Rights/consent, child-safety, accessibility and distribution evidence |
| J. Travel, community, impact and future services | #638/#677/#580; travel/campus/support/donations/telecom/public services | Product briefs and feasibility/obligation matrices | Lane A; provider/legal/operator input | Named operator role, terms, geography, contracts, cost and legal gates |

Each lane may produce analysis, plans, local isolated implementation and staging tests while other lanes progress. No lane can promote production or bypass shared gates.

## 3. Critical path and dependency order

1. Preserve and inventory: exact source refs, branch/PR overlaps, runtime mapping, unique assets, external provider boundaries.
2. Resolve authority: one registry, one product owner role per domain, one decision register, one evidence format.
3. Make execution observable: hosted CI job admission and independent portable test paths; no acceptance based on a workflow file alone.
4. Establish security contracts: identity issuer, SAAAE policy, audit, event/idempotency and data boundaries.
5. Deliver vertical slices: independently useful product journeys in isolated branches and staging.
6. Connect shared services: opt-in identity, catalog, progression, support and analytics after contracts pass.
7. Certify and promote: security, privacy, legal, rights, device, operations, restore/rollback, independent review and explicit scoped authority.

## 4. Recommended product order

### First portfolio value wave
1. LINGO flagship / public portfolio navigation and truthful product directory.
2. LINGO ID foundation (staging-only until identity decision and verifier acceptance).
3. That's My Lingo virtual-credit demo and Spades Is My Lingo standalone game.
4. Loyalty Lane Cycle member/demo journey and Apparel browse/catalog journey, kept separate.
5. askLINGO v2 staging evaluation (not public production activation).
6. Kotton's Code Studio and family preview with strict child-safety boundaries.
7. LINGOlibrary publishing/catalog and LINGOmedia creator workflow.

This balances visible user value with shared technical dependencies. It does not rank products by revenue until unit economics and demand evidence exist.

### Second value wave
- Remaining LINGOarcade and LINGOslots titles.
- Shared achievements, quests, notifications, opt-in referrals and verified leaderboards.
- Gift-card/reward catalog once inventory and funding are real.
- Creator, media, education and support integrations.
- Regional Loyalty Lane hub expansion after written partner/site agreements.

### Later expansion
- LINGOtravel booking transactions, telecom/phone/wifi, wearables and global connectivity.
- Donations, nonprofit programs and public service domains after legal/operating structure.
- Physical facilities and infrastructure programs after capital, permits, qualified operators and safety certification.
- Regulated wagering only as a separately licensed and certified program.

## 5. P0/P1 work package detail

### P0-A — Repository and product truth
- Enumerate every relevant repository, default branch, active branch, tag, open PR, issue, workflow, artifact and deployment.
- Inspect exact changed files and commits for overlapping PRs before merging or closing.
- Map each product ID to source, routes, runtime, data stores, providers, assets and release owner.
- Mark each item EXISTS / MISSING / DUPLICATE / RENAMING CANDIDATE / MIGRATION REQUIRED / UNKNOWN.
- Preserve unique work; no bulk branch cleanup or force push.

### P0-B — CI and portable execution
- Investigate hosted startup failure independently of product work.
- Create a no-secret, read-only smoke job on supported hosted runner.
- Require actual job creation, runner identity, executed steps, logs, artifact and checksum.
- In parallel, run safe local checks in controlled environments and record that local evidence is not hosted CI.
- Restore test suites incrementally and correlate to exact PR head.

### P0-C — Identity, SAAAE and data
- Resolve identity provider/project and canonical issuer/audience.
- Implement cryptographic token verification, revocation, session checks and route-level authorization.
- Use default-deny RBAC/ABAC with approval, reason, scope, expiry, replay protection and audit.
- Keep staging and production data stores, keys and events separate.
- Validate backups, restores, idempotency, data isolation and retention.

### P1-A — Product vertical slices
Build one complete end-to-end journey at a time per product; no decorative menu-only completion. Each journey includes happy path, negative path, persistence, permissions, recovery, support and telemetry. Shared services may be stubbed behind explicit test adapters, never represented as live providers.

### P1-B — UX and quality
Reuse the approved near-black/onyx, gold and crimson/purple accents within product-specific brand systems. Every button, link, form, command and notification has action, permission, loading, success, empty and failure states. Meet keyboard/touch/remote navigation, screen-reader, contrast, captions and reduced-motion needs. Measure mobile startup, memory, frame pacing, network resilience and asset weight.

## 6. P2 engagement and commerce

- XP and level progression are not monetary value.
- Reward ledger is append-only; corrections use compensating events with reason and audit.
- Eligibility and reward grants are server-authoritative, idempotent and budget-capped.
- Signup/referral rewards require verified eligibility and anti-fraud checks.
- Leaderboards require verified scores, privacy settings, tie rules and moderation.
- Notifications are consent-based, user-configurable and rate-limited.
- Storefronts separate digital entitlements, physical goods, gift-card inventory, merchant credits and promotional benefits.
- Checkout stays disabled until provider test lifecycle, webhook signatures, idempotency, refunds, tax, support and reconciliation pass.
- Reward promises require funded inventory or approved sponsor funding; hypothetical dollar amounts are not commitments.

## 7. P3 high-risk expansion gates

### Real-money wagering
Separate program, jurisdiction-by-jurisdiction. Requires counsel, regulator, operator and platform licenses, approved game/RNG certification, geolocation, age/KYC, AML/sanctions, responsible-gaming controls, processor/bank acceptance, tax/reporting, fraud, disputes, security and independent audit. Founder authorization alone does not satisfy these prerequisites.

### Card issuing / stored value
Requires issuer/processor, sponsor bank, program manager, compliance allocation, contracts, cardholder disclosures, KYC/AML, fraud, customer support, settlement/reconciliation and regulator review. Do not conflate virtual Lingo Coins, promotional laundry credits or gift cards with a bank account.

### Physical laundry hubs and infrastructure
Requires site/operator agreements, machine-provider authorization, permits, safety inspections, accessibility, insurance, maintenance, staffing, emergency response, telemetry and verified hours. Qualified professionals handle electrical, construction and utility work.

### Child-facing products
Requires privacy and safeguarding review, guardian consent/control, data minimization, moderation, age-appropriate content, incident handling and deletion/export before public child accounts or targeted services.

## 8. Planning and execution calendar

Use exit-driven stages rather than calendar promises until capacity, contributors and provider availability are verified.

| Stage | Work | Completion test |
|---|---|---|
| S0 | Inventory, preservation, registry and decision log | Known assets and conflicts classified; unknowns explicit |
| S1 | CI recovery, identity/SAAAE and architecture decisions | Repeatable test evidence and approved platform contracts |
| S2 | Parallel product vertical slices | Each priority product has one independently accepted journey |
| S3 | Shared services and cross-product integration | Contract tests and graceful degradation pass |
| S4 | Commerce/rewards/operations | Funded, provider-backed and reconciled sandbox paths pass |
| S5 | Security, legal, rights, accessibility and device certification | Independent domain sign-offs and restore/rollback proof |
| S6 | Release candidate and promotion decision | Exact artifact, environment, approvals and rollback are accepted |

A date may be added only when the lane has an accountable owner, capacity estimate, dependencies, external response times and test environment.

## 9. Portfolio risk register

| Risk | Severity | Mitigation / trigger |
|---|---|---|
| Multiple master authorities | Critical | One registry/decision register; stop conflicting merges |
| CI startup failure | Critical | Isolated runner recovery; no false PASS |
| Identity/provider mismatch | Critical | Confirm issuer/project; fail closed |
| Production configuration drift | Critical | Read-only inventory and exact route/version provenance |
| Data migration/dual-write | Critical | No migration before rehearsal, backup and rollback |
| Rewards liability unfunded | High | Funding reservation and separate liability ledger |
| Payment provider unsupported | High | Sandbox only; adapter and merchant eligibility checks |
| IP/asset rights incomplete | High | Rights manifest and takedown process |
| Child data exposure | Critical | Separate family boundary and independent review |
| Public claims exceed readiness | High | Status vocabulary and copy review |
| Unverified platform support | Medium/High | Per-device matrix and certification |
| Capacity and cost overrun | High | $0 baseline, cost gates, staged investment |
| Third-party outage | High | Graceful degradation, queues, retry and circuit breaker |
| Physical safety/site readiness | Critical | Qualified operators, permits, insurance and inspection |

## 10. Weekly portfolio reporting template

- Overall status and timestamp:
- Completed with evidence:
- In progress:
- Blocked / unknown:
- P0/P1 risks:
- Decision requests:
- Branches/PRs and exact SHAs:
- Executed tests and artifacts:
- Provider/contract dependencies:
- Budget committed vs approved:
- Next acceptance event:
- Rollback/containment changes:

## 11. Release decision record

No production transition is valid without an exact release record containing product and environment; source commit and artifact digest; test, security, privacy, legal, rights and operational acceptance; provider/regulator/platform approvals as applicable; data migration and rollback plan; monitoring and incident coverage; named authorized approver and scope; release window, success thresholds and abort conditions.

The portfolio can move many workstreams forward simultaneously; production authority remains scoped and sequential at the final boundary.
