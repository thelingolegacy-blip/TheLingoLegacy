# LINGO EVOLVE — Platform Deployment Inventory

**Snapshot:** 2026-12-12  
**Disposition:** READ-ONLY INVENTORY / NO PRODUCTION CHANGES  
**Authority:** LINGO EVOLVE; Core portfolio, security and release controls remain authoritative.

## Executive state

| Platform | Source / project | Observed state | Release disposition |
|---|---|---|---|
| Primary website | `TheLingoLegacy-Web`; Cloudflare Pages project `lingo-web-worker-verification` | Existing Next.js application; unified front door and `/platforms` route are in draft PR #75. Preview branch allowlist was updated. Latest exact-head preview is queued. | Keep preview-only. No production origin or DNS change. |
| iOS / Android | Flutter application in `TheLingoLegacy` Core | Flutter web preview deployed at `https://feat-lingo-tv-aitv-day-zero.lingo-flutter-firebase-preview.pages.dev/`; seven widget tests passed and `flutter build web --release` succeeded. Firebase remains offline-preview-only. Android APK was skipped because the build image has no Android SDK; iOS native build was not attempted because Xcode/macOS is unavailable. The iOS project remains a placeholder and no IPA/TestFlight build exists. | Native builds not accepted. No signing or store submission. |
| LG webOS TV | `thelingolegacy-blip/Tv-os`; Pages project `lingo-webos-tv-preview` | v0.1.0 app shell packaged by official LG CLI and deployed to a non-production Pages preview. Latest package: 9,036 bytes; SHA-256 `1706b6f82f5bb445090ac63b5ee04cc4c5456625d4099ffb25d680fa0a90259f`. Dynamic `package-manifest.json` and developer download page are included in the preview output. | Package exists; simulator, physical TV, Magic Remote and Seller Lounge acceptance pending. Stable preview: `https://feat-lingo-tv-webos-foundati.lingo-webos-tv-preview.pages.dev/`; developer package page: `https://feat-lingo-tv-webos-foundati.lingo-webos-tv-preview.pages.dev/package-download.html`. No custom domain. |
| LINGO TV / AITV | Core PR #812; `lingo-flutter-firebase-preview` | Staging-only Flutter/API candidate. Preview branch allowlist updated; latest attempted preview was skipped by a Cloudflare internal error before clone/build. Worker is undeployed, D1 migration unapplied, media/HLS delivery not implemented. | No live stream, creator feed, upload or production API. |
| LG ThinQ | Separate future partner API adapter | No LG account token, device connection or API adapter is configured. | Requires LG business/partner authorization, consent model and approved device scope. Not the webOS TV app. |

## Domain and DNS snapshot

The Cloudflare zone for `thelingolegacy.com` was inspected read-only.

| Record | Current value | Proxy | Interpretation |
|---|---|---:|---|
| Apex `thelingolegacy.com` | `A 192.0.2.0` | Yes | TEST-NET placeholder address. Requests are also covered by the apex Worker route; do not replace this record without tracing the Worker/custom-domain behavior first. |
| `www.thelingolegacy.com` | `CNAME thelingolegacy.com` | Yes | Website alias to apex. |
| `app.thelingolegacy.com` | `CNAME my-flutter-app.pages.dev` | No | App subdomain is still bound to the legacy Pages project `my-flutter-app`, not the current Flutter preview project. |

The `my-flutter-app` Pages project lists `app.thelingolegacy.com` as a custom domain. Its most recent production deployment in the inspected history was successful on **2026-08-30**. This is a migration-review finding, not proof that the site is down or that the project should be replaced.

## Worker route topology

The zone currently reports **28 Worker routes**. The apex and `www` wildcard routes point to `thelingolegacyv-5`. More-specific `/integration-configurations` routes point to `lingo-integration-config-404`.

The root routes observed include:

- `thelingolegacy.com/*` → `thelingolegacyv-5`
- `www.thelingolegacy.com/*` → `thelingolegacyv-5`
- `thelingolegacy.com/` → `thelingolegacyv-5`
- `thelingolegacy.com/integration-configurations*` → `lingo-integration-config-404`
- Corresponding `www` integration-configuration routes → `lingo-integration-config-404`

Route precedence and the reason for the explicit 404 routes must be preserved until a route-by-route acceptance review proves a safe migration.

## Preview infrastructure changes made

Only non-production Pages settings were changed:

1. Added the website PR #75 branch to `lingo-web-worker-verification` preview branch allowlist.
2. Added the LINGO TV / AITV PR #812 branch to `lingo-flutter-firebase-preview` preview branch allowlist.
3. Created `lingo-webos-tv-preview` as a dedicated GitHub-connected Pages project for the TV source branch. Its production deployments are disabled and no custom domain is attached.

No DNS records, Worker routes, production deployments, Firebase projects, D1 databases, R2 buckets, payments or live service configuration were changed.

## Required migration gates

Before any live domain or platform routing change:

1. Identify the intended canonical web origin and canonical mobile app origin.
2. Reconcile the legacy `app.thelingolegacy.com` / `my-flutter-app` project with the current Flutter source and staging project.
3. Verify the full route inventory, Worker ownership, origin/fallback behavior and rollback target.
4. Complete exact-head build, security, accessibility, performance and device acceptance.
5. Confirm DNS TTL/proxy behavior, TLS, redirects, cache behavior and health checks.
6. Obtain independent acceptance and explicit release authorization.
7. Preserve rollback evidence and the production release hold until the authorized cutover is complete.

**Do not infer a DNS cutover from a successful Pages preview, an IPK build, or a source-level route check.** The required sequence remains Preserve → Repair → Verify → Accept → Authorize → Release.
