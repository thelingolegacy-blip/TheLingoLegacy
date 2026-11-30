# CREDIT A&R BANK — Capital, Loyalty, Reputation and Community Impact Execution Packet

**Parent portfolio plan:** #694 / PR #695  
**Execution authority:** #612 / #517  
**Architecture baseline:** CREDIT A&R × LINGO LEGACY Loyalty, Reputation Governance & Community Capital System v1.0 (approved direction, 2026-11-30)  
**Status:** APPROVED ARCHITECTURE DIRECTION · SOURCE RECOVERY AND IMPLEMENTATION REQUIRED  
**Release posture:** NON-PRODUCTION ONLY · PROTECTED HOLD

## 1. Product identity and legal boundary

**Credit A&R Bank** is the product name for an interactive capital-intelligence, creator-authorization and community-capital portal. Its “Capital Bank” presentation is a conceptual product model, not evidence that THE LINGO LEGACY is a chartered bank, deposit-taking institution, lender, securities broker, investment adviser, fund, or payment institution.

The portal may explain, organize and route distinct opportunity types. Actual deposit-taking, custody of customer funds, lending, securities/investment activity, money transmission, stored value, card issuance and payment settlement must be provided only through appropriately authorized institutions and contracted providers, following qualified legal/compliance review. Membership or a portal balance must never imply FDIC insurance, an actual deposit account, a loan commitment, an investment offer, or guaranteed funding.

No user-facing copy may imply that funds, capital, grants, loans, investments or sponsor commitments exist unless the underlying provider record, executed agreement, authorized ledger entry and reconciliation evidence establish that fact.

## 2. Product modules and user journeys

1. **Creation Authorization — existing 1–5 Gate (Duolingo):** preserve the existing Credit A&R Bank workflow and recover its original source before modifying it.
2. **Capital Bank / Capital Intelligence:** present distinct, explainable opportunity pathways and eligibility requirements. Do not present internal allocations as deposits or available cash.
3. **A&R / Legacy Backing:** intake, evaluate, document and track creative proposals, development support, contractual investment, recoupment and revenue reconciliation.
4. **Grant Capital:** discover opportunities, check eligibility, prepare applications, track awards, restricted uses, reporting and closeout.
5. **Loan Capital:** application, identity, eligibility, affordability, underwriting, disclosures, contract, disbursement through an authorized provider, servicing and repayment.
6. **Virtual Credits / Payback:** platform-specific, non-cash usage credits and demo accounting, separated from loans, grants, investments and customer money.
7. **Loyalty & Reputation:** verified contribution history, Loyalty Score, non-transferable reputation credentials and privilege eligibility.
8. **Governance:** proposals, council review, voting, conflicts, policy amendments and audit history.
9. **Sponsors & Community Impact:** sponsor commitments, restricted program budgets, approved activities, outcomes and aggregate reporting.
10. **Member dashboard:** status, requirements, submitted evidence, decisions, agreements, notices, balances by ledger type, disputes and appeals.

Every journey must expose its current state and reason: draft, submitted, evidence required, pending review, approved, declined, expired, suspended, funded/committed (only with proof), disbursed (only with proof), repaid/closed, disputed or appealed.

## 3. Existing Creation Authorization — preserve the 1–5 Gate

The user-confirmed existing workflow is located in the **Credit A&R Bank interactive web app**, under **“1–5 Gate (Duolingo)” / Creation Authorization**:

1. Member uploads every required creative file.
2. Each required file must be marked **heard**.
3. Member submits a quality score from **1 to 5**.
4. The system validates the required files, listening evidence and submitted score.
5. Creation authorization unlocks only when the validated score is **4/5 or higher**.

### Required integrity controls

- Preserve the original UI, content, asset identities and working behavior after source recovery.
- Record member, project, asset ID, immutable asset version/hash, upload event, playback session, start/end timestamps, playback duration, listening-completion evidence, submitted score, policy version and decision.
- “Heard” must be validated from server-verifiable playback/session evidence. A browser checkbox, client-supplied boolean, fabricated event or UI-only progress bar is not sufficient.
- Define and version the actual listening-completion rule with the product owner before implementation; do not invent a minimum listening duration.
- Bind the score submission to the exact asset versions and listening evidence reviewed.
- Make submissions idempotent; prevent replay, duplicate scoring, asset substitution after listening, cross-member evidence reuse and unauthorized unlocks.
- Record allow/deny/pending-review decisions with reason codes and audit references.
- Provide correction, dispute and appeal paths; preserve the original evidence and append corrections rather than overwriting history.
- A 4/5 creation gate is a **creative-quality authorization**, not the portfolio Loyalty Score and not a financial qualification.

### Source recovery status

The exact builder, project ID, preview URL, repository path and saved source artifact were not present in the retrievable project context. Read-only inspection did not locate a matching project in the 39 accessible GitHub repositories or the connected Base44, Floot, Lovable, Replit and Vercel project inventories. Classify the existing app as **UNLOCATED / SOURCE RECOVERY REQUIRED**. Do not recreate, replace, or claim acceptance of this gate until the original app source is recovered and inspected.

## 4. Loyalty Score Engine

Loyalty measures sustained, verified contribution and improvement. It is not payment, sentiment, popularity, one-time participation or a purchased status.

Proposed normalized 0–100 score:

`L = 0.20C + 0.25Q + 0.20I + 0.20V + 0.15T`

- **C — Consistency (20%):** sustained verified contribution across active weeks.
- **Q — Quality (25%):** accepted work, assessment quality and review accuracy.
- **I — Positive impact (20%):** verified downstream improvement for other members or projects.
- **V — Improvement velocity (20%):** measurable improvement between successive versions, defects and outcomes.
- **T — Longevity (15%):** sustained contribution over time.

Initial proposed model: 180-day rolling evaluation window; recent activity carries greater influence; older contribution decays in score influence but remains in the audit history. Recalculate on verified events and reconcile on a schedule. Apply caps against repetitive low-value farming. Suspicious activity enters review; confirmed manipulation receives documented sanctions and appeal rights. Inactivity alone is not misconduct.

### Proposed starting privilege thresholds

| Privilege | Proposed threshold |
|---|---:|
| Community creation | 60+ |
| Expanded creation | 70+ |
| Elevated API | 75+ |
| Gift issuance | 75+ |
| A&R priority consideration | 80+ |
| Internal discretionary allocation consideration | 85+ |

Quality-dependent privileges also require the approved quality floor (initial proposal: at least 4/5 or 80/100, as applicable to the relevant assessment). These are pilot parameters, not live policy or current entitlements.

Payments, subscriptions, purchases, donations and sponsorship do not directly increase Loyalty Score. Payment may buy authorized temporary usage capacity only; it cannot buy reputation, override authorization or satisfy contribution requirements.

### Eligible contribution events

Verified accepted work; useful iterative improvements; high-quality reviews; documented reusable processes; onboarding that results in meaningful contribution; verified product/policy gap resolution; approved community improvement; authorized mentoring; and accepted technical, creative or operational work.

Every event must identify actor, organization, event type, product/lane, evidence reference, timestamp, verifier, quality result, policy version and dispute/correction history.

## 5. Central authorization and SAAAE

All protected product lanes call one server-side Authorization Service. Product clients do not reproduce the policy formula and cannot authorize themselves.

Each decision checks:

- Authenticated identity, account and organization status.
- Current Loyalty Score and credential freshness.
- Required quality floor and lane-specific qualification.
- RBAC role and ABAC attributes.
- Risk/fraud indicators and sanctions.
- Required agreement, consent, approval and approval expiry.
- Exact product, resource, operation, environment and capacity.
- Policy version and current revocation state.

Decision values: `ALLOW`, `DENY`, `PENDING_REVIEW`, `EXPIRED`, `SUSPENDED`. Every decision includes reason code, policy version and audit reference. Recheck immediately before the protected operation. Fail closed when identity, policy, approval, audit or revocation checks are unavailable.

Lanes include creative/community, Capital Bank, Buy Credits/subscriptions, gift cards, API, A&R, grants, loans, governance and sponsor/impact programs.

Loyalty must never gate access to a member's own property or funds, contractual entitlements, statutory/consumer rights, privacy rights, required disclosures, security/correction procedures, appeals/disputes or legally protected accommodations.

## 6. Reputation credentials and governance

Use non-transferable, decayable reputation credentials as the initial implementation. Do not launch freely tradable reputation tokens. Reputation cannot be bought, sold, transferred, or treated as ownership of bank deposits, equity, profits, customer money or guaranteed financial rights. Start with a conventional database-backed credential service; any later cryptographic proof must preserve privacy and revocation.

### Three governance chambers

- **Community Council:** community standards, participation and community-funding priorities.
- **Creator & A&R Council:** creative development, creator support, production and portfolio-development recommendations.
- **Institutional Stewardship Council:** finance, privacy, security, legal/regulatory compliance and risk.

Voting eligibility is reputation-based and policy-versioned. Credentials are non-transferable and influence decays. Quadratic voting may be used for selected community-budget decisions. Delegation is capped and revocable. Conflicts must be disclosed; quorum, abstentions, recusal and voting records are auditable. Financial, legal and security decisions remain with accountable authorized decision-makers. Governance cannot override law, fiduciary duties, signed agreements or security controls.

Constitution amendments require authenticated proposals, authorship, evidence, impact/risk assessment, notice/review period, qualified participation, chamber approvals, institutional compliance review, versioned publication and effective date.

## 7. Separate capital and value ledgers

Never combine these balances or treat them as interchangeable:

| Ledger / workflow | Meaning | Core controls |
|---|---|---|
| Grant Capital | Restricted, non-repayable award funds | Eligibility, award agreement, restrictions, expenditure evidence, reporting and closeout |
| Loan Capital | Borrowed funds and repayment obligation | Identity, underwriting, affordability, disclosures, signed contract, servicing and repayment |
| A&R Legacy | Creative investment/contractual backing | Proposal, creative assessment, investment authority, contract, recoupment and revenue reconciliation |
| Internal Capital Allocation | Discretionary internal support or approved budget | Allocation ceiling, dual approval, purpose restriction, ledger, reconciliation and reversal |
| Virtual Credits | Non-cash platform usage/demo units | Clear no-cash-value notice, non-transferability, usage rules and separate virtual ledger |
| Customer Payments / Settlement | Actual provider-handled money | Authorized processor/bank, signed webhooks, idempotency, refunds, settlement and reconciliation |
| Gift Card / Promotional Benefit | Inventory-backed third-party or funded benefit | Supplier/issuer authority, inventory, restrictions, issuance, redemption and liability |
| Payroll / Compensation | Employee or contractor obligations | Separate payroll provider, tax and employment compliance |

A Loyalty Score may govern consideration in discretionary programs but cannot replace grant criteria, underwriting, affordability, securities eligibility, contractual terms or guarantee an award, loan or investment. No client-side balance writes. Every value-bearing operation requires idempotency, atomic ledger posting, audit, fraud controls and reconciliation.

## 8. Sponsor and community impact network

Program brand: **LINGO LEGACY — THE LOYALTY LEGACY INITIATIVE**.

Potential program areas: entrepreneurship education, technology/digital literacy, creative arts/media, financial literacy, career exploration, mentorship, workforce readiness and approved scholarships/achievement grants.

Sponsor package concepts: Founding Community Partner; Future Founders Sponsor; Technology Access Sponsor; Creative Futures Sponsor; Capital Literacy Sponsor; Legacy Impact Sponsor. Each agreement must define amount, approved use, deliverables, recognition, reporting, privacy, term, renewal, unused funds and termination/refund. Sponsors receive aggregate impact reporting, not unrestricted participant data. Sponsorship cannot buy Loyalty Score, votes, capital decisions or preferential individual treatment.

### Big Brothers Big Sisters exploration

Explore local and national pathways separately and in parallel:

- **Local:** Big Brothers Big Sisters Independence, Philadelphia-area — evaluate mentorship, workplace/career exposure, technology, creative and entrepreneurship activities. Partner information: https://independencebigs.org/partners/ and https://independencebigs.org/programs/.
- **National:** Big Brothers Big Sisters of America — evaluate national alignment, scalable sponsorship and affiliated-agency support: https://www.bbbs.org/.

These are exploration targets only. No partnership, endorsement, sponsorship, program participation or funding is established. Verify current contacts, requirements and agency status before outreach.

Youth safeguarding is mandatory: partner-approved screening/background checks, mentor selection/matching, guardian consent where required, age-appropriate activity, supervision/reporting, secure youth data, contact boundaries, incident escalation and independent partner oversight. Minors must never receive commercial Loyalty scoring, financial qualification or public reputation rankings. Mentorship and education access cannot depend on purchases or engagement metrics.

## 9. Event and audit architecture

Append-only events are required for contribution submission/verification, quality assignment/correction, score recalculation, privilege decisions, governance proposals/votes/policy approvals, capital allocation/recovery, sponsor receipts, program expenditure and outcome verification.

Required fields: event ID; actor/organization; event type; product/lane; source/evidence reference; timestamps; policy version; previous/resulting state; authorization decision; approval references; integrity hash; correction/dispute references.

Append-only event history does not mean personal data is retained forever. Apply data minimization, access controls, retention schedules, correction/deletion and legal preservation. Store sensitive identity/financial data separately. Audit exports are purpose-limited and permission-controlled.

## 10. Logical service boundaries

1. Identity & Organization.
2. Contribution Evidence.
3. Quality Gate / Creation Authorization.
4. Loyalty Score.
5. Reputation Credential.
6. Governance Proposal & Voting.
7. Central Authorization / SAAAE.
8. Capital & Financial Ledgers.
9. Sponsor & Impact Management.
10. Immutable Event & Audit.
11. Reporting & Analytics.

Reuse existing identity, SAAAE, ledger and audit components where they meet the contract. Do not create a second identity provider, approval ledger, control plane or primary database without an accepted architecture decision. Use authenticated versioned APIs and signed events, least privilege, idempotency, concurrency-safe balance updates, monitoring, backups and recovery.

## 11. Delivery sequence and acceptance

- **P0 — Source recovery and baseline:** recover Credit A&R Bank source; inspect its 1–5 Gate, files, data model and runtime; inspect existing 1–5 quality process, 1–5 scoring and Buy Credits flows; inventory existing ledger/SAAAE services; preserve all working assets.
- **P1 — Evidence and Loyalty foundation:** version contribution events; implement score reconstruction, dimensions, decay, caps, quality assessment, appeals and anti-gaming.
- **P2 — Authorization integration:** central policy contract; server-side lane checks; fail-closed behavior; stale/revoked credential, replay, concurrency and negative tests.
- **P3 — Reputation governance:** credentials, proposals, voting, delegation, chamber boundaries, conflict controls and constitution; shadow mode before any privilege enforcement.
- **P4 — Audit and transparency:** append-only event history, integrity, exports, policy versioning and reconciliation tests.
- **P5 — Sponsor and impact:** local/national partner materials, sponsor agreements, restricted-fund accounting, safeguarding, privacy and formal partner approvals.
- **P6 — Pilot:** test score recalculation, decay, revocation, disputes, manipulation, governance capture, capital ledger separation, audit exports and security.
- **P7 — Certification and promotion readiness:** engineering acceptance, independent security/privacy/legal review, provider/partner permissions, operational readiness, rollback and explicit release authorization.

Acceptance requires: original gate preserved and source verified; listening evidence server-validated; 4/5 unlock rule correctly enforced; Loyalty Score reconstructable and payment-independent; quality floor and thresholds versioned; central authorization across all protected lanes; client manipulation blocked; protected rights preserved; credentials non-transferable/revocable; governance safeguards pass; financial ledgers remain distinct; allocations are concurrency-safe; sponsor funds are traceable; youth data is protected; audit reconciles; denials fail closed; and a release record identifies exact source, artifact, environment, reviewer and authorization.

## 12. Current evidence and blockers

- The existing Credit A&R Bank source location is not yet recovered; do not claim the original app has been inspected or accepted.
- Draft Core PR #698 now contains a pure weighted Loyalty Score calculator, proposed privilege-eligibility evaluator, contribution-event schema and trusted SAAAE-context bridge. Its isolated local tests pass 17/17; hosted CI remains blocked before job creation. This is a foundation, not a durable evidence pipeline or active policy.
- Current Core Cloudflare staging schemas show virtual loyalty/game ledgers, not a verified Capital Bank, grant, loan, A&R investment or Buy Credits payment lifecycle.
- Existing SAAAE staging resources exist, but authenticated end-to-end acceptance and independent security review remain outstanding.
- Current GitHub Actions job admission is blocked by `startup_failure` with zero jobs/artifacts in the latest inspected Core, Web and Enterprise runs. No tests are claimed from those runs.
- No actual bank charter, customer deposit, loan, grant disbursement, A&R investment, sponsor commitment or funded balance is established by this packet.
- Production remains PROTECTED HOLD. No production deployment, data migration, live payment, deposit-taking, loan disbursement, securities/investment activity, funds transfer, partner commitment or legal filing is authorized by this packet.

**Governing principle:** LOYALTY IS THE STANDARD. EVIDENCE IS THE PROOF. AUTHORIZATION IS THE CONTROL.
