# LINGO LEGACY — Portfolio Launch Readiness Evidence Snapshot

**Inspection mode:** read-only source, GitHub Actions metadata, Cloudflare inventory, and connector metadata.  
**Evidence standard:** observed source/configuration is not runtime execution; a workflow run is not accepted without retrievable steps, logs, outputs, and independent review.  
**Release posture:** PROTECTED HOLD. This record does not authorize deployment, DNS/route changes, financial actions, runner activation, or production traffic.

## Executive status

| Workstream | Current disposition | Evidence / blocker |
|---|---|---|
| Core repository | Source baseline confirmed | `main` at `2478da93e1f80364d6a3ff29cab697f31101d9b1`; PR #790 and CI workflow repair PR #792 are source-merged. |
| LINGO CLI | BUILD COMPLETE / HOSTED TEST NOT ACCEPTED | PR #790 merged; hosted Actions admission and execution evidence remain unresolved. |
| Hosted CI | BLOCKED / FAIL-CLOSED | Prior canary reported account billing lock; Actions ownership policy rejected GitHub-owned actions in workflows. New workflow runs still have failures without retrievable step logs/artifacts. |
| iOS | BUILD PREPARATION IN REVIEW | PR #793 draft; macOS workflow run #48931724477 failed, job #150495359485 has no step records/logs, no artifacts. No signed IPA, TestFlight, or App Store submission. |
| Android | BUILD / DISTRIBUTION NOT VERIFIED | Android scaffold/status documentation exists; no verified APK/AAB, signing, device QA, or Play submission evidence. |
| Web source | REPAIR PROPOSED | Web main at `8feab49af0d996e91d0e1cc4736f6957d1805524`; PR #72 draft repairs malformed preview smoke script and duplicate npm test key. No PR workflow runs were returned for its head at inspection. |
| Web dependency reproducibility | LOCKFILE PRESENT | `package-lock.json` exists, lockfileVersion 3, blob `9797463b6a8ad759739f08ee846983637a861b12`. |
| Cloudflare production routing | ACTIVE BUT SOURCE PARITY UNACCEPTED | `thelingolegacy.com` route remains associated with `thelingolegacyv-5`; version 137 was reported active and version 378 uploaded but not promoted. |
| Separate Web Worker | NO CUSTOM ROUTE VERIFIED | `thelingolegacy-web` has script/version records but no custom production route was found in the inspected inventory. |
| Firebase / Flutter | INTEGRATION NOT VERIFIED | Root Flutter manifest declares Firebase Core/Auth/Firestore packages. Firebase options remain build-time placeholders; no successful runtime auth/data integration evidence was found. |
| Supabase | INTEGRATION / RLS ACCEPTANCE PENDING | No accepted end-to-end application integration, schema/RLS evidence, migration parity, backup/restore, or production data path was established in this snapshot. |
| G02 | PROTECTED HOLD | No accepted runner admission, assignment, execution, sentinel result, correlated logs, artifact, or independent acceptance. |
| Liquidators | NOT RUN / NOT CONNECTED | Orchestration/schema designs do not prove authenticated agent registration, queue execution, heartbeat, retry, audit, or runtime operation. |
| Portfolio-wide acceptance | NOT ACCEPTED | Product-by-product acceptance records and independent evidence bundles remain incomplete. |
| Production / financial release | NOT AUTHORIZED | Human authorization, security review, rollback evidence, and required runtime proof remain outstanding. |

## Repository and pull-request references

### Core repository
- Current main ref: `2478da93e1f80364d6a3ff29cab697f31101d9b1`.
- PR #790 — [LINGO CLI source](https://github.com/thelingolegacy-blip/TheLingoLegacy/pull/790): merged.
- PR #792 — [hosted CI action-policy repair](https://github.com/thelingolegacy-blip/TheLingoLegacy/pull/792): merged. This removes selected external action dependencies from the CLI/Forge smoke workflows; it does not repair billing restrictions or all other workflows.
- PR #793 — [iOS build preparation](https://github.com/thelingolegacy-blip/TheLingoLegacy/pull/793): open draft. Head `372aa6d9b45d54c45ff4bae1761038f68b294b36`.
- iOS workflow run: [48931724477](https://github.com/thelingolegacy-blip/TheLingoLegacy/actions/runs/48931724477). Conclusion: failure. Job `150495359485` exists, but the job API returned no step records; logs could not be retrieved; artifacts list was empty. Therefore the macOS/Xcode/Flutter build steps are NOT VERIFIED as executed.
- Other workflows triggered by the same PR head also concluded failure: #48931724493 (Core CI), #48931724499 (Crimson Smoke UI), #48931724580 (Forge bootstrap), and #48931724495 (Firebase/Flutter staging). No causal attribution is made where step logs/annotations are unavailable.

### Web repository
- Current main ref: `8feab49af0d996e91d0e1cc4736f6957d1805524`.
- PR #72 — [preview smoke test and regression script repair](https://github.com/thelingolegacy-blip/TheLingoLegacy-Web/pull/72): open draft. Head `6e928d5a1416257ebc69a1a52200914cb6d3d85b`.
- PR #72 workflow run [48931986656](https://github.com/thelingolegacy-blip/TheLingoLegacy-Web/actions/runs/48931986656): `startup_failure`; job list empty; no artifacts. This is an admission failure, not an executed test result.
- PR #73 — [native checkout / action-policy repair](https://github.com/thelingolegacy-blip/TheLingoLegacy-Web/pull/73): open draft. Latest branch commit `2aa601e9412713d158faa8d214b05a1a3bee92c1`. It removes marketplace actions from the PR-triggered DX360, Jekyll, execution staging, Forge, staging, runner-gate, studio, and verify workflows. No workflow run was returned for its latest head at the time of this update.
- PR #73's runner gate deliberately reports `BLOCKED_NO_ALLOWED_ARTIFACT_UPLOADER` and is manual-dispatch only; it must not certify the hosted runner without a retrievable artifact. Manual-only SLSA and isolated-preflight workflows still include external actions and need separate review.
- Source defects observed on Web main:
  1. `scripts/preview-smoke-test.mjs` contains two incompatible implementations concatenated together, including an incomplete route declaration and duplicate declarations.
  2. `package.json` declares `scripts.test` twice; JSON parsing silently selects the later value, which omits the LINGOzap preview suite.
- PR #72 proposes a single fail-closed preview test and one consolidated test command. Its first workflow run failed at startup before any job was created; source changes are not test-accepted.
- Web `package-lock.json` is present (lockfileVersion 3); do not report the Web repository as missing a lockfile.


## Repository portfolio inventory — metadata-only reconciliation

A GitHub repository listing exposed several overlapping names and empty shells. Repository size is metadata, not a measure of completeness, and no product is accepted based on repository existence alone.

| Repository | GitHub size metadata | Initial disposition |
|---|---:|---|
| `TheLingoLegacy` | 10,077 | Canonical Core candidate; active source and governance. |
| `TheLingoLegacy-Web` | 6,307 | Active Web application repository; source repair PRs open. |
| `LINGO_LEGACY_HQ` | 576 | Significant HQ source; needs canonical ownership and integration mapping. |
| `Lingo-enterprise` | 377 | Enterprise source; needs canonical architecture, build, and release reconciliation. |
| `THATS-MY-LINGO` | 201 | Non-empty game repository; needs product-level code and release reconciliation. |
| `Spades-is-my_Lingo` | 192 | Non-empty Spades repository; needs product-level code and release reconciliation. |
| `thelingolegacy-hub` | 95 | Hub repository; default branch name is nonstandard and needs branch/governance review. |
| `LingoLegacy-MasterBlueprint` | 62 | Blueprint repository; reconcile against current Core registry. |
| `Lingofi-core` | 43 | Financial product source; remains subject to financial/security/compliance gates. |
| `Loyaltylaneapparel` | 37 | Apparel source; reconcile with the separate Loyalty Lane business boundary. |
| `-the-lingo-legacy-master` | 5 | Small master/placeholder repository; canonical status unknown. |
| `thats_my_lingo_app` | 0 | Empty repository shell. |
| `lingo_backend` | 0 | Empty repository shell. |
| `lingo_website` | 0 | Empty repository shell. |
| `lingo_admin_console` | 1 | Near-empty repository shell. |
| `Spades_is_my-lingo` | 0 | Empty duplicate-name shell. |
| `Tv-os` | 0 | Empty platform shell. |
| `Games` | 0 | Empty portfolio shell. |

**Required reconciliation:** designate one canonical repository per product; map aliases/duplicates to it; record default branch, source owner, build system, deployment target, product ID, and evidence pointer; then archive or redirect only after review. Do not delete or overwrite repositories as part of this inventory.

## Mobile build preparation

### Flutter / iOS
- Root `pubspec.yaml` exists and declares Flutter, Firebase Core, Firebase Auth, and Cloud Firestore.
- Root `pubspec.lock` was not found on main; reproducible dependency resolution is therefore pending.
- Main `ios/` contains a status README rather than a committed Xcode project.
- PR #793 adds a macOS workflow that attempts an ephemeral iOS scaffold, dependency resolution, analysis, tests, simulator/device unsigned builds, and a job-summary record.
- The workflow run failed before any step-level proof was retrievable. Do not claim that the Xcode scaffold, Flutter analysis, tests, or unsigned app bundle completed.
- Required next mobile gates: commit and verify the Flutter lockfile; generate/review a durable Xcode project; validate bundle ID, entitlements, privacy manifest, URL schemes, push/background capabilities; run iOS simulator and physical-device QA; separately configure approved Apple signing; then produce and inspect a signed IPA before any TestFlight/App Store action.

### Android
- No signed APK/AAB, Android device test matrix, Play App Signing record, or Play Console release evidence was verified.
- Required next gates: reproducible Flutter dependencies; Gradle/Android SDK build; package ID/signing configuration; emulator and physical-device tests; accessibility/performance checks; signed internal-test artifact; independent acceptance before Play rollout.

## Edge / backend integration

- Production domain and Worker route inventory were inspected read-only. The production route must not be switched to the separate Web Worker until source-to-deployment parity, access controls, health checks, route regressions, and rollback are accepted.
- Worker version upload is not deployment acceptance. Active version, candidate version, source commit, bundle digest, and route manifest must be correlated.
- Firebase package declarations and options files are not proof of working Firebase Auth/Firestore. Verify actual project selection, environment separation, rules, emulator tests, auth flows, tenant authorization, and data integrity.
- Supabase must be reviewed separately for PostgreSQL schema, migrations, RLS policies, tenant isolation, service-role containment, connection health, backup/restore, and app-level integration. Do not reuse D1/SQLite migrations as PostgreSQL migrations without dialect-specific review.
- No production secrets, DNS, Worker routes, Firebase project settings, Supabase schema, or financial configuration were changed during this inspection.

## CI admission diagnosis

The Web PR #72 run [48931986656](https://github.com/thelingolegacy-blip/TheLingoLegacy-Web/actions/runs/48931986656) is explicitly `startup_failure`, with an empty job list and no artifacts. The Web PR #73 source repair addresses the observed action ownership pattern in PR-triggered workflows, but has not yet executed on a hosted runner.

Two previously observed admission blockers remain distinct:
1. **Actions ownership allow-list:** workflows using GitHub-owned actions such as checkout/setup/upload may be rejected when policy permits only actions owned by thelingolegacy-blip. PR #792 repairs selected workflows only; the Web repository still has multiple workflows using GitHub-owned actions.
2. **Account billing restriction:** the earlier hosted canary explicitly reported an account billing lock. This is independent of action allow-list configuration.

The iOS run has a job record but no step records, downloadable logs, or artifacts. Its precise failure cause is therefore UNKNOWN from the available evidence. Do not attribute it to billing or source code without a diagnostic log or GitHub run annotation.

## Acceptance and release sequence

1. Preserve source, configuration, and current production route state.
2. Resolve GitHub account billing eligibility and the repository/org Actions allow-list policy.
3. Run zero-dependency hosted smoke first; require admitted job, runner identity, executed steps, logs, and evidence artifact.
4. Run CLI, Web, Flutter/iOS, Android, Firebase, Supabase, and edge verification independently with exact commit correlation.
5. Build signed mobile artifacts only after the unsigned builds, device QA, signing review, and privacy/compliance checks pass.
6. Reconcile deployed Worker source digest, active version, and production route manifest against approved source.
7. Implement and test Liquidators runtime in sandbox; keep G02 isolated until its separate admission and acceptance gates pass.
8. Obtain independent security, reliability, accessibility, performance, and product acceptance.
9. Record rollback and recovery proof, owner acceptance, and explicit human release authorization.
10. Deploy only after all release gates are green; verify production health and rollback readiness after the approved release.

## Performance, quality, and satisfaction measures

Do not declare performance or customer satisfaction improvements without baseline and post-change measurements. Record:
- Web/mobile launch and route latency (p50/p95), API latency, error rate, crash-free sessions, and cold-start behavior.
- Core Web Vitals and accessibility checks; Flutter frame timing, memory, startup, and battery impact.
- Task completion, onboarding conversion, authentication success, navigation completion, support contacts, and user-reported satisfaction.
- Build duration, CI queue/admission time, flaky-test rate, time-to-diagnosis, time-to-repair, escaped defects, and rollback duration.
- Segment results by product, platform, environment, app version, and release cohort; avoid combining unlike metrics.

## Evidence status vocabulary

Use only: VERIFIED, FAILED, BLOCKED, NOT RUN, UNKNOWN, AWAITING REVIEW, AWAITING ACCEPTANCE, AWAITING AUTHORIZATION, or NOT APPLICABLE (with reason). Source present, workflow configured, or version uploaded must never be promoted to runtime verified or production live.

---
**Current final disposition: BUILD/REPAIR WORK MAY CONTINUE IN ISOLATED BRANCHES. PRODUCTION RELEASE, G02 ACTIVATION, DNS/ROUTE PROMOTION, AND FINANCIAL OPERATIONS REMAIN ON HOLD.**
