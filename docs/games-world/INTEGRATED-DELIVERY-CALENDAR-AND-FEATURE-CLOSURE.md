# LINGO GAMES WORLD — Integrated Delivery Calendar and Feature Closure Matrix

**Schedule baseline:** Sunday, 2026-11-29, 7:33 PM EST (America/New_York).
**Planning timezone:** America/New_York (EST/EDT as applicable).
**Schedule type:** Target work windows and acceptance gates, not a claim that work has already run or that external blockers are cleared.
**Program owner:** THE LINGO LEGACY.
**Parent work order:** Core issue #692.
**Master program:** Core PR #693.
**Production posture:** Protected Hold. No production deploy, live payments, cash-out, deposits, real-money wagering, prize redemption, or card issuance authorized by this schedule.

## 1. Delivery objective

Complete each original LINGO title as an independently runnable, polished standalone game, then connect accepted titles to LINGO Games World. Close the full platform feature set previously requested: LINGO ID, standalone guest play, cloud/local save, XP, achievements, scoreboards, leaderboards, rewards room, referrals, sign-ups, notifications/reminders, quests/challenges, events/tournaments, friends/parties, stores and digital upgrades, telemetry, moderation/reporting, support, admin controls and virtual wallet/ledger views.

Every feature must have a working UI, service contract, persistence model, authorization rules, abuse controls, tests, and acceptance evidence. A menu item or mock screen is not a completed feature.

## 2. Timebox convention and baseline

The program clock starts at **2026-11-29 19:33 EST**. The first recorded setup step (program scope, game catalog and work order) began at that time. The next scheduled staffed work window is Monday 2026-11-30 at 09:00 EST. All due times below are Eastern Time.

Timeboxes are targets. Actual completion dates depend on source inventory, build dependencies, functioning CI, asset rights, provider access and independent acceptance. If a gate fails, record the blocker and reforecast; do not mark the task complete to preserve a date.

## 3. Integrated schedule

| Date / time (EST) | Work block | Required output / exit criteria |
|---|---|---|
| Sun Nov 29, 7:33–8:30 PM | Program kickoff and baseline | Master work order, canonical 13-title starting list, additional-project register, delivery principles and evidence rules recorded. |
| Mon Nov 30, 9:00–11:00 AM | Repository and artifact inventory | Enumerate all known repositories, branches, PRs, game specs, assets, routes, build systems and existing tests; map each game to its authoritative source. |
| Mon Nov 30, 11:00 AM–1:00 PM | Standalone readiness audit | Per-title status: design, prototype, runnable, buildable, tested, deployed; capture commit and artifact evidence; identify duplicates and naming conflicts without merging. |
| Mon Nov 30, 2:00–4:00 PM | Defect and dependency register | Prioritized P0/P1/P2 defects, shared blockers, CI/G02 dependencies, missing assets, unverified services, security/privacy gaps. |
| Mon Nov 30, 4:00–5:30 PM | Acceptance baseline | Per-title definition of done, test matrix, owner/workstream, estimates and evidence packet template. Publish inventory snapshot. |
| Tue Dec 1, 9:00 AM–12:00 PM | Registry and contracts | Canonical game IDs, registry → contract → destination routing, versioned API contracts, title-specific save namespaces and ownership map. |
| Tue Dec 1, 1:00–5:00 PM | Runtime and identity architecture | Standalone runtime bootstrap, guest mode, LINGO ID opt-in, consent, profile, recovery and account lifecycle contracts. |
| Wed Dec 2, 9:00 AM–12:00 PM | Progression/economy architecture | XP, achievements, quests, virtual currency types, grant/reversal ledger, server-authoritative scoring/reward contracts and anti-abuse rules. |
| Wed Dec 2, 1:00–5:00 PM | Social and engagement architecture | Leaderboard, scoreboard, referrals, notification/reminder, friends, party, events/tournament, moderation/reporting and admin contracts. |
| Thu Dec 3, 9:00 AM–1:00 PM | Slot core loop | Validate That's My Lingo and LINGOslots source; preserve approved 5×3/20-payline Option 2 contract; implement/fix spin state, integer/fixed-point math, result record and demo balance handling. |
| Thu Dec 3, 2:00–5:00 PM | Slot test vectors | Deterministic seeds, payline/math tests, boundary cases, repeated-click/idempotency tests, no-negative-demo-balance tests and virtual-only labels. |
| Fri Dec 4, 9:00 AM–1:00 PM | Card game core loop | Spades deck integrity, shuffle/deal, bidding, trick legality, follow-suit, trump, nil/variant rules, partnership scoring and hand/game end. |
| Fri Dec 4, 2:00–5:00 PM | Card game AI and QA | Bot behavior, timeouts, hints, tutorial, score explanation, rematch, reproducible rule tests. |
| Sat Dec 5, 10:00 AM–2:00 PM | Slot/card integration checkpoint | Both game vertical slices build and launch independently; capture test output and known defects. If not runnable, keep status blocked and reforecast. |
| Sun Dec 6, 10:00 AM–1:00 PM | Games World portal | Catalog, search, categories, title pages, version/status, launch destinations, featured/recently-played collections and per-game support routes. |
| Mon Dec 7–Wed Dec 9, 9:00 AM–5:00 PM daily | Standalone arcade/adventure wave A | Tricia's Escape, Doughboy's Oasis, Crazy Weasols: complete one bounded playable loop per title, state transitions, score/progression, pause/restart/save and genre-specific test coverage. |
| Thu Dec 10–Sat Dec 12, 9:00 AM–5:00 PM daily | Standalone narrative/puzzle wave B | Silly in Philly, Jersey Shore: The Undead, UhNo Lingo University, Lingo Eruptions and Cashman Lingo Mania: playable vertical slices, rules/level validators, persistence and accessibility baseline. |
| Sun Dec 13, 10:00 AM–2:00 PM | Kotton's Code and additional projects | Audit Kotton's Code engine/PRs; distinguish OASIS: Crews & Legacies, Multiplayer Rap Arena, Auto Racing Universe, LINGO Impact and Lingo Lions; assign canonical ownership and separate backlogs. |
| Mon Dec 14–Tue Dec 15, 9:00 AM–5:00 PM | Rewards and progression implementation | XP ledger, achievements, quest/challenge progress, reward grant/reversal, reward history, Rewards Room, caps, eligibility, abuse controls and per-title namespace. |
| Wed Dec 16, 9:00 AM–5:00 PM | Referrals and signup attribution | Invite links/codes, referral attribution, signup conversion, eligibility, one-time rewards, fraud/duplicate-account checks, referral status and referral history. |
| Thu Dec 17, 9:00 AM–5:00 PM | Leaderboards and scoreboards | Weekly/all-time/friends boards, per-game scoreboards, ranking rules, tie-breaks, season reset, privacy controls, anti-cheat and server-verified submissions. |
| Fri Dec 18, 9:00 AM–5:00 PM | Notifications, reminders and social | Notification center/preferences, opt-in reminders, friend requests, parties, events, tournament schedules, moderation/report/block controls and support escalation. |
| Sat Dec 19, 10:00 AM–2:00 PM | Store and virtual wallet views | Cosmetic/avatar/frame/emote/title unlocks and digital upgrades; separate Demo Coins, Loyalty Bucks, Lingo Tokens and XP; transaction history and virtual ledger. |
| Sun Dec 20, 10:00 AM–2:00 PM | Analytics and admin | Privacy-minimized telemetry, funnels, retention, referral conversion, game health, reward liability views, admin roles, audit trail and feature flags. |
| Mon Dec 21–Wed Dec 23, 9:00 AM–5:00 PM | Cross-game integration | LINGO ID opt-in, save sync, achievements, quests, referrals, leaderboards and notifications integrated through versioned contracts; each game must remain playable if shared services fail. |
| Thu Dec 24–Sun Dec 27 | Stabilization / controlled holiday window | Defect triage, build reproducibility, save migration/recovery, offline/reconnect, regression and documentation. No date-based pressure to bypass quality gates. |
| Mon Dec 28–Wed Dec 30, 9:00 AM–5:00 PM | Security, privacy and abuse testing | Authorization, data isolation, account lifecycle, rate limits, bot/fraud, leaderboard manipulation, referral abuse, moderation, privacy/retention and incident paths. |
| Thu Dec 31–Sun Jan 3 | Release hardening window | Regression, accessibility, content/age review, asset rights, localization readiness, performance profiling, crash/error paths and release documentation. |
| Mon Jan 4–Wed Jan 6, 9:00 AM–5:00 PM | Device and platform QA | iPhone, Android, tablet, supported browsers, keyboard/touch/controller; LG webOS feasibility and remote navigation assessment per title. |
| Thu Jan 7–Fri Jan 8, 9:00 AM–5:00 PM | Performance and compatibility | Startup, memory, frame pacing, network resilience, asset streaming, battery/thermal behavior, responsive layout and offline recovery. |
| Mon Jan 11–Wed Jan 13, 9:00 AM–5:00 PM | Independent acceptance | Per-title unit/integration/E2E evidence, manual QA records, security/accessibility/rights sign-off, exact build SHA and rollback target. |
| Thu Jan 14, 9:00 AM–5:00 PM | Release-candidate review | Candidate status assigned only to titles that pass; remaining titles stay in active completion with blocker and reforecast. |
| Fri Jan 15, 9:00 AM–12:00 PM | Portfolio release decision | Evidence review, accepted-game catalog selection, staged-release recommendation and authorization register. No production promotion without release authority. |

## 4. Required feature completion matrix

### Player identity and onboarding
- Guest/demo play without forced account creation where suitable.
- LINGO ID opt-in, email/phone verification, secure sign-in, recovery, consent and account deletion/export.
- Profile, avatar, username, privacy, parental/age controls where applicable.
- Signup attribution and referral deep links.
- Per-game first-run tutorial and clear game rules.

### Progression and rewards
- XP and levels; achievements, badges, titles, cosmetics and unlocks.
- Daily/weekly quests, challenges, streaks, events and tournaments.
- Rewards Room with earned, pending, claimed, expired and reversed states.
- Reward eligibility, caps, event rules, grant/reversal audit and anti-fraud controls.
- Demo Coins, Loyalty Bucks and Lingo Tokens remain clearly virtual, non-cash, non-transferable and non-redeemable.
- No cash prizes, real-money wagering, paid spins, cash-out or real-money payouts.

### Leaderboards and scoreboards
- Per-title weekly, all-time, friends and event rankings where genre-appropriate.
- Scoreboard dashboards, match history, player stats, season history and achievement progress.
- Server-authoritative score submissions, replay/seed evidence where possible, anti-cheat, tie rules, moderation and opt-out/privacy settings.
- No cross-game ranking that unfairly compares unrelated scoring systems.

### Referrals and community growth
- Invite code/link, share sheet, attribution, signup and qualifying-activity states.
- Referral reward only after valid criteria; prevent self-referrals, duplicate accounts, scripted signups and circular referrals.
- Referral dashboard with invited, joined, qualified, rewarded, rejected and disputed states.
- Campaign/QR/landing-page source attribution, opt-in consent and rate limits.

### Notifications, reminders and communications
- In-app notification inbox, push/email preferences, opt-in reminders, quiet hours, deep links and delivery status.
- Event, quest, reward, referral, friend and security notifications.
- User-controlled frequency and unsubscribe/preferences.
- No spam, dark patterns or misleading urgency.

### Social, multiplayer and moderation
- Friends, invitations, parties, private/public rooms where game design supports them.
- Matchmaking, reconnect, session timeout, block, mute, report, moderation queue and appeals.
- Chat/voice safety and age-appropriate defaults.
- Multiplayer state and results validated server-side.

### Store and virtual wallet
- Digital-only products/upgrades: cosmetics, avatars, themes, emotes, convenience unlocks where fair.
- Clear purchase disclosure, entitlement ledger, refund/restore handling where platform rules require.
- Virtual wallet displays Demo Coins, Loyalty Bucks, Lingo Tokens and XP separately.
- Bank/ledger dashboard is a transparent virtual transaction history and reconciliation view only in this program.
- Deposits, withdrawals, cash-out, real-money wagering and financial execution stay disabled. Payroll wages are never game rewards.

### Admin, analytics and operations
- Role-based access, approvals, audit logs, feature flags and per-title kill switches.
- Reward issuance, referral campaign, leaderboard season and moderation administration.
- Funnel, acquisition, activation, retention, referral conversion, gameplay health, crash and performance dashboards.
- Privacy-minimized telemetry, consent, retention and deletion controls.

## 5. Per-title completion gates

Each of the 13 canonical titles and each additional confirmed game gets its own:
1. Canonical ID and approved game bible.
2. Standalone boot-to-results playable loop.
3. Gameplay rules/mechanics tests.
4. Save/reload and offline/reconnect tests.
5. Visual/audio asset and rights manifest.
6. Accessibility and content-rating review.
7. Security/privacy and abuse review.
8. Browser/device matrix.
9. Reproducible build and artifact checksum.
10. Independent acceptance record and rollback plan.

The title's shared-feature status must be explicit: Not Applicable, Not Started, In Progress, Verified, or Blocked. Do not mark every game as having multiplayer, referrals, store purchases or leaderboards if that genre does not use the feature.

## 6. Dependencies and critical path

- GitHub Actions/G02 runner must instantiate jobs and produce retrievable logs/artifacts before CI-dependent acceptance can pass.
- Existing game repositories and PRs must be inspected before replacing or duplicating implementations.
- The canonical game ledger has unresolved title/rules conflicts, including That's My Lingo historical 5-reel vs approved 5×3/20-payline contract, UhNo naming variants, and Lingo Eruptions/Lingo Lions identity.
- Cloudflare/Firebase/identity/payment provider credentials and staging projects must be verified before provider-backed tests.
- No payment provider is required for virtual-only game rewards. Do not delay game loop work waiting for card issuing.
- Apple/Google/LG distribution requires platform accounts, packaging, certification, privacy disclosures and store review; schedule does not imply approval.
- CI failure, missing credentials, unclear IP rights, unsafe content or failed QA moves the affected task to Blocked and triggers a dated reforecast.

## 7. Ambiguous feature wording

The user's recent phrase included “removers.” The prior conversation evidence clearly supports reminders/notifications, referral tools, rewards, leaderboards, scoreboard dashboard, bank/ledger view, sign-ups and stores. “Removers” was not established as a canonical feature. Track reminders/notifications and moderation/report/block/removal controls as separate defined capabilities; preserve the ambiguous term in the decision log until clarified.

## 8. Reporting cadence

- Daily start-of-day: planned tasks, owner, dependency and acceptance test.
- Midday: evidence-backed progress and blockers.
- End-of-day: completed artifacts/commits, test runs, remaining defects, revised ETA and next-day plan.
- Weekly: portfolio dashboard by title, feature, risk, platform and release gate.
- No completion percentage without a defined denominator and evidence; report counts/status instead where possible.

## 9. Status at schedule creation

This calendar is a planning baseline. It does not claim the listed tasks after kickoff have been executed. At creation, the repository game ledger records most canonical titles as design specs or previews and states build/test/deployment evidence is not verified. Current CI startup failures remain a critical dependency. All dates are targets pending Wave 0 inventory and re-estimation.

## 10. User decision log

- Preserve every standalone game and its original IP.
- Complete every title independently before connecting it to the wider Games World.
- Include rewards, referrals, leaderboards, scoreboards, notifications/reminders, sign-ups, social features, store, virtual wallet and dashboard/ledger features as applicable.
- Digital products/upgrades only; no real-money wagering, cash prizes, cash-out or payouts.
- Do not activate deposits/withdrawals or real-money financial execution.
- LINGO ID and Universal Wallet integration must respect the Registry → Contract → Destination routing spine.
- Maintain evidence → verification → acceptance → authorization → promotion.
- Production remains Protected Hold.
