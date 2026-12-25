# Static backup safe-route repair

Date: 2026-12-03
Base: 9d738422c76b0a29d406cc5bbd5200c143ec627a

## Source changes
- Redirect `/legacy-home/` to the clean portfolio front door.
- Redirect `/casino/` and `/live-casino-studio/` to the Demo Coins-only That’s My Lingo route.
- Redirect `/monetization/` to the non-transactional Drop preview.
- Add `static-site/drop/index.html` with no active checkout, payment form, deposit, purchase request, or delivery workflow.
- Synchronize the static Full Entity Simulcast copy to canonical House of D’USSE.
- Add four regression tests for redirects, non-transactional Drop copy, Demo Coins disclosures, and canonical House of D’USSE identity.

## Successful static backup preview
- Project: `thelingolegacy-static-backup`
- Deployment: `3aaf2db6-7239-4fed-b8ed-7e2057e94aa6`
- Source commit: `b0eec01824e32716d3c1f0738c21ecf5546db585`
- Preview URL: https://3aaf2db6.thelingolegacy-static-backup.pages.dev
- Queued, initialize, clone, build, deploy: all `success`.
- Cloudflare Pages parsed 10 valid redirect rules and 1 header rule, then published the static site successfully.

## Regression suite
The exact source and test files from this PR were included in the combined validation branch:
- Combined validation commit: `4b7c78d55488c68808f555b0c6ca82c581633e5a`
- Test preview deployment: `c39591f8-e233-409e-b71f-64371c05171b`
- TAP: 200 tests, 200 passed, 0 failed, 0 skipped.
- Test preview build and deploy stages: success.

## Preview-only controls
Cloudflare Pages `thelingolegacy-static-backup` remains production-disabled:
- `production_deployments_enabled=false`
- `preview.fail_open=false`
- `production.fail_open=false`
- Only this repair branch was added to its preview allowlist; production branch remains `recovery/static-backup-2026-10-24`.

## Acceptance boundary
This is static-backup preview and combined test evidence only. It does not change or repair the active apex Worker, production DNS, production routes, payments, or current production runtime. No production release was authorized.
