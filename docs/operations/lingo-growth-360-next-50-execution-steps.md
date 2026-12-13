# LINGO GROWTH 360 — Next 50 Execution Steps

**Checkpoint:** 2026-12-13  
**Repository:** thelingolegacy-blip/TheLingoLegacy  
**Working PR:** #835 (draft, unmerged)  
**Scope:** Complete existing five waves; G02-independent preparation only.  
**Release control:** G02 FAIL / UNVERIFIED · Production PROTECTED HOLD.

## Execution register

| # | Step | Status | Evidence / dependency |
|---:|---|---|---|
| 01 | Confirm baseline and preserve release controls | COMPLETE | Checkpoint reaffirmed; G02 FAIL / UNVERIFIED; production HOLD. |
| 02 | Reconfirm PR #835 branch exists | COMPLETE | Branch search returned the named audit branch. |
| 03 | Fetch canonical wrangler.jsonc | COMPLETE | Read-only fetch; blob SHA recorded. |
| 04 | Fetch existing route ownership matrix | COMPLETE | Read-only fetch; 28 exact route patterns documented. |
| 05 | Compare provider route count with matrix count | COMPLETE | 29 reported live versus 28 enumerated; one-row delta unresolved. |
| 06 | Record DNS/Worker/Pages provider aggregate counts | COMPLETE | 36 DNS, 29 routes, 15 scripts, 9 Pages projects from supplied checkpoint. |
| 07 | Preserve known Google Workspace mail records | COMPLETE | MX, SPF and DMARC existence recorded; values still require fresh export. |
| 08 | Create machine-readable route crosswalk | COMPLETE | JSON draft committed; provider route delta and missing record values explicitly marked unresolved. |
| 09 | Mark unknown route delta explicitly | COMPLETE | No route pattern or Worker owner invented. |
| 10 | Record wrangler source route scope | COMPLETE | Root config declares apex and www wildcard only. |
| 11 | Inspect non-G02 Forge bootstrap workflow | COMPLETE | Workflow uses ubuntu-24.04; workflow definition is present on default branch. |
| 12 | Inspect route acceptance gates | COMPLETE | Existing T0–T7 acceptance framework retrieved. |
| 13 | Inspect asset inventory evidence | COMPLETE | Historical static inventory and creative inventory located. |
| 14 | Locate current canonical asset workbook | BLOCKED | Exact current workbook not present in searched Library/repository results. |
| 15 | Reconcile historical workbook to current register | BLOCKED | Requires canonical current register and owner confirmation. |
| 16 | Create asset provenance crosswalk | PENDING | Use historical inventories as provisional sources only. |
| 17 | Identify duplicate asset candidates | PENDING | Requires complete current asset register and file hashes. |
| 18 | Identify rights/consent status per asset | PENDING | Requires source records and rights-owner confirmation. |
| 19 | Resolve canonical logo/family identity decisions | PENDING | Requires brand-owner decisions; no public rebrand. |
| 20 | Resolve product/destination ownership conflicts | PENDING | Owner map not yet approved. |
| 21 | Reconcile exact route owner per hostname | PENDING | Requires fresh 29-row export and named product owners. |
| 22 | Reconcile all DNS records against intent | PENDING | Requires full 36-record export and owner intent. |
| 23 | Reconcile all 15 Worker script settings | PENDING | Requires complete settings/bindings export. |
| 24 | Reconcile all 9 Pages projects | PENDING | Requires project/deployment/domain export. |
| 25 | Map app custom domains to Pages projects | PENDING | Exact mapping remains unverified. |
| 26 | Map app environment variables by environment | PENDING | Names/ownership only; never export secret values. |
| 27 | Verify staging/production separation | PENDING | Requires per-app config and provider evidence. |
| 28 | Document route precedence cases | PENDING | Requires effective route matcher verification in preview. |
| 29 | Build DNS cutover manifest | PENDING | No execution; depends on approved desired state. |
| 30 | Build Worker route cutover manifest | PENDING | No execution; depends on approved desired state. |
| 31 | Build Pages promotion manifest | PENDING | No execution; depends on accepted preview. |
| 32 | Capture current-state snapshots and checksums | PENDING | Requires fresh complete exports. |
| 33 | Write rollback decision tree | PENDING | Draft only until provider snapshots are complete. |
| 34 | Rehearse rollback in isolated preview | PENDING | No production mutation. |
| 35 | Recheck PR #833 exact-head workflow runs | COMPLETE | Three failures confirmed for SHA 14422a67e67be50cbdd613f543231abaf07d4807. |
| 36 | Inspect all five PR #833 job records | COMPLETE | Five jobs exist; each has no recorded steps. |
| 37 | Fetch all five step summaries | COMPLETE | All five step arrays are empty. |
| 38 | Retrieve job logs | BLOCKED | GitHub log retrieval returned BlobNotFound/404. |
| 39 | Retrieve run artifacts | COMPLETE | Artifact API returned empty arrays for all three exact-head runs. |
| 40 | Verify workflow file registration/path | COMPLETE | Core CI, Crimson Smoke UI, and Forge Bootstrap definitions fetched from default branch with blob SHAs. |
| 41 | Inspect workflow triggers and runner labels | COMPLETE | CI and Crimson workflows specify ubuntu-latest; Forge Bootstrap specifies ubuntu-24.04; none requests self-hosted G02. |
| 42 | Inspect Actions policy and runner-group admission | BLOCKED | Requires repository/organization administrator access. |
| 43 | Inspect GitHub billing/usage and service diagnostics | BLOCKED | Requires administrator/provider-side access. |
| 44 | Run hosted ubuntu-latest smoke test | BLOCKED | Separate authorized dispatch path required; do not trigger unapproved runs. |
| 45 | Keep G02 runner quarantined | COMPLETE | No G02 workflow or runner state changed. |
| 46 | Complete preview exact-SHA browser matrix | PENDING | Requires preview URL/deployment ID correlated to exact commit. |
| 47 | Complete iOS/Android accessibility review | PENDING | Requires exact preview build and device/browser evidence. |
| 48 | Define analytics event taxonomy and KPI owners | PENDING | Wave 4 draft exists; owner review/baseline remains outstanding. |
| 49 | Run unpublished content template dry-runs | PENDING | Wave 5 draft exists; manual review and rights/consent checks required. |
| 50 | Independent acceptance and release decision | BLOCKED | Requires all wave evidence, independent reviewer, administrator governance review, and separate human release authorization. |

## Execution rules

- Statuses are evidence states, not optimistic estimates. COMPLETE means the narrow task above was performed or directly verified; it does not mean a wave is accepted.
- BLOCKED items require administrator access, a missing authoritative source, provider evidence, or an independent reviewer. Do not bypass them.
- PENDING items remain in the existing five waves; do not create duplicate workstreams.
- Keep all work read-only, documentation-only, or isolated-preview unless a separate approved change explicitly authorizes otherwise.
- Never copy a live route into desired state solely because it exists in Cloudflare.
- Preserve MX, SPF, DMARC, Access/MFA, staging boundaries, payment test-mode limits, and the That’s My Lingo virtual-credit-only restriction.
- No DNS, Worker route, Pages production assignment, production deployment, secret, database, payment, public campaign, or G02 runner mutation is authorized by this register.

## Completion definition

The 50-step cycle is complete only when all rows are COMPLETE with linked evidence, blockers have been resolved through authorized owner actions, each wave has independent acceptance, and the exact release candidate has passed technical and governance gates. This document does not declare that state today.
