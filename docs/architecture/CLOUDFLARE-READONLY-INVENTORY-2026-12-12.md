# Cloudflare Read-Only Infrastructure Inventory — 2026-12-12

**Account label:** THE LINGO LEGACY  
**Scope:** Cloudflare account scripts, Pages projects, zone DNS, Worker routes and Access applications  
**Method:** Read-only Cloudflare API inventory  
**Mutation status:** NONE — no Worker, route, DNS, Pages, Access, secret, binding, database, billing or deployment changes were made.

## 1. Inventory summary

| Resource class | Returned count | Qualification |
|---|---:|---|
| Worker scripts | 15 | Script metadata read; route assignments reconciled below |
| Pages projects | 7 | Six named records and one returned record without identifying fields |
| Zone DNS records | 35 | Zone active; apex and www records proxied |
| Worker routes | 28 | One zone; exact root and wildcard mappings both present |
| Access applications | 19 | Application policies and selected MFA requirements read |

This is a configuration inventory, not runtime health, application correctness, security certification, or release acceptance.

## 2. Production website route ownership

The current route inventory maps the apex and www hostnames to Worker `thelingolegacyv-5`:

- `thelingolegacy.com/*` → `thelingolegacyv-5`
- `www.thelingolegacy.com/*` → `thelingolegacyv-5`
- `thelingolegacy.com/` → `thelingolegacyv-5`

The same Worker also owns the tracked product subdomains:

- `theriseofzavione.thelingolegacy.com/*`
- `thats-my-lingo.thelingolegacy.com/*`
- `sparkling-rain.thelingolegacy.com/*`
- `therealzavione.thelingolegacy.com/*`
- `lingo.thelingolegacy.com/*`
- `cyber.thelingolegacy.com/*`
- `solar.thelingolegacy.com/*`
- `drip.thelingolegacy.com/*`
- `site.thelingolegacy.com/*`
- `luxe.thelingolegacy.com/*`
- `web.thelingolegacy.com/*`
- `hub.thelingolegacy.com/*`
- `v4.thelingolegacy.com/*`
- `v3.thelingolegacy.com/*`
- `ai.thelingolegacy.com/*`
- `blog.thelingolegacy.com/*`

Other route owners:

- `atlas.thelingolegacy.com/*` → `lingo-ecosystem-atlas`
- `saaae-staging.thelingolegacy.com/*` → `lingo-saaae-staging`
- `launch.thelingolegacy.com/*` → `lingo-static-backup-proxy`
- Six integration-configuration path patterns on apex/www → `lingo-integration-config-404`

The exact-root and wildcard mappings overlap intentionally or historically; retain both until route ownership and request behavior are independently verified.

## 3. Worker deployment/version drift

### `thelingolegacyv-5`

- Active deployment: `ecd71a70-e476-4318-92a7-35249ced360b`.
- Active version ID: `2d161fa5-598f-4998-ada8-7ac4c72c3461`.
- Active version: **137 at 100%**.
- Latest uploaded version: **378**.
- Latest uploaded version ID: `cf7059ef-a9af-47f0-8f9f-49c5a3cad759`.
- Latest upload timestamp: `2026-11-21T18:33:17Z`.
- Active v137 alias: `security-lingo-shield-agent-access-control`.
- Latest uploaded v378 alias: `feature-tml-option2-preview-safe-rules-m-41a0`.
- Both version records currently expose the same three binding names: `ASSETS`, `CANONICAL_DOMAIN`, and `PUBLIC_SITE_URL`.
- Difference: 241 version numbers between active v137 and uploaded v378.

This is an observed upload/deployment gap, not permission to deploy v378. The different aliases mean their code intent differs; identical binding names do not prove equivalent behavior. No deployment was attempted.

### `lingo-flagship-root`

- Three uploaded versions; latest is v3.
- The current 28-route inventory does not list this script as a route target.
- An Access application named **LINGO Public Website Root — lingo-flagship-root** still exists and has a public bypass policy.

### `thelingolegacy-web`

- Three uploaded versions.
- No Worker route to this script appears in the current zone route inventory.

These discrepancies require a source → build artifact → Worker version → route → runtime provenance map. The new Web repository's Next.js App Router code must not be assumed to be the code currently served by the production Worker.

## 4. Worker script inventory

The account returned these 15 scripts:

| Worker | Observed purpose / tags | Route state |
|---|---|---|
| `asklingo-v2-staging` | askLINGO staging; disabled; no-inference | No zone route |
| `lingo-ecosystem-atlas` | Ecosystem atlas | atlas subdomain |
| `lingo-execution-staging` | Staging execution; default-deny; no-production-release | No zone route |
| `lingo-flagship-root` | Root candidate | No zone route |
| `lingo-flagship-site-preview` | Website preview | No zone route |
| `lingo-integration-config-404` | Integration configuration fallback | Six apex/www path routes |
| `lingo-liquidator-runtime-staging` | Liquidator runtime staging | No zone route |
| `lingo-resilience-gateway` | Resilience gateway | No zone route |
| `lingo-saaae-staging` | SAAAE staging; default-deny | SAAAE staging subdomain |
| `lingo-sentinel-staging` | Sentinel; read-only; no-repair; no-production-access | No zone route |
| `lingo-static-backup-proxy` | Static backup proxy | launch subdomain |
| `lingo-studio-control-center-staging` | Read-only control center staging | No zone route |
| `lingo-unified-control-tower-preview` | Control tower preview | No zone route |
| `thelingolegacy-web` | Web script | No zone route |
| `thelingolegacyv-5` | Current public website route owner | Apex, www and product subdomains |

A missing route does not establish that a script is unused; it only means no zone route was returned for it.

## 5. Pages project inventory

Seven records were returned. Six were identifiable:

- `lingo-web-worker-verification` (Next.js framework)
- `lingo-flutter-firebase-preview`
- `lingo-storyworlds-verification-20261205`
- `lingo-legacy-github-integration-test`
- `lingo-execution-center-preview`
- `thelingolegacy-static-backup`

One record lacked identifying fields in the response and remains unresolved. Preview URLs and project existence are not evidence of successful current builds or release acceptance.

## 6. DNS inventory highlights

- Zone: `thelingolegacy.com`, status active.
- Apex A record: proxied, target `192.0.2.0` (documentation/test-range address).
- `www` CNAME: proxied, target apex.
- `app` CNAME: `my-flutter-app.pages.dev`, DNS-only.
- `admin` CNAME: Firebase Hosting, DNS-only.
- `atlas` CNAME: apex, proxied.
- `casino` CNAME: `proxy-v2.appdeploy.ai`, proxied.
- `launch` CNAME: `thelingolegacy-static-backup.pages.dev`, proxied.
- Google Workspace MX records present.
- DMARC TXT currently uses `p=none`.

The A record target and email-authentication policy are inventory facts requiring owner/security review; this record does not change or recommend changing them without a separate change package.

## 7. Access application findings

- 19 Access applications returned.
- **LINGO SAAAE Staging Privileged Executor** has one allow policy with two named operator identities, MFA enabled, security key + TOTP accepted, and a one-hour session.
- **LINGO Execution Pipeline — Isolated Staging** has an allow policy requiring MFA; accepted authenticators include TOTP, biometrics and security key; one-hour session.
- **LINGO DX360 Branch Preview** has two policies, including an operator allow policy and a non-identity smoke service-token policy.
- Public website route applications for `thelingolegacyv-5` and `lingo-flagship-root` use public bypass policies. This may be intended for public pages; server-side authorization must still protect private APIs, member data and administrative operations.

## 8. P0 reconciliation actions

1. Identify the exact source repository and immutable build artifact that produced active Worker v137.
2. Compare the active v137 artifact with latest uploaded v378; inspect bindings, compatibility flags, assets, routes and runtime behavior.
3. Map the new Web PR #75 build to a dedicated isolated preview; do not publish it to production.
4. Resolve whether `lingo-flagship-root` and its Access application are intentionally retained, stale or superseded.
5. Resolve why `thelingolegacy-web` has deployments but no zone route.
6. Reconcile all 28 route patterns and all 35 DNS records with the source route registry and ownership map.
7. Identify the unnamed Pages project record and confirm build freshness for all named projects.
8. Test public route boundaries against private API, dashboard, identity and administrative surfaces.
9. Preserve the SAAAE/Sentinel MFA, default-deny, read-only and no-production-access boundaries.
10. Capture rollback and exact-version evidence before any separate proposed change.

## 9. Change boundary

No route, DNS, Worker deployment, Pages deployment, Access policy, secret, binding, database, or billing setting was changed during this inventory. No production promotion is authorized. The existing PROTECTED HOLD remains in force.
