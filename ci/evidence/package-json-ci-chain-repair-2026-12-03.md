# Package JSON and Node regression-chain repair

Date: 2026-12-03
Base: 9d738422c76b0a29d406cc5bbd5200c143ec627a
Branch: `fix/package-json-ci-test-chain-2026-12-03`

## Confirmed root cause

Three consecutive Cloudflare Pages mainline preview builds failed with `npm ERR! EJSONPARSE` at `package.json` line 10, column 5. The manifest had a missing comma after `test:tml-public-surface` and duplicate `test` / `test:tml-preview` keys.

Affected mainline deployments:
- `4c94a5e1-ba2f-42e6-828a-1b7155701566`
- `ceea5891-73dd-4a17-8602-3ee3c05df5c0`
- `7094de94-b4e9-441e-871c-735f6b4e1026`

## Repairs

- Replaced malformed package metadata with valid JSON and unique script keys.
- Added one aggregate Node test command covering repair engine, all `scripts/tests/*.test.mjs`, SAAAE, loyalty, Doughboys campaign, VSM Phase 1, sitemap, flagship portal, and launch verification.
- Corrected Worker rate-limit test imports to use a file URL so relative module imports resolve; test fixtures now use unique edge-IP keys.
- Corrected Doughboys campaign fixtures to use the canonical `waterline-marker`.
- Corrected the VSM bot worker to resolve `bots.json` relative to its module URL.
- Corrected the world-directory test so a historical House of Avalon archive mention is not mistaken for current brand guidance.
- Added TAP reporting and bounded log-tail capture for preview builds.

## Successful preview execution

Exact PR branch head:
- Commit: `88e5c3e472da32f25c8c8bd893db3ed2203696b5`
- Deployment: `1034e8dc-175f-4355-9760-81fbbe82c830`
- Preview URL: https://1034e8dc.lingo-legacy-github-integration-test.pages.dev
- Build and deploy stages: `success`
- TAP summary: 196 tests, 196 passed, 0 failed, 0 skipped.

The combined public-surface/SAAAE validation branch then included this test harness with PR #742's House of D’USSE source corrections and PR #744's MFA policy/test updates:
- Combined commit: `42c4e15fb60d32bbe1841cefc6bdf84a57a1f53e`
- Deployment: `0a1108cd-8c5f-44b3-996d-b6eb9fb0f2a1`
- TAP summary: 196 tests, 196 passed, 0 failed, 0 skipped.
- Build and deploy stages: `success`.

## Preview-only controls

The Cloudflare Pages project `lingo-legacy-github-integration-test` remains preview-only:
- `production_deployments_enabled=false`
- `preview.fail_open=false`
- `production.fail_open=false`

The preview command only creates the test artifact after `npm test` exits successfully. The Pages log includes a non-fatal Wrangler config discovery warning; Pages skips the config and completes the build.

## Remaining gates

- GitHub Actions remains separately blocked by startup failures; this preview result is not GitHub Actions acceptance.
- G02 remains quarantined and unverified.
- Independent review, governance acceptance, SAAAE interactive Access testing, production Worker source/runtime parity, and release authorization remain separate gates.
- No production Worker, DNS, route, payment, production database, or live Access setting was changed by this source repair.
