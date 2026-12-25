# THE LINGO LEGACY — Master Games, Commerce, Rewards, Promotions & Regulated Gaming Charter

**Document status:** Master specification baseline — implementation and external approvals remain evidence-gated  
**Authority:** THE LINGO LEGACY  
**Repository:** `thelingolegacy-blip/TheLingoLegacy`  
**Parent work order:** Issue #692  
**Related program:** PR #693 — Master Game Finalization Program  
**Schedule baseline:** 2026-11-29, America/New_York  
**Production posture:** PROTECTED HOLD; no production wagering, live payment activation, real-money deposits/withdrawals, cash-prize fulfillment, card issuance, production DNS changes, secret rotation, destructive migration or core production deployment is authorized by this specification.

---

## 1. Executive mandate and definition of done

Build a complete LINGO Games World in which every creator-approved game is a polished, independently playable product and a member of a connected discovery and services ecosystem. Complete the associated stores, reward systems, referrals, leaderboards, promotions, payment interfaces, administration, policies, support and operational controls.

This charter is the controlling product and engineering specification. It does **not** certify that source code, builds, tests, vendor relationships, licenses, regulatory approvals or production operations are complete. Each deliverable must be implemented, tested, independently reviewed and accepted with traceable evidence.

**Operating sequence:** INVENTORY → SPECIFY → IMPLEMENT → TEST → VERIFY → ACCEPT → AUTHORIZE → PROMOTE.

**Definition of fully complete:** the user journey works end-to-end; server-side rules and persistence are authoritative; security/privacy/accessibility requirements pass; operations and support procedures exist; provider and legal dependencies are satisfied; automated and manual evidence is attached; rollback and incident procedures are rehearsed; and the correct approver signs the acceptance record.

No status is upgraded because a screen exists, a route loads, a document is written, a provider account is connected, or a deployment reports success.

## 2. Binding product principles

1. Preserve existing projects, game IP, source, approved art, rules and history. Reconcile before creating; do not duplicate.
2. Every game must run independently. Shared services are optional, versioned integrations and may not prevent standalone play.
3. Use GitHub as source of truth and Cloudflare as the primary edge/hosting control plane, consistent with the current architecture. Keep staging and production isolated.
4. Free-first development. Do not introduce paid infrastructure or vendor commitments without a documented need, cost review and approval.
5. SAAAE enforcement is server-side and default-deny: scope, actor, authentication, authorization, approval, evidence and audit are required for privileged actions.
6. Demo game currency, XP, funded promotional benefits, merchant credits, payment settlement, payroll and regulated gaming balances are distinct assets and ledgers.
7. Production scores, outcomes, balances, inventory, reward eligibility and entitlements must be server-authoritative. Client state is never proof.
8. No fabricated progress. Missing evidence means NOT VERIFIED or BLOCKED.
9. Production stays protected until all applicable gates pass and a separately recorded release authorization exists.
10. Player safety, privacy, accessibility, fair play, transparent rules and support are product requirements, not post-launch additions.

## 3. Portfolio and catalog control

Start with the canonical 13-title catalog recorded in `docs/GAME-BUILD-LEDGER.md` and `docs/games-world/MASTER-GAME-FINALIZATION-PROGRAM.md`. Reconcile every repository, branch, PR, asset directory, route, prototype and deployment before declaring the catalog exhaustive.

Known catalog:
- LINGOarcade
- LINGOslots
- That's My Lingo
- Spades Is My Lingo
- UhNo Lingo University
- Kotton's Code
- Tricia's Escape
- Doughboy's Oasis
- Crazy Weasols
- Silly in Philly: The Streets Run on Loyalty
- Jersey Shore: The Undead
- Lingo Eruptions
- Cashman Lingo Mania

Additional tracked projects to reconcile, not automatically declare separate released games: OASIS: CREWS & LEGACIES; Multiplayer Rap Arena; Auto Racing Universe; LINGO Impact; Lingo Lions; Kotton's Code Studio OS. Determine whether each is a game, mode, character/world, pipeline or duplicate naming variant.

Each catalog entry must carry: immutable game ID; canonical title and aliases; owner/IP record; genre; age/content rating; supported platforms; source repository/path; authoritative branch/commit; current build/artifact; game bible; assets and rights manifest; dependency map; release status; test evidence; known defects; responsible workstream; acceptance record.

Allowed statuses: CONCEPT, DESIGN, PROTOTYPE, PLAYABLE ALPHA, BETA, RELEASE CANDIDATE, ACCEPTED, RELEASED, BLOCKED, RETIRED. Status changes require evidence and an approver.

## 4. Standalone game completion specification

Every title must have:
- Approved game bible, premise, rules, mechanics, player audience, content rating, modes, level map, difficulty curve and progression.
- Complete launch/home, account/guest entry, tutorial, rules/help, settings, gameplay loop, pause/resume, save/continue, restart, results, replay and graceful error/offline states.
- Input and interaction design for keyboard, touch and controller/remote where appropriate.
- Reliable persistence, checkpoints, recovery, schema migration and no loss/duplication of player progress.
- Finished UI, art, animation, sound, feedback, loading and empty/error states; rights-cleared assets with provenance.
- Accessibility: keyboard/focus, readable contrast, scalable text, captions/transcripts, audio alternatives, reduced motion, pause controls and accessible error messages.
- Performance budgets, telemetry minimization, crash handling, network-loss recovery and supported-device matrix.
- Unit, integration, deterministic/simulation, regression and end-to-end tests; manual playtest scripts and signed acceptance.
- Standalone operation if LINGO ID, social, rewards, leaderboard or network services are unavailable.

Platform targets: responsive browser; iPhone; Android; tablets; LG webOS only after title-specific platform feasibility, SDK, remote navigation, memory/performance and device QA. Do not promise platform availability before verified builds and store/platform compliance.

### 4.1 Card-game rules contract

For Spades Is My Lingo and every discovered card game: deck integrity; shuffle/deal correctness; legal action validation; turn order; bidding; follow-suit; trump; trick resolution; team/individual scoring; nil and variant rules; game/hand completion; AI strategy/difficulty; timeouts; reconnect; rematch; tutorial and score explanation. Rulesets must be selectable and versioned. Multiplayer results require authoritative sessions, anti-collusion/abuse controls and verified outcomes. No wagering or cash-prize mechanics in the baseline.

### 4.2 Slot-like and chance-game contract

For That's My Lingo, LINGOslots, Lingo Eruptions, Cashman Lingo Mania and any slot-like experience:
- Baseline is virtual demo entertainment only: no deposits, real-money wagers, paid spins, cash-out or prize redemption.
- Preserve That's My Lingo's approved 5×3 presentation and Option 2 math contract: `wagerUnits` is the total spin stake, split equally across 20 paylines using integer/fixed-point arithmetic.
- Document symbol distributions/weights, paytable, payline definitions, evaluation order, rounding, max exposure, seed/replay method and result history.
- Use deterministic seeded test vectors and boundary/property tests. Client randomness is demo-only and not production-authoritative.
- Visible virtual-only disclosures in onboarding, game, wallet and promotional copy.
- Do not imply financial return, income, investment, cash equivalence or a guaranteed prize.

## 5. LINGO Games World shared platform

Games World is a catalog/discovery/orchestration layer, not a monolithic runtime. Required modules:
- Catalog, search, genre/category, collections, featured rotations, recently played and per-title detail.
- Standalone launch and graceful fallback when shared services are down.
- LINGO ID, guest mode, consent, profile, account recovery and account lifecycle.
- Per-game save namespaces, versioned migrations and export/deletion workflows.
- XP, achievements, quests, challenges, streaks, events, notifications and social features.
- Scoreboards, leaderboards, tournaments and validated match history.
- Rewards Room, reward history and eligibility status.
- Stores, product catalog, orders, entitlements, inventory, refunds/returns and fulfillment.
- Support, player safety, moderation, reporting, appeals and admin console.
- Privacy-minimized analytics, operational dashboards, audit and incident tooling.

All shared APIs require versioning, schema validation, authentication, authorization, rate limits, idempotency, observability, compatibility policy and deprecation windows. A title-specific feature flag must allow disabling one integration/game without disabling the portal.

## 6. Rewards & Milestones Engine

### 6.1 Player journey and milestone policy

Implement configurable campaign rules. The example journey is:
- Signup milestone after account verification and all campaign eligibility checks.
- First progression milestone after completing levels 1–8.
- Next milestone at levels 9–16.
- Next at 17–24.
- Continue at 25–32, 33–40, 41–48 and onward.
- Support per-game, cross-game and campaign-specific milestones, with clear rules about whether levels are cumulative or must be completed in one title.

The $35 signup example is a proposed campaign value only. It is **not** automatically classified as cash, stored value or redeemable credit. No reward may be advertised or issued until its asset type, funding source, eligibility, tax/legal treatment, restrictions, inventory and terms are approved. Do not promise a minimum cash earning.

### 6.2 Reward asset classes — never commingle

1. **Virtual play currency / XP:** non-cash, non-transferable, non-redeemable game utility.
2. **Funded promotional benefit:** sponsor-funded or company-funded reward with documented source, campaign cap, terms and fulfillment method.
3. **Gift card / third-party code:** purchased, valid inventory (e.g. Razer Gold denominations where available), restricted to provider terms and supported regions; not cash and not withdrawable.
4. **Merchant/laundry credit:** funded or contractually authorized merchant benefit; redeemable only at named participating merchants under terms.
5. **Payment settlement:** customer payments and merchant settlements, maintained in payment-provider/finance ledgers.
6. **Payroll:** legally paid wages for actual work, never substituted by game coins or promotional credits.
7. **Regulated gaming funds:** if separately licensed and approved in a future jurisdiction, isolated accounts, ledgers, processors and control plane; never blended with promotional/game wallets.

Every value-bearing grant must have a named funding source, authorization, budget/cap, inventory or settlement backing, liability treatment and reconciliation owner.

### 6.3 Permanent reward ledger

Use append-only events and a derived balance/status view. Minimum events: ELIGIBILITY_VERIFIED, REWARD_EARNED, REWARD_GRANTED, REWARD_RESERVED, REWARD_FULFILLED, REWARD_REDEEMED, REWARD_EXPIRED (only if terms disclosed and lawful), REWARD_VOIDED, REWARD_ADJUSTED and DISPUTE_OPENED/CLOSED.

- Never silently delete or overwrite an earned reward.
- A legitimate earned reward remains visible in history. If fraud, duplicate, mistaken issuance, legal order or provider reversal requires a correction, append a reasoned compensating event; preserve original event and audit trail, notify the player as required, and provide an appeal path.
- Idempotency key per player/campaign/milestone prevents duplicate grants.
- Server verifies eligibility and progress; client never self-awards.
- Statuses: LOCKED, IN_PROGRESS, PENDING_VERIFICATION, EARNED, AVAILABLE, RESERVED, FULFILLED, REDEEMED, EXPIRED, DISPUTED, VOIDED_BY_RECORDED_CORRECTION.
- Player sees reward name, amount/type, source/campaign, earned date, terms version, status, redemption steps, expiration if applicable and history.
- Enforce budget ceilings, campaign caps, per-player limits, inventory reservation and fulfillment reconciliation.
- Reward reversal is not a silent balance deletion. No discretionary forfeiture outside published rules and applicable law.

### 6.4 Reward engine tests

Test milestone boundary off-by-one; duplicate events; replay; concurrent claims; account merge; game save restore; cross-device; network retry; expired campaign; budget exhausted; inventory unavailable; provider failure; chargeback/fraud; support adjustment; migration; ledger reconciliation; time-zone/daylight-saving; referral/self-referral; and audit immutability.

## 7. Referrals, signup and growth

Referral system must provide unique invite codes/links, QR attribution, campaign attribution, inviter/invitee status, conversion funnel, disclosed qualification criteria, reward caps, expiration, and clear reward status.

Controls: verified account, risk-based identity checks where lawful, device/account velocity, duplicate and self-referral detection, household/IP signals used carefully and proportionately, bot protection, rate limits, abuse review, evidence preservation and appeals. Do not reward raw clicks or unverified signups. Reward only after stated qualifying action. No hidden conditions or misleading “guaranteed earnings” claims.

Measure: invite sent, landing, signup, verification, qualifying activity, reward earned, reward fulfilled, fraud hold, reversal, retention and acquisition cost. Consent and marketing opt-out apply.

## 8. Leaderboards, competitions and social play

Provide per-game, friends, weekly, seasonal and all-time views with documented score validation, tie-breaks, season boundaries, privacy controls, display names, anti-cheat and appeal/review process. Use server-signed match results and authoritative scoring for ranked modes. Separate practice/demo rankings from verified competitive rankings.

Tournaments require published eligibility, format, schedule/time zone, scoring, tie-break, disqualification, disconnect, dispute and prize/recognition rules. Prize-bearing competition receives legal review before publication. No paid entry or prize promise in baseline.

## 9. Stores and commerce — complete storefront requirements

Create separate storefront experiences under one catalog/commerce platform:
1. LINGO Game Store — games, editions, approved expansions and bundles.
2. LINGO Rewards Store — cosmetics, avatars, frames, themes, emotes, titles and earned unlocks.
3. Gift Card Store — approved third-party gift cards, including Razer Gold only with legitimate supplier authorization, purchased inventory, regional compatibility and fulfillment rights.
4. LINGO Merchandise Store — apparel, accessories and physical goods with SKU, size/color variants, shipping, tax, returns and fulfillment.
5. Events & Promotions Center — campaigns, sweepstakes information, event registration and tournament listings; not a wagering cashier.
6. Optional LINGOlane / merchant redemption catalog — approved participating merchants and funded benefits.

Each store must include:
- Product taxonomy, search, filters, category/collection, product details, images, accessibility and disclosures.
- SKU/variant, price currency, tax classification, inventory source, stock status, region/age restrictions, license/rights, supplier and cost.
- Cart, checkout, order confirmation, receipts, order history, cancellation/refund/return, dispute handling and customer support.
- Entitlements and restore purchases for digital items; inventory reservation and duplicate-fulfillment prevention for gift cards.
- Physical order status, shipping/fulfillment integration, returns, damaged/lost package workflow and reconciliation.
- Admin product lifecycle: draft, review, approved, scheduled, active, paused, sold out, retired.
- Pricing change audit, role separation, fraud checks, refund authority and daily reconciliation.
- Clear distinction between earned unlock, free promotional item, purchased digital item, gift card and merchant credit.

No catalog item may be shown as available if not actually available. No gift-card code may be issued before payment/inventory validation. Protect codes as secrets; reveal once or through authenticated retrieval; never log full codes.

## 10. Payments, finance and ledger boundaries

Develop payment abstraction and sandbox integration first. Production payments require provider underwriting, merchant approval, permitted-use confirmation, legal review, KYC/KYB as applicable, PCI scope determination, fraud/dispute/chargeback, refunds, tax, reconciliation, settlement and customer support procedures.

Payment methods and contact routing must be verified with the provider and account owner; a phone number or user statement is not proof of provider ownership or eligibility. No storing PAN, CVV, magnetic stripe or raw payment credentials. Use hosted/tokenized provider flows and webhooks with signature verification and idempotency.

Separate ledger domains: demo game currency; XP; funded promotions/gift cards; merchant credits; customer payment/settlement; payroll; and any future regulated gaming balance. Reconcile each ledger independently. No use of player funds to cover promotional liabilities or payroll.

## 11. Sweepstakes and promotional campaigns

Sweepstakes are a separate campaign product and require jurisdiction-specific counsel review before launch. A free-entry label, alternate method of entry, QR code, app or “sweepstakes” title does not by itself establish legality. No promotion may be designed to evade gambling laws.

Before publication, an approved campaign packet must include:
- Sponsor/administrator identity and eligibility (age, residence, exclusions).
- No-purchase-necessary / alternate entry mechanics where legally required, equal dignity and equivalent treatment of entry methods, and no purchase-linked advantage where prohibited.
- Start/end dates and exact time zone; entry limits; method; verification; odds statement or method of calculating odds where required.
- Prize description, approximate retail value, quantity, funding proof, restrictions, substitution and delivery.
- Random drawing method, auditable selection record, independent witness/vendor if required, winner notification, response deadline, eligibility affidavit/release and alternate winner process.
- Official rules, privacy notice, tax forms/reporting where applicable, publicity consent if lawful, dispute process and record retention.
- State/country registrations, bonding, filings, consumer disclosures and advertising review where applicable.
- Complaint, fraud, duplicate-entry, bot and technical-failure procedures.

No purchase, paid spin, deposit, wager or purchase of a digital item may be tied to a chance-based prize unless counsel confirms the exact structure is lawful and all required approvals are obtained. The system must support campaign geo/age exclusion, entry audit, draw reproducibility, evidence preservation, winner privacy and prize fulfillment.

## 12. Regulated real-money wagering readiness — separate gated program

Real-money wagering is not part of the baseline Games World or demo economy. It is a separately governed, jurisdiction-specific regulated product. No production wager switch may be enabled based solely on founder authorization, code completion, a payment account, a sweepstakes label or a successful deployment.

Required independent gates before any real-money activity:
1. Written legal opinion for each target jurisdiction and product type, including whether the proposed game constitutes gambling, lottery, sweepstakes, skill contest or another regulated activity.
2. Required operator/platform/vendor licenses, suitability findings, approvals and regulator permissions.
3. Approved game rules, RNG/math certification, independent laboratory testing, game-change control and regulator submission where required.
4. Approved gaming payment processors, bank/sponsor arrangements, permitted-use approval, segregation and reconciliation of player funds.
5. KYC, age verification, geolocation, sanctions/AML controls, fraud monitoring and suspicious activity escalation as legally required.
6. Responsible gaming: self-exclusion, deposit/wager/time limits, cooling-off, reality checks, help resources, marketing suppression and intervention records.
7. Player account terms, privacy, disclosures, complaints, disputes, chargebacks, tax reporting and customer support.
8. Security assessment, penetration testing, threat model, incident response, business continuity, disaster recovery and independent audit.
9. Regulator and vendor sign-off, operational readiness, trained staff, runbooks and evidence package.
10. Explicit release approval for the exact product, jurisdiction, build hash, provider configuration and feature flags.

Geolocation must prevent access from prohibited locations. Minors and excluded users must be blocked. No credit, overdraft, deceptive near-miss design, misleading win claims or manipulative play patterns. If a jurisdiction or approval is uncertain, the product remains disabled there.

Pennsylvania is the initial legal review context because the owner’s stated public operating location is Philadelphia, PA. This is not a legal conclusion that the operator or product is eligible. Obtain Pennsylvania gaming counsel and direct Pennsylvania Gaming Control Board guidance for any proposed interactive gaming or prize promotion. No legal advice is substituted by this engineering specification.

## 13. Policies and operating procedures required before launch

Publish and version-control:
- Terms of service; privacy notice; cookie/analytics notice; account and data lifecycle policy.
- Community standards; content/age rating; player safety and moderation policy.
- Rewards and virtual currency terms; reward funding, expiry, correction, appeal and fulfillment policy.
- Referral rules; leaderboard/tournament rules; fair-play and anti-cheat policy.
- Store terms; digital goods/entitlement policy; gift-card terms; physical returns/refunds/shipping policy.
- Sweepstakes official rules and campaign-specific disclosures.
- Payment, fraud, dispute, refund, chargeback and reconciliation procedures.
- Security access-control, secrets, vulnerability disclosure, incident response and breach notification procedures.
- Data retention/deletion/export, backup/restore, vendor management and subprocessor register.
- Accessibility standard and QA procedure; content and IP rights approval.
- Support escalation, complaint handling, moderation appeals and service-level targets.
- Change management, release approval, rollback, outage communications and business continuity.
- Responsible gaming policies only for separately approved regulated products.

Every policy must have an owner, approver, version, effective date, review date, jurisdiction scope and evidence of user acceptance where required.

## 14. Security, privacy and SAAAE controls

Default deny. Enforce server-side RBAC/ABAC and least privilege. Privileged operations require authenticated actor, scoped purpose, explicit approval record, policy decision, immutable audit event and correlation ID. Separate maker/checker for reward adjustments, catalog pricing, refunds, prize winner overrides, payout settings, game math, production flags and secrets.

Controls include:
- Strong authentication, MFA for privileged users, session revocation and account recovery safeguards.
- Encryption in transit/at rest, managed secrets, rotation procedure and no secrets in source/logs.
- Tenant/player isolation, authorization at every object boundary and secure service-to-service identity.
- Input validation, output encoding, CSRF/XSS/SSRF protections as applicable, dependency/SBOM scanning, signed artifacts and provenance.
- Rate limiting, bot/fraud controls, abuse monitoring and alerting.
- Append-only audit trail, tamper-evident evidence, retention and privileged access review.
- Data minimization, purpose limitation, consent, age-appropriate design, retention/deletion and breach response.
- Separate staging and production projects, keys, databases, queues, workers, payment accounts and callback endpoints.
- No production secret, DNS, migration, payment, or release mutation without the appropriate explicit approval and change record.

## 15. Data and API contract baseline

Define and version at minimum:
- Player, account, consent, profile, age/region eligibility and account status.
- Game catalog, game version, session, save slot, level completion and result.
- XP event, achievement definition/award, quest progress and streak.
- Campaign, referral attribution, eligibility decision and referral event.
- Reward definition, funding source, budget, grant event, fulfillment, redemption, correction and appeal.
- Leaderboard season, score submission, verified result, ranking snapshot and dispute.
- Store product, SKU, inventory, cart, order, payment reference, entitlement, gift-card inventory and fulfillment.
- Sweepstakes campaign, official-rules version, entry, draw, witness/evidence, winner and prize fulfillment.
- Audit event, approval, policy decision, feature flag, incident and support case.

Every write endpoint must validate schema and authorization, apply idempotency where replay is possible, record actor/source/time/correlation, and produce an auditable outcome. Avoid storing unnecessary sensitive data. Define retention and deletion for each entity.

## 16. Test and acceptance strategy

Required layers:
- Unit tests for rules, calculations, authorization, eligibility and state transitions.
- Property/boundary tests for game math, scoring, levels, reward thresholds and inventory.
- Integration tests for identity, saves, rewards, referrals, leaderboards, stores, payments sandbox and vendor mocks.
- End-to-end tests for signup → verify → play → milestone → reward → store/fulfillment → support.
- Concurrency/replay tests for duplicate grants, simultaneous claims, webhook retries, purchase restore and inventory contention.
- Security tests: authentication/authorization, privilege escalation, IDOR, injection, secrets, dependency and penetration testing.
- Privacy/accessibility tests and manual reviews.
- Device/browser matrix: supported iOS, Android, tablet, desktop browser and target LG webOS models where feasible.
- Performance/load/soak, offline/reconnect, backup/restore and failure injection.
- Independent QA with reproducible test data and immutable evidence.

Acceptance packet per game/service/store/campaign: requirements traceability; source commit; build artifact and checksum; environment; test report; device matrix; defects and dispositions; security/privacy/accessibility reviews; screenshots/video where useful; runbook; rollback; owner sign-off; independent QA sign-off; release authorization.

## 17. Operations and service management

Provide:
- Dashboards for availability, errors, latency, crash-free sessions, failed saves, reward issuance/fulfillment, referral abuse, order/payment status and support backlog.
- Alerts with named owner, severity, threshold, escalation and acknowledgement target.
- Runbooks for outage, failed deployment, data corruption, reward duplication, gift-card inventory mismatch, payment webhook failure, account compromise, fraud, privacy incident and promotion draw dispute.
- Daily reconciliation for each value-bearing ledger and order/gift-card fulfillment.
- Backup/restore and disaster recovery tests with documented RPO/RTO targets approved by operations.
- Vendor/provider SLA, support path, escalation contact, contract/permission status and exit plan.
- Release calendar, change approvals, feature flags, canary strategy and rollback rehearsal.

Do not invent SLOs or promise uptime until capacity and provider limits are measured. Establish measurable targets during Wave 0/architecture and get them approved.

## 18. Delivery waves and schedule governance

Use the integrated calendar in `docs/games-world/INTEGRATED-DELIVERY-CALENDAR-AND-FEATURE-CLOSURE.md` as the planning baseline. Dates are targets, not proof of execution. Reforecast from verified repository inventory, CI health, staff capacity, rights, providers, legal review and QA findings.

Waves:
- W0 — all-repository, branch, asset, route, build, test and provider inventory.
- W1 — canonical catalog, game bibles, rules, acceptance matrices and architecture.
- W2 — standalone game vertical slices; card and virtual slot mechanics prioritized.
- W3 — remaining standalone games and dedicated builds.
- W4 — identity, save, XP, achievements, quests, referrals, leaderboards and social contracts.
- W5 — stores, commerce, rewards, gift-card fulfillment, support and admin.
- W6 — sweepstakes campaign tooling and legal review, kept separate from wagering.
- W7 — independent security, privacy, accessibility, platform, performance and QA.
- W8 — staged release candidates, evidence review and separately authorized promotions.
- W9 — any regulated gaming program only after all external gates in Section 12 pass.

Each work item records start/end time, actual result, commit/build, test evidence, blocker, owner and next action. Do not compress a failed gate into a pass to protect the calendar.

## 19. Release and change control

Release stages: local → isolated development → isolated staging → candidate → limited authorized rollout → production. Each transition requires documented acceptance and authority. Use feature flags and per-title rollback. No production deploy during Protected Hold. Branch protection, CI startup, required checks, artifact provenance, staging isolation and release permissions must be verified before a release candidate is eligible.

Irreversible or high-impact actions require separate explicit approval: production DNS/routing; secret rotation; destructive data migration/deletion; lifting Protected Hold; production payment activation; regulated wagering enablement; real prize fulfillment; and core production deployment.

A user’s general development authorization is not a substitute for third-party permissions, contracts, licenses, regulator approvals, provider activation or a release-specific approval.

## 20. Current known blockers and evidence posture

Carry forward the latest known state until a fresh audit proves otherwise:
- Core and Web GitHub Actions have repeated startup-failure/zero-job evidence; CI is not a reliable acceptance gate yet.
- G02 is FAIL/UNVERIFIED; G03–G11 remain blocked in the last known governance record.
- Core and Web default branch protection was reported missing; do not change it without explicit authorization and review.
- Production Protected Hold remains active.
- Some game ledger records show design specs, local demos or static prototypes, not complete verified games.
- No blanket assumption of game certification, live payments, live card issuing, laundry-card partner access, sweepstakes legality or wagering licensing.
- Razer Gold supplier/inventory/fulfillment relationship is not established by the gift-card concept alone.
- Stripe Issuing was reported not enabled for the connected account; live issuing/payment eligibility remains unverified.
- No wagering provider, sponsor bank, operator license or regulator approval is established by this charter.

Re-audit every item in Wave 0. Update this section only with dated, linked evidence.

## 21. Final program acceptance checklist

The master program is complete only when:
- [ ] Repository and asset inventory is exhaustive within verified access scope.
- [ ] Every creator-approved title has a canonical record and accepted standalone build.
- [ ] All required game mechanics, rules, content, assets and platforms pass their acceptance matrix.
- [ ] Games World catalog and standalone launch/fallback work.
- [ ] Identity, saves, progression, achievements, referrals, leaderboards and notifications work end-to-end.
- [ ] Reward ledger is append-only, funded, idempotent, reconciled and player-visible.
- [ ] Every store has complete catalog, checkout/entitlement/fulfillment, returns/support and admin operations.
- [ ] Gift-card inventory is authorized, funded, protected and reconciled.
- [ ] Sweepstakes tooling is tested and each campaign has approved jurisdiction-specific rules before publication.
- [ ] Payments remain sandbox-only until provider and legal gates pass.
- [ ] Security, privacy, accessibility, content, rights and operational reviews pass.
- [ ] CI, staging isolation, branch governance and artifact provenance are reliable.
- [ ] Independent QA signs each acceptance packet.
- [ ] Production release has a separate exact-scope authorization and rollback plan.
- [ ] Any regulated wagering product separately satisfies every licensing, regulator, vendor, certification, responsible-gaming and operational gate.

**Final status rule:** This charter may be marked SPECIFICATION COMPLETE after review and approval. The overall program remains IN PROGRESS until implementation and acceptance evidence closes every applicable checklist item. No game, store, promotion, payment or wagering capability is deemed production-ready merely because this charter is complete.
