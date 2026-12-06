# Release candidate verification evidence — 2026-12-04

## Candidate identity
- Pull request: #754 (DRAFT; independent review not yet submitted)
- Candidate head: `52bca4812cd217838bf07e6848641d36f7764ae9`
- Base main: `eb668eb120f4987892423aab9e67f1cba403995b`
- Candidate branch: `release/public-surface-safety-current-main-20261204`
- GitHub comparison: 27 commits ahead, 0 behind; 22 changed files. This is a review candidate, not a release acceptance.

## GitHub Actions — blocked before job execution
All ten pull-request workflow runs for the exact candidate head completed with `startup_failure`. The GitHub Actions jobs endpoint returned zero jobs for every run.

| Workflow | Run ID | Conclusion | Jobs |
|---|---:|---|---:|
| LINGO Command Center Staging CI | 47320105385 | startup_failure | 0 |
| Studio Static Validation | 47320103564 | startup_failure | 0 |
| Canonical World Directory | 47320101922 | startup_failure | 0 |
| Crimson Smoke UI — static validation | 47320099761 | startup_failure | 0 |
| LINGO Slot Engine Contract Tests | 47320097701 | startup_failure | 0 |
| Worker Route Security | 47320095595 | startup_failure | 0 |
| SAAAE Master Acceptance Tests | 47320091779 | startup_failure | 0 |
| Firebase and Flutter staging validation | 47320093585 | startup_failure | 0 |
| Studio Preview Package | 47320090140 | startup_failure | 0 |
| LINGO Legacy CI Validation | 47320088494 | startup_failure | 0 |

No job step ran in these GitHub Actions attempts. Therefore they provide neither a passing nor failing application-test result and cannot certify G02/G03.

## Cloudflare Pages — exact-head preview evidence
All deployments below are `preview` environment deployments, triggered from the exact candidate head. Project settings show production deployments disabled.

| Preview | Deployment ID | Result | Evidence |
|---|---|---|---|
| Core test harness | `a2ffd14e-6001-427a-9d7b-68f3b8723b5e` | SUCCESS | Build log: 234 tests, 234 passed, 0 failed, 0 skipped. Queue, initialize, clone, build and deploy stages succeeded. |
| Static backup | `a58e25e2-0db3-4e69-81b5-acb167356f67` | SUCCESS | Queue, initialize, clone, asset validation and deploy stages succeeded. |
| Flutter/Firebase preview | `506cd020-7897-42ab-a1ce-e682bb2b3548` | SUCCESS | Flutter Web build and Firebase configuration tests passed; preview assets deployed. |

Flutter limitations:
- `ANDROID_DEBUG_APK_BUILD=SKIPPED_ANDROID_SDK_UNAVAILABLE`
- `FIREBASE_BACKEND=NOT_CONFIGURED_OFFLINE_PREVIEW_ONLY`
- No Android APK, iOS native build, LG webOS build, connected Firebase backend, or physical-device certification is established by this preview.
- Flutter analyzer emitted 15 informational lint findings.

## Source and security verification
- Drop pages remain browse-only; Stripe checkout client removed from the root Drop page and preview controls are disabled.
- Full-Entity Simulcast and Outer Crown root/static pages are static planning previews; no active broadcast, geolocation, SMS, payment, subscription, or external posting is asserted.
- Worker beacon endpoint checks the explicit paid-services gate and complete provider configuration before parsing/retaining phone data; G01 is represented as `PENDING ACCEPTANCE`, G02 as `FAIL / UNVERIFIED`.
- SAAAE staging Access policy requires MFA and allows only the two configured operator email selectors. Account-level Cloudflare `enforce_twofactor` remains false; account-wide MFA posture is not accepted.
- PR #754 has no independent review submissions at this inspection.
- Public production routes have not been changed or redeployed; public-site content drift remains a production blocker pending separately authorized release.

## Disposition
- Accept only the exact-head Cloudflare preview evidence described above.
- Do not treat Cloudflare Pages preview execution as a replacement for the isolated G02 runner or GitHub Actions CI.
- Keep PR #754 DRAFT pending independent code/security/product review, account-wide MFA resolution, production-route validation, native mobile/device evidence, and explicit founder authorization.
- Production remains PROTECTED HOLD. No payment, SMS, DNS, production route, production Worker, or paid-infrastructure change is authorized by this record.


## Revalidation update — 2026-12-06

The preceding sections are historical evidence for the earlier candidate SHA; they are not evidence for the current candidate head.

### Current source candidate
- Candidate branch: `release/public-surface-safety-current-main-20261204`
- Candidate head before this evidence update: `e0a8ef120f832a7e8ab9dd5e23377c7e6c658ce0`
- Source-only cleanup removed the retired house archive files and both legacy homepage copies.
- Current D’USSE brand documentation, payload metadata, Kotton’s Code documentation, and payload URL matrix no longer preserve or point to a retired house archive.
- Added regression coverage for the flagship identity and the canonical eight-card portfolio directory.
- The 42 changed paths were inspected in batches. Remaining literal references found in two source files were removed and those files were rechecked. Deleted archive/legacy paths are represented as deletions in the candidate.
- PR #759 was closed as superseded; its useful regression checks were copied into this candidate. PR #755 was closed after the current main package manifest was independently confirmed valid and the isolated repair became redundant.

### Current CI and preview state
- GitHub Actions returned no `pull_request` or `push` workflow runs for the exact candidate head above; the combined commit status was empty. This is missing evidence, not a passing result.
- Cloudflare Pages preview deployment `65b34414-969d-4c5d-bba9-17da0d10eaf1` for `thelingolegacy-static-backup` fetched the exact candidate commit and reached the build stage; it had not completed at the time of this update.
- Preview deployments `ab43d751-8ff5-4f11-92c7-2f8e6454b7a4` and `a803bd00-9c58-42bf-99f6-6b537f00d175` were still queued. No preview pass is claimed.
- These are staging/preview projects. Their configuration reports production deployments disabled.

### Production route and asset provenance
- Cloudflare routes `thelingolegacy.com/*` and `www.thelingolegacy.com/*` to Worker `thelingolegacyv-5`; the apex exact-root route also targets that Worker.
- The Worker’s active 100% deployment references version 137, created and deployed on 2026-10-25, with an `ASSETS` binding. The current repository’s Wrangler configuration declares the root directory as the Worker asset directory. The current source candidate has not been deployed to this production Worker.
- Public reads of `/drop/`, `/full-entity-simulcast/`, and `/thats-my-lingo/` still expose stale production copy and controls. The candidate source contains safer preview-only Drop/Simulcast content and non-cash That’s My Lingo copy, but that does not change the live Worker assets.
- The casino hostname redirect rule is enabled and read back with a 301 target under `/thats-my-lingo`, preserving query strings. Public HTTP verification of the casino hostname remains unavailable; the proxied DNS record is intentionally retained.

### Identity/data integration
- Supabase project API reports `ACTIVE_HEALTHY`, but database table and migration inspection still fail with PostgreSQL password-authentication errors.
- Supabase security/performance/health checks report unavailable because the project is described as hibernated. No clean database security assessment, schema acceptance, or RLS/tenant-isolation proof exists.
- Firebase staging project ownership and registered platform app IDs remain unverified. No Firebase production change or Supabase schema/data write was made.

### Disposition
PR #754 remains DRAFT. Production remains PROTECTED HOLD. G02 remains FAIL / UNVERIFIED; later release gates remain blocked. Do not merge, deploy the production Worker, change apex/www routing, enable payments/SMS, or write to Supabase until exact-head CI, independent review, security acceptance, staging identity/database verification, public-route validation, rollback evidence, and explicit release authorization are complete.
