# LINGOzap — Existing Platform Inventory Addendum

**Observed:** 2026-12-07 source inspection of canonical Core `main` at `91d636a4d628ef8ee0bec6f6ffb6911c4752efaa`.  
**Purpose:** Record the exact reuse boundaries discovered after the initial workorder was drafted.  
**Status:** Read-only source inventory; no runtime or provider mutation.

## Existing source surfaces

| Surface | Exact inspected path / source | Observation | LINGOzap disposition |
|---|---|---|---|
| Shared Flutter client | `lib/main.dart` | Existing LINGO Universe Hub shell; currently offline preview if Firebase options unavailable | Reuse the existing app and add a bounded LINGOzap feature module after the existing mobile candidate is reconciled |
| Flutter identity entry | `lib/auth/firebase_entry.dart` | Firebase Auth sign-in/create/reset/verification UI; app gates on Firebase session and verified email | Reuse identity entry; add server-side LINGO ID/SAAAE authorization. Firebase UID alone is not permission |
| Firebase environment guard | `lib/firebase/firebase_configuration.dart`, `.firebaserc` | Staging project ID is `lingo-legacy-staging`; config guard checks project identity and rejects placeholders | Staging configuration only; no production identity/data path is accepted by this observation |
| Server token verification | `src/auth/firebase-id-token.mjs` | Verifies Firebase ID token signature/issuer/audience/time claims; source explicitly states identity verification only | Candidate shared verifier; must be tested at the exact deployed Worker/runtime and followed by SAAAE authorization |
| Primary Worker | `worker.js`, `wrangler.jsonc` | Canonical Worker is `thelingolegacyv-5`; current Worker source has protected routes and payment checkout fail-closed (`BILLING_DISABLED`) | Do not edit or deploy primary Worker for LINGOzap in this foundation pass; route addition requires separate review and approval |
| Existing server source | `src/server/slot-engine.mjs` | Existing server module is game/slot-engine specific | Do not reuse game-economy settlement as a financial wallet ledger |
| Existing mobile Android | `android/` | Gradle Kotlin DSL scaffold, app module, settings/build files and wrapper directory exist | Existing scaffold only; no verified debug APK/AAB or release signing |
| Existing mobile iOS | `ios/Runner.xcodeproj/project.pbxproj.stub`, `ios/Runner/GeneratedPluginRegistrant.m.stub` | Placeholder files with `.stub` extensions; no accepted Xcode project | Not build-ready; do not claim iOS app completion |
| Existing webOS | `webos/README.md` | Documentation only; no app package/manifest | Not build-ready; requires a separate TV app shell and remote-navigation QA |
| Web root | `app/index.html` | Root app directory currently contains a single HTML file in the inspected tree | No LINGOzap responsive web application verified |
| Shared data registry | `infrastructure/registry/` | Existing JSON registry contains repository, worker, binding, Firebase, collection and environment records | Extend only after registry owner/schema approval; no parallel registry |
| Existing staging control plane | `cloudflare/workers/lingo-saaae-staging.js`, staging config | Existing SAAAE staging worker/service has its own documented isolated D1 and Durable Object resources | Do not reuse its D1/DO for customer financial data; scope is control-plane metadata and audited staging operations |

## Current CI evidence for this branch

- The first three-file PR head `131e27ddbb3a95f3e718fe66397fb3401332e752` produced two pull-request workflow runs: `47963326306` (LINGO Legacy CI Validation) and `47963324572` (Crimson Smoke UI — static validation).
- Both returned `startup_failure`; the Jobs API returned zero jobs for both. No test steps, logs, or artifacts exist for that head. This is **not** a test pass or test failure; hosted execution did not start.
- After the inventory addendum commit `717d545e3c0e2bd23fdc27d8222c67457cfab588`, the workflow-run lookup returned no pull-request runs. CI execution for the current PR head is therefore **NOT RUN / NOT VERIFIED**, not passed.
- On the base commit `91d636a4d628ef8ee0bec6f6ffb6911c4752efaa`, the hosted zero-dependency canary run `47695553641` failed. Its job record has no step summary; no usable test evidence was established.

## Mobile build evidence

- The existing mobile readiness source records a Flutter web preview deployment and prior Flutter/Node test results on specific earlier branches/SHAs. Those are historical branch-specific results, not proof for LINGOzap code or the current PR head.
- Android: scaffold is present, but no APK/AAB or device test is verified. Release signing remains intentionally unsigned.
- iOS: Xcode project and generated registrant remain placeholders; no IPA/archive/device test is verified.
- webOS: no app manifest/package or remote-navigation implementation exists.
- Firebase: staging-only identity options are guarded; the existing root Flutter preview can operate offline. No LINGOzap financial API or ledger is connected.

## Required next implementation boundary

1. Keep the existing root Flutter app, identity entry, Firebase staging guard, token verifier, primary Worker, and registry intact.
2. Add LINGOzap as a feature module only after path-level Flutter package/dependency and mobile candidate reconciliation.
3. Implement money primitives and ledger invariant tests in a new isolated module; no existing game wallet or reward balance may be mapped to USD/BTC.
4. Add a testnet adapter behind an explicit network identity guard. Do not use mainnet or customer keys.
5. Expose API routes only in an isolated staging Worker or approved existing app service after ownership, route and binding review. Do not add a route to the primary production Worker as part of this documentation PR.
6. Reconcile Android Gradle wrapper provenance and build; generate a valid iOS project through Flutter's supported toolchain and validate signing only in approved secret storage; create a distinct webOS package only when that target is scheduled.
7. Obtain successful exact-head CI job execution, retrievable logs and artifacts before acceptance.

**Conclusion:** The shared platform has useful identity, Flutter, Cloudflare and policy building blocks. It does not yet contain a verified LINGOzap application, customer financial ledger, Bitcoin wallet, Lightning adapter, or real-money integration.
