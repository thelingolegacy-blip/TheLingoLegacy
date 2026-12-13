# THE LINGO LEGACY — Final Preparation & Release Preflight

**Checkpoint:** 2026-12-13  
**Program:** LINGO GROWTH 360 — existing five-wave first batch  
**Review branch:** `ops/g02-independent-config-sync-audit-20261213`  
**Review PR:** #835 — draft, open, unmerged  
**Release state:** G02 FAIL / UNVERIFIED · PRODUCTION PROTECTED HOLD

## Executive disposition

Final preparation artifacts have been assembled and the current Cloudflare configuration has been re-inventoried through read-only API calls. The preparation packet is materially stronger, but it is **not a release authorization**. Independent acceptance, complete source-to-deployment correlation, administrator review, asset rights evidence, device acceptance, and the G02 evidence gate remain open.

No DNS record, Worker route/script, Pages project setting, Access policy, secret, payment, database, production route, or production deployment was changed during this checkpoint.

## Evidence packet

1. `docs/evidence/2026-12-13/cloudflare-live-inventory-read-only.json` — exact read-only provider snapshot: 36 DNS records, 29 Worker routes, 15 Worker scripts and settings, 9 Pages projects, custom domains, deployment IDs and commit metadata. TXT values are redacted; secret values were not retrieved.
2. `docs/operations/lingo-growth-360-route-crosswalk-2026-12-13.json` — machine-readable route ownership and acceptance crosswalk.
3. `docs/route-ownership-and-acceptance-matrix.md` — updated from 28 to 29 observed route patterns. The previously missing pattern is `resilience.thelingolegacy.com/*` → `lingo-resilience-gateway`, route ID `5d89b626c97b499191ee36b7435f9b64`.
4. `docs/operations/lingo-growth-360-next-50-execution-steps.md` — status register for all five existing waves.
5. `docs/evidence/2026-12-13/pr-833-exact-head-ci-admission-evidence.json` — exact-head job/step/artifact/log evidence.

## Provider findings requiring disposition

### DNS and edge routing

- Zone `thelingolegacy.com` is active and unpaused.
- 36 DNS records, 29 Worker route rules, 15 Worker scripts.
- Five Google Workspace MX records are present. Four TXT records exist; their values are intentionally redacted in the committed evidence. Preserve MX, SPF and DMARC during any future change.
- DNS hosts `admin.thelingolegacy.com`, `casino.thelingolegacy.com`, and `studio-preview.thelingolegacy.com` do not have a matching Worker route in the current export. Their owner, intended destination and publication status must be confirmed; do not add routes based on DNS presence alone.
- `app.thelingolegacy.com` maps to Pages project `my-flutter-app`; `tv.thelingolegacy.com` maps to `lingo-webos-tv-preview`.
- The exact 29th route absent from the older 28-row matrix is now identified and documented: `resilience.thelingolegacy.com/*` → `lingo-resilience-gateway`.

### Worker scripts

- All 15 script names, compatibility dates, observed route assignments, and non-secret binding names/types were captured.
- Secret values were not read or exported.
- The primary `thelingolegacyv-5` Worker has ASSETS, one D1 binding, and public text bindings; staging scripts include D1 and Durable Object/AI bindings. Binding ownership, data classification, and least-privilege review remain acceptance work.

### Pages projects and deployment state

- Nine Pages projects and their custom domains were captured.
- Eight projects explicitly report `production_deployments_enabled=false`; `my-flutter-app` did not return this field, so its setting remains UNKNOWN rather than inferred.
- Six latest deployment records were skipped with `skip_reason=branch_config`; they are not queued builds or successful tests.
- `lingo-web-worker-verification` has a successful preview deployment for commit `516932e0c1c37a91b1dd28cc63e85800927b9a01`. Logs show 16/16 unit tests passed, type-check/lint/build completed, eight route navigation checks passed, five additional local smoke routes passed, and 178 files were uploaded. The deployment also emitted a Wrangler Pages config warning: `wrangler.json` was skipped because `pages_build_output_dir` was absent. Resolve or explicitly disposition that warning before acceptance. This is preview evidence for this SHA only.
- `my-flutter-app` reports a successful production deployment, but the deployment metadata has an empty commit hash and inconsistent stage history (queued stage active while deploy stage reports success; only one success log line). Treat source-to-deployment correlation and reproducible build evidence as incomplete.
- `lingo-webos-tv-preview` latest deployment `5f209e9c-3184-4428-b6ae-4bf26793c964` failed in the build stage before deployment. Logs prove the configured command `npm test && npm run validate && npm run package:tv` fails because `/opt/buildhome/repo/package.json` does not exist in the `thelingolegacy-blip/Tv-os` repository root. A remediation issue was opened: [Tv-os issue #2](https://github.com/thelingolegacy-blip/Tv-os/issues/2). Do not change Pages configuration or promote TV until the actual package root and scripts are verified in an isolated preview.

## GitHub governance and CI

- Core repository metadata confirms administrator-level connection permission for this repository, but this does not grant the connector access to every organization/provider control.
- The Core repository has an active branch ruleset, `Lingo - protect main`, ID `27403956`. The rules returned are deletion prevention, non-fast-forward prevention, and Copilot code review on push. The ruleset response contains no required status-check or required-PR-approval rule. Its ref include/exclude arrays are empty; administrator confirmation of intended scope is required.
- The legacy branch-protection endpoint returned 403 (resource not accessible by integration); do not claim full branch-protection state from that response.
- Ruleset inventory for private Web and Enterprise repositories returned 403 due GitHub plan/privacy API restrictions. Their protections remain UNKNOWN and require administrator review.
- PR #833 exact head `14422a67e67be50cbdd613f543231abaf07d4807`: three workflow runs failed; five job records had empty step arrays; all three artifact lists were empty; job-log retrieval returned BlobNotFound/404.
- Inspected CI/Crimson workflows specify `ubuntu-latest`; Forge Bootstrap specifies `ubuntu-24.04`. None requests the quarantined self-hosted G02 runner. No provider-side cause is proven. No reruns were dispatched.

## Final gate checklist

| Gate | Status | Evidence required to close |
|---|---|---|
| G02 runner / workflow execution | FAIL / UNVERIFIED | Real job execution, runner identity, non-empty steps, retrievable logs/artifacts, exact SHA and independent acceptance. |
| Cloudflare inventory | COMPLETE — read-only snapshot | Owner-confirmed desired state, fresh export at change window, checksum and rollback rehearsal. |
| Route ownership | PARTIAL | Named product owner for every host, exact source/commit mapping, isolated route-precedence and negative-path tests. |
| DNS intent | PARTIAL | Owner-approved record-by-record desired state; preserve mail records; resolve admin/casino/studio-preview. |
| Worker settings | INVENTORIED | Data classification, binding owner, least privilege, environment isolation, secret rotation/rollback evidence as applicable. |
| Pages deployment integrity | PARTIAL | Resolve TV build failure, correlate my-flutter-app production deployment to source SHA, verify skipped branch rules, validate preview URLs. |
| Asset/IP governance | BLOCKED | Current authoritative asset workbook; per-asset source/hash/owner/rights/consent/publication disposition. |
| Brand architecture | PENDING OWNER REVIEW | Signed canonical brand/product/destination hierarchy and ownership decisions. |
| Preview/browser/device | PARTIAL / NOT ACCEPTED | One exact-SHA preview build passed 16/16 unit tests and smoke checks; resolve Wrangler Pages config warning and complete full browser, iOS/Android, accessibility, security and LG webOS device evidence. |
| Organic growth (Wave 4) | DRAFT | KPI baseline, event taxonomy, metric owner, claims review and approval. |
| Content studio (Wave 5) | DRAFT | Rights/consent, moderation, accessibility, correction/takedown/retention dry-runs and owner sign-off. |
| Independent acceptance | PENDING | Reviewer not authoring the change; signed exact-SHA evidence packet and exception disposition. |
| Human release authorization | NOT CURRENTLY SUFFICIENT | Separate authorization for exact SHA, environment, route/DNS diff, release window and rollback plan after gates pass. |

## Required release sequence

1. Preserve: export current state and confirm backups/checksums.
2. Repair: make source/config changes only in review branches and isolated preview.
3. Verify: exact commit, executed CI steps, logs, artifacts, route/browser/device/security tests.
4. Accept: independent reviewer signs the evidence packet; unresolved exceptions are explicit.
5. Authorize: human owner approves the exact release candidate and change set.
6. Release: execute only the approved change set; immediately verify and monitor; rollback on unexpected behavior.

## Hard stop conditions

Stop if any exact SHA mismatch, empty/unavailable CI evidence, unknown route owner, unexpected DNS delta, staging/production boundary violation, secret exposure, failed preview build, failed accessibility/security critical test, missing rollback, missing independent acceptance, or absent exact-scope human authorization occurs.

**Final decision at this checkpoint: PREPARED FOR REVIEW — NOT RELEASE READY.**
