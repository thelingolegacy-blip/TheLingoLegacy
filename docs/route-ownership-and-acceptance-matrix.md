# LINGO LEGACY — Route Ownership & Acceptance Matrix

**Audit date:** 2026-12-10 / provider timestamps may be UTC 2026-12-11  
**Status:** READ-ONLY INVENTORY · ROUTE ACCEPTANCE NOT COMPLETE  
**Release posture:** PROTECTED HOLD · G02 FAIL / UNVERIFIED

## Purpose and decision rule

This register separates three things that must not be conflated:

1. **Configured edge route** — a Cloudflare route pattern is attached to a Worker script.
2. **Source route** — a repository contains a page, route handler, or dynamic route definition.
3. **Accepted live route** — the exact hostname/path is verified through redirects, status, content, auth behavior, browser/device checks, and an owner-approved rollback path.

A configured edge route does not prove that the intended application owns the request. A source route does not prove that the source is deployed. A crawler's inability to open a URL is not proof of HTTP 404 or outage.

## Cloudflare edge route inventory

Read-only Cloudflare inventory returned 29 route rules (live API snapshot 2026-12-13) for zone `thelingolegacy.com`. No route, DNS, Worker, Pages, Access, or production setting was changed.

| # | Pattern | Assigned Worker | Ownership / acceptance disposition |
|---:|---|---|---|
| 1 | `thelingolegacy.com/*` | `thelingolegacyv-5` | Apex catch-all; canonical production candidate; exact deployed source/commit and app route ownership still need correlation. |
| 2 | `thelingolegacy.com/` | `thelingolegacyv-5` | Apex root exact rule; precedence relative to catch-all must be tested. |
| 3 | `www.thelingolegacy.com/*` | `thelingolegacyv-5` | WWW catch-all; canonical redirect/canonical-host behavior must be tested. |
| 4 | `theriseofzavione.thelingolegacy.com/*` | `thelingolegacyv-5` | Product host; app owner and canonical destination require acceptance. |
| 5 | `thats-my-lingo.thelingolegacy.com/*` | `thelingolegacyv-5` | That’s My Lingo host; demo-only / no real-money behavior remains a product constraint. |
| 6 | `sparkling-rain.thelingolegacy.com/*` | `thelingolegacyv-5` | Host mapped to shared Worker; product ownership and destination require confirmation. |
| 7 | `therealzavione.thelingolegacy.com/*` | `thelingolegacyv-5` | Host mapped to shared Worker; product ownership and destination require confirmation. |
| 8 | `lingo.thelingolegacy.com/*` | `thelingolegacyv-5` | Brand host; app ownership and canonical redirect require acceptance. |
| 9 | `cyber.thelingolegacy.com/*` | `thelingolegacyv-5` | Product host; app ownership and canonical destination require acceptance. |
| 10 | `solar.thelingolegacy.com/*` | `thelingolegacyv-5` | Product host; app ownership and canonical destination require acceptance. |
| 11 | `drip.thelingolegacy.com/*` | `thelingolegacyv-5` | Product host; app ownership and canonical destination require acceptance. |
| 12 | `site.thelingolegacy.com/*` | `thelingolegacyv-5` | Site host; source/deployment mapping requires acceptance. |
| 13 | `luxe.thelingolegacy.com/*` | `thelingolegacyv-5` | Product host; source/deployment mapping requires acceptance. |
| 14 | `web.thelingolegacy.com/*` | `thelingolegacyv-5` | Web host; source/deployment mapping requires acceptance. |
| 15 | `hub.thelingolegacy.com/*` | `thelingolegacyv-5` | Hub host; source/deployment mapping requires acceptance. |
| 16 | `v4.thelingolegacy.com/*` | `thelingolegacyv-5` | Versioned host; supported-version and retirement policy require confirmation. |
| 17 | `v3.thelingolegacy.com/*` | `thelingolegacyv-5` | Versioned host; supported-version and retirement policy require confirmation. |
| 18 | `ai.thelingolegacy.com/*` | `thelingolegacyv-5` | AI host; auth, data boundary and product owner require acceptance. |
| 19 | `blog.thelingolegacy.com/*` | `thelingolegacyv-5` | Blog host; content source and canonical URL require acceptance. |
| 20 | `launch.thelingolegacy.com/*` | `lingo-static-backup-proxy` | Separate backup/proxy Worker; origin, freshness, and failover behavior require independent test. |
| 21 | `atlas.thelingolegacy.com/*` | `lingo-ecosystem-atlas` | Separate atlas Worker; source, freshness and links require acceptance. |
| 22 | `saaae-staging.thelingolegacy.com/*` | `lingo-saaae-staging` | Staging-only boundary; MFA, Access policy, positive/negative tests and audit evidence required. |
| 23 | `thelingolegacy.com/integration-configurations` | `lingo-integration-config-404` | Explicit deny/404 handler; verify expected status/body and ensure secrets/config never leak. |
| 24 | `thelingolegacy.com/integration-configurations/` | `lingo-integration-config-404` | Explicit deny/404 handler; verify trailing-slash behavior. |
| 25 | `thelingolegacy.com/integration-configurations/*` | `lingo-integration-config-404` | Explicit deny/404 handler; verify wildcard precedence and no bypass. |
| 26 | `www.thelingolegacy.com/integration-configurations` | `lingo-integration-config-404` | Explicit deny/404 handler; verify WWW exact behavior. |
| 27 | `www.thelingolegacy.com/integration-configurations/` | `lingo-integration-config-404` | Explicit deny/404 handler; verify WWW trailing-slash behavior. |
| 28 | `www.thelingolegacy.com/integration-configurations/*` | `lingo-integration-config-404` | Explicit deny/404 handler; verify WWW wildcard precedence and no bypass. |
| 29 | `resilience.thelingolegacy.com/*` | `lingo-resilience-gateway` | Dedicated resilience gateway; verify owner, upstream, timeout/failover behavior, health signals, and rollback in isolated preview. |

**Inventory delta resolved:** The 2026-12-13 live provider export identifies the previously unlisted 29th route as `resilience.thelingolegacy.com/*` → `lingo-resilience-gateway` (route ID `5d89b626c97b499191ee36b7435f9b64`). This resolves the count discrepancy only; it does not establish business ownership or behavioral acceptance.

**Important:** This matrix preserves the inventory returned by the provider. It does not assert that every listed host is an intended active product, nor that the route patterns have been behaviorally tested. Confirm exact route order/precedence with Cloudflare's effective matching behavior before any change.

## Source route inventory — TheLingoLegacy-Web

The inspected Web repository is `thelingolegacy-blip/TheLingoLegacy-Web`. The default-branch tree contained the following App Router pages and route handlers at audit time. This is source inventory, not deployment proof.

| Source path | Route / role | Acceptance status |
|---|---|---|
| `app/page.tsx` | `/` home | Source exists; deployed ownership differs from current public homepage content and needs reconciliation. |
| `app/dashboard/page.tsx` | `/dashboard` | Runtime/auth acceptance pending. |
| `app/ecosystem/page.tsx` | `/ecosystem` | Runtime acceptance pending. |
| `app/experience-preview/page.tsx` | `/experience-preview` | Feature-branch route; do not assume production deployment. |
| `app/games/page.tsx` | `/games` | Runtime acceptance pending. |
| `app/games/[slug]/page.tsx` | `/games/:slug` | Dynamic slug matrix required. |
| `app/library/page.tsx` | `/library` | Public crawl observed redirect to `/library/`; verify origin response and canonical behavior. |
| `app/lingoreads/page.tsx` | `/lingoreads` | Runtime acceptance pending. |
| `app/lingoreads/[title]/page.tsx` | `/lingoreads/:title` | Dynamic title matrix required. |
| `app/login/page.tsx` | `/login` | Auth integration and negative-path acceptance pending. |
| `app/signup/page.tsx` | `/signup` | Auth integration and negative-path acceptance pending. |
| `app/loyalty-cycles/page.tsx` | `/loyalty-cycles` | Runtime acceptance pending. |
| `app/roadmap/page.tsx` | `/roadmap` | Runtime acceptance pending. |
| `app/social/page.tsx` | `/social` | Runtime/auth acceptance pending. |
| `app/stores/page.tsx` | `/stores` | Runtime acceptance pending. |
| `app/stores/[store]/page.tsx` | `/stores/:store` | Dynamic store slug matrix required. |
| `app/theater/page.tsx` | `/theater` | Runtime acceptance pending. |
| `app/wallet/page.tsx` | `/wallet` | Auth, data isolation and financial-action guardrails required. |
| `app/worlds/layout.tsx` | Worlds shared layout | Navigation/accessibility acceptance pending. |
| `app/worlds/kottons-code/page.tsx` | `/worlds/kottons-code` | Runtime acceptance pending. |
| `app/worlds/kottons-code/layout.tsx` | Kotton’s Code layout | Navigation/accessibility acceptance pending. |
| `app/worlds/legacy-legends/page.tsx` | `/worlds/legacy-legends` | Runtime acceptance pending. |
| `app/worlds/lingo-city/page.tsx` | `/worlds/lingo-city` | Runtime acceptance pending. |
| `app/worlds/loyalty-lane/page.tsx` | `/worlds/loyalty-lane` | Runtime acceptance pending. |
| `app/worlds/shadow-noir/page.tsx` | `/worlds/shadow-noir` | Runtime acceptance pending. |
| `app/worlds/sonic-boom/page.tsx` | `/worlds/sonic-boom` | Runtime acceptance pending. |
| `app/worlds/thats-my-lingo/layout.tsx` | That’s My Lingo layout | Demo-only rules and navigation acceptance pending. |
| `app/worlds/thats-my-lingo/page.tsx` | `/worlds/thats-my-lingo` | Runtime acceptance pending. |
| `app/worlds/uhoh-university/page.tsx` | `/worlds/uhoh-university` | Runtime acceptance pending. |
| `app/api/health/route.ts` | `/api/health` | Response contract, dependency disclosure and no-secret checks pending. |
| `app/assets/[...path]/route.ts` | `/assets/:path*` | Path traversal, content-type, cache and access tests pending. |

Core contains the Flutter project and Worker source; Enterprise contains governance/infrastructure foundations. Their inspected trees did not establish a second complete web frontend route tree. The deployed production application has not been conclusively mapped to the Next.js source above.

## Public surface observations

The public crawler successfully retrieved:
- `https://thelingolegacy.com/` — casino/game-floor oriented homepage.
- `https://thelingolegacy.com/thats-my-lingo/` — That’s My Lingo entertainment surface; copy describes demo-only / no real-money behavior.
- `https://thelingolegacy.com/casino/` — play-money mini-game surface; copy states no deposits, withdrawals or cash prizes.
- `https://thelingolegacy.com/studio-production/` — Studio Production Framework.
- `https://thelingolegacy.com/living-universe/` — Living Universe Engine; copy says account model remains contractual until auth/backend activation.
- `https://thelingolegacy.com/universe/` — Universe Map.
- `https://thelingolegacy.com/library/` — Stories & Books surface.

Direct crawler opens for several Next.js paths returned tool-level internal errors. That is **inconclusive**: it is not a verified HTTP response and must not be labeled 404 or outage. The observed public paths above and the Web repository route family are not yet proven to be the same deployed app.

## Route acceptance tiers

| Tier | Gate | Required evidence | Exit criterion |
|---|---|---|---|
| T0 — Inventory | Discover routes and owners | Cloudflare route export, DNS snapshot, Pages/Worker inventory, repository path and commit | Every hostname/path has an owner or explicit UNKNOWN; no inferred ownership. |
| T1 — Static/source | Verify route implementation | Exact commit, source path, build output, static tests, dynamic slug fixtures | Required paths exist and source checks pass on the exact candidate commit. |
| T2 — Preview runtime | Verify deployed candidate | Preview URL, deployment ID, source SHA correlation, HTTP status/headers/body, redirect chain, logs | Every route responds as designed in isolated preview; failures have reproducible evidence. |
| T3 — Security/access | Verify boundaries | Access policy export, MFA tests, auth positive/negative tests, secret-leak scans, CORS/cache/header checks | No unauthorized path, data leakage, open staging bypass or privilege escalation. |
| T4 — Device/UX | Verify real user journey | Browser matrix, iOS/Android viewport, keyboard/remote navigation where relevant, accessibility and performance reports | Critical flows work on declared target devices with no P0/P1 defects. |
| T5 — Independent acceptance | Review evidence independently | Reviewer identity, test artifacts/checksums, issue disposition, rollback rehearsal | Independent reviewer signs the exact SHA and route set; all exceptions documented. |
| T6 — Release authorization | Human release gate | Approved change set, deployment plan, rollback plan, change window, owner authorization | Explicit release authorization for exact SHA and exact route set. |
| T7 — Production verification | Verify after release | Production deployment ID, route/DNS diff, smoke tests, monitoring, rollback readiness | Production behavior matches approved acceptance; no unexplained drift. |

## Required smoke-test matrix

Run each applicable case against the isolated preview first, then repeat the approved subset after production release:

1. Apex root, WWW root, HTTP-to-HTTPS, canonical host, trailing slash, query string and encoded path.
2. Every product hostname listed above; record expected application owner, destination and authentication state.
3. `/integration-configurations`, trailing slash, nested path, encoded path and WWW variants; verify deny/404 response and no configuration disclosure.
4. Dynamic slugs: known valid, unknown, case variation, encoded slash, empty slug, malformed Unicode and query-string variants for games, stores and reading titles.
5. Authenticated and anonymous access for dashboard, wallet, social and all gated worlds; verify direct deep-link behavior and return navigation.
6. Health endpoint: status, dependency degradation behavior, no secret/token/config disclosure.
7. Assets catch-all: traversal attempts, MIME types, cache policy, range requests and missing assets.
8. Security headers, CSP where configured, HSTS, framing, referrer policy, CORS, cookies, cache isolation and error-page disclosure.
9. Accessibility: keyboard-only, screen reader labels, focus order, reduced motion, contrast and mobile zoom.
10. Device QA: current iOS Safari, Android Chrome, desktop Chromium/Firefox/Safari; LG webOS only after a real webOS package exists.
11. Resilience: Worker exception, origin timeout, stale asset, rate limit and backup-proxy behavior; verify alarms and rollback.
12. Confirm no route sends That’s My Lingo into real-money wagering, cashout, deposits or prize flows.

For each test record: test ID, exact URL, environment, request method, expected result, observed result, timestamp, commit SHA, deployment ID, trace/request ID, artifact checksum, tester, defect link and disposition.

## Execution waves

### Wave A — Preserve and reconcile
- Export route/DNS/Worker/Pages/Access inventories with timestamps.
- Capture current production and preview deployment identifiers.
- Map hostname → pattern → Worker/Pages project → repository → branch/SHA → app route → environment → auth policy → owner.
- Resolve wildcard/exact route precedence without changing production.
- Mark every unresolved owner UNKNOWN.

### Wave B — Repair source and route contracts
- Fix source route omissions, incorrect links, canonical redirects and dynamic slug validation in a feature branch.
- Add automated route/link/redirect/404/security contract tests.
- Ensure the integration-configurations deny route cannot be bypassed by host, slash, encoding or wildcard precedence.
- Keep staging and production configuration isolated.

### Wave C — Restore executable CI
- Diagnose GitHub Actions startup failures at the provider admission layer.
- Require a real runner/job ID, executed steps, logs and artifacts before treating a workflow as evidence.
- Do not weaken repository protections, staging MFA or runner quarantine to manufacture a green check.

### Wave D — Preview runtime and integration
- Deploy only to an isolated preview project with production deployments disabled.
- Correlate preview deployment to exact commit SHA.
- Verify Firebase Auth and Supabase only after read-only connectivity and schema/migration inventory are available.
- Keep financial actions, payments and user data behind explicit approval and test-mode boundaries.

### Wave E — Independent acceptance
- Execute browser, device, accessibility, security, performance and recovery tests.
- Attach immutable evidence and checksums.
- Obtain independent reviewer sign-off for the exact commit and route set.

### Wave F — Human authorization and release
- Prepare a change-specific release manifest and rollback plan.
- Human owner explicitly authorizes the exact commit, environment, route/DNS diff and release window.
- Deploy only the accepted change set; verify production immediately and monitor.
- If any gate fails, stop and restore the prior known-good state.

## Current disposition

- T0 inventory: **PARTIAL / read-only snapshot captured**.
- T1 source route inventory: **PARTIAL / source paths identified**.
- T2 preview runtime: **BLOCKED for full route family / source-to-deployment correlation incomplete**.
- T3 security/access: **BLOCKED / full route-level negative testing incomplete**.
- T4 device/UX: **NOT TESTED for complete route family**.
- T5 independent acceptance: **NOT ACCEPTED**.
- T6 release authorization: **NOT AUTHORIZED**.
- T7 production verification: **NOT STARTED**.

No production route, DNS record, Worker script, Pages setting, Access policy, secret, payment, database schema or production deployment was changed in this audit.
