# THE LINGO LEGACY — Flutter + Firebase + Cloudflare Roadmap

## Goal
Create a connected ecosystem where:
- the web frontends remain the public studio shell
- a Flutter app powers mobile experiences
- Firebase manages auth and data
- Cloudflare secures and routes the full delivery layer

## 1. Flutter App Skeleton

Recommended folders:

```text
/lib
  /core
    constants.dart
    theme.dart
    routes.dart
  /features
    /home
    /game
    /profile
    /worlds
    /commerce
    /studio
  /services
    auth_service.dart
    firestore_service.dart
    media_service.dart
    analytics_service.dart
  /widgets
    shared_header.dart
    product_card.dart
    world_map.dart
```

### Flutter base principles
- Shared theme matching the Lingo Legacy gold / noir / cyan language
- Mobile-first navigation with product hubs and world map
- Offline-safe shell for static product content
- Full Firebase integration for identity + persistence

## 2. Firebase Setup

### Use these Firebase products
- Authentication
- Cloud Firestore
- Firebase Storage
- Cloud Functions
- Cloud Messaging
- Analytics

### Config file
```dart
import 'package:firebase_core/firebase_core.dart';

Future<void> initializeFirebase() async {
  await Firebase.initializeApp();
}
```

### Security model
- Only signed-in users can access private profiles
- Admin-only access for studio and release controls
- Public reads for non-sensitive product metadata
- Restricted writes for payouts, payouts/commerce flows, and studio operations

## 3. Cloudflare Edge Setup

### Responsibilities
- Edge caching for images and static media
- Route-based site delivery for product surfaces
- DDoS and rate limiting protections
- Worker-based logic for path and hub routing

### Example route behavior
```javascript
addEventListener('fetch', event => {
  event.respondWith(handleRequest(event.request));
});

async function handleRequest(request) {
  const url = new URL(request.url);
  const path = url.pathname;

  if (path === '/' || path === '/index.html') {
    return fetch('https://thelingolegacy.com');
  }

  if (path.startsWith('/kottons-code')) {
    return fetch('https://thelingolegacy.com/kottons-code/');
  }

  if (path.startsWith('/loyalty-lane')) {
    return fetch('https://thelingolegacy.com/loyalty-lane-apparel/');
  }

  return fetch(request);
}
```

## 4. Suggested product domains

- `thelingolegacy.com` — ecosystem homepage
- `app.thelingolegacy.com` — mobile web / Flutter web shell
- `studio.thelingolegacy.com` — admin and production tools
- `media.thelingolegacy.com` — shared video and image CDN
- `api.thelingolegacy.com` — backend APIs

## 5. Release governance

Use fail-closed policies:
- no live payouts without approval
- no production data activation without verification logs
- no production deploy without QA and architecture sign-off
- all telemetry and live features remain gated until explicit approval

## 6. Completion plan

1. Connect Firebase project and security rules
2. Create Flutter app shell and theme
3. Add auth and user management
4. Add Firestore models for worlds, games, profiles, and commerce
5. Replace ad hoc static routes with Cloudflare Worker routing
6. Connect assets to CDN and optimized media delivery
7. Final QA and production sign-off

This provides the direct path from the current static web studio to a live app ecosystem with Firebase and Cloudflare in the production stack.


## 7. Independent verification record — 2026-12-07

### Passed preview and code-verification lanes
- Core static-site preview: commit `54f8719525b39f5a1fb0ed26319e8fdf3e93ec1b`; Cloudflare Pages project `lingo-storyworlds-verification-20261205`; deployment `8480f462-46e7-4ff9-8481-77b92c692cc8` completed successfully. The full Node test command and Wrangler dry-run completed; preview deployment only.
- Flutter/Firebase preview: same Core commit; Cloudflare Pages project `lingo-flutter-firebase-preview`; deployment `a88794bd-fceb-4e38-b655-bfbcf5975c61` completed successfully. The Flutter web preview build passed and 157 test cases passed. Firebase remains intentionally unconfigured; this is an offline preview, not a live Firebase integration.
- Floot LINGO Mobile Hub: TypeScript check passed; all 3 Jasmine spec files passed; all 37 example/spec files type-check clean.
- Enterprise verification: 31 tests passed, 0 failed.
- Web application: draft PR #60. Cloudflare Pages deployment `c0ebc645-d87d-45f8-81d8-9d722920d407` built successfully and deployed 1,489 preview assets. Remote HTTP smoke tests were redirected to Cloudflare Access; no Access policy was weakened. A local Wrangler smoke runner has been added and its replacement build is pending.

### Platform readiness still unverified
- Android: scaffold exists; debug build is conditional on an Android SDK being available. No signed APK/AAB, Play Console submission, or release signing has been verified.
- iOS: the repository contains a project stub, not a complete Xcode project. No macOS/Xcode build, signing, TestFlight, or App Store artifact has been verified.
- LG webOS / ThinQ: the repository contains a README only; no appinfo manifest, packaged webOS application, emulator QA, or LG submission artifact has been verified.

### Governance and production gates
- Latest Core GitHub Actions: 8 `startup_failure` runs with 0 jobs. Latest Web run: `startup_failure` with 0 jobs. No job logs or artifacts are available; the repository/account-specific cause remains unresolved.
- Core PR #766 and Web PR #60 remain draft. No current independent review has approved either head.
- Main branches were previously found without branch protection; production source/deployment SHA provenance remains incomplete.
- Production remains PROTECTED HOLD. No production Worker, route, DNS, Access policy, payment setting, branch protection, or release state was changed.

This record distinguishes successful preview/code checks from native-platform, backend, governance, and production acceptance. A preview build is not a production release.
