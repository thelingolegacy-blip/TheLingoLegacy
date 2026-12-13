# G02-independent DNS / Worker / Pages configuration sync audit

**Observed:** 2026-12-13  
**Repository:** `thelingolegacy-blip/TheLingoLegacy`  
**Branch base:** `main` at `6ea9848f3d6141e6ffd698302d7c9ce6039d73da`  
**Status:** Read-only reconciliation artifact; draft review only  
**Release posture:** G02 FAIL / UNVERIFIED; production PROTECTED HOLD

## Purpose

Record the current Cloudflare zone inventory and compare live resource ownership with the canonical repository configuration. This artifact prepares a controlled configuration-sync review without changing live DNS, routes, Workers, Pages, secrets, bindings, or traffic.

## Evidence source and scope

A fresh read-only Cloudflare API inspection returned:

| Resource | Observed count / state |
|---|---:|
| Zone `thelingolegacy.com` | Active, not paused |
| DNS records | 36 |
| Worker routes | 29 |
| Worker scripts | 15 |
| Pages projects | 9 |

This is a point-in-time configuration inventory. It does not establish application health, observed traffic, route exclusivity, or production readiness.

## Key live route ownership

| Pattern | Worker |
|---|---|
| `thelingolegacy.com/*` | `thelingolegacyv-5` |
| `thelingolegacy.com/` | `thelingolegacyv-5` |
| `www.thelingolegacy.com/*` | `thelingolegacyv-5` |
| `atlas.thelingolegacy.com/*` | `lingo-ecosystem-atlas` |
| `launch.thelingolegacy.com/*` | `lingo-static-backup-proxy` |
| `saaae-staging.thelingolegacy.com/*` | `lingo-saaae-staging` |
| `resilience.thelingolegacy.com/*` | `lingo-resilience-gateway` |
| `thelingolegacy.com/integration-configurations*` and related exact/slash variants | `lingo-integration-config-404` |

Other portfolio subdomain routes currently target `thelingolegacyv-5`. The complete API response contained 29 route records; this table highlights ownership relevant to reconciliation and is not a substitute for the raw inventory.

## DNS / Pages observations

- `app.thelingolegacy.com` is a proxied CNAME to `my-flutter-app.pages.dev`.
- `tv.thelingolegacy.com` is a proxied CNAME to `lingo-webos-tv-preview.pages.dev`.
- `www.thelingolegacy.com` is a proxied CNAME to the apex.
- The zone includes Google Workspace MX records and SPF/DMARC TXT records; preserve mail routing and verification records during any later DNS review.
- A Pages inventory returned nine projects, including `my-flutter-app`, `lingo-webos-tv-preview`, `lingo-flutter-firebase-preview`, `lingo-execution-center-preview`, `thelingolegacy-static-backup`, and other verification projects.

No DNS record values are changed by this audit.

## Repository comparison

The `main` branch `wrangler.jsonc` currently declares:

- Worker name: `thelingolegacyv-5`
- Routes: apex wildcard and www wildcard
- Compatibility date: `2026-09-01`
- Assets directory: repository root
- Asset binding: `ASSETS`
- Public variables: canonical domain and public site URL
- Worker-first path families include operations/configuration/documentation paths.

The repository declaration does not enumerate all 29 live routes, including the atlas, launch, SAAAE staging, resilience, and integration-configurations route ownership. The difference is a configuration-reconciliation candidate. It is not authorization to add, delete, or rebind live routes.

## Safe work that can proceed without G02

1. Maintain this inventory as a review-only baseline and capture the full DNS record set, route set, script set, Pages project/domain set, and relevant timestamps in a controlled evidence bundle.
2. Normalize resource ownership into a machine-readable desired-state manifest on a separate branch.
3. Compare manifest values against repository declarations and Cloudflare API observations; report additions, removals, duplicates, and drift without applying them.
4. Run offline route-precedence checks for apex exact-root versus wildcard and the integration-configurations route family.
5. Validate Pages custom-domain ownership and deployment metadata independently from production promotion.
6. Prepare per-resource change plans, pre-change snapshots, checksums, rollback commands, and explicit approver fields.
7. Continue static analysis, preview-only builds, and tests that do not mutate production resources.

## Blocked actions

Until the relevant release gates and independent acceptance are satisfied:

- No DNS create/update/delete, nameserver change, DNSSEC change, or traffic cutover.
- No production Worker deploy, route rebind, script deletion, binding/secret mutation, or version promotion.
- No Pages production deployment or custom-domain reassignment.
- No production data migration, payment activation, or release-hold change.
- No G02 workflow/runner enablement or bypass.

## Merge and release policy

This PR is documentation-only and intentionally remains a draft. It is not a production configuration patch and must not be merged as a deployment trigger. Any future implementation PR must contain an explicit per-resource diff, test evidence, pre-change snapshot, rollback plan, owner review, and the release approvals required by the applicable gates.

**Current status:** G02 FAIL / UNVERIFIED. Production PROTECTED HOLD. This audit does not change either status.
