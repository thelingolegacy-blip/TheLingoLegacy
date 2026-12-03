# Static backup safe-route repair

Date: 2026-12-03
Base: 9d738422c76b0a29d406cc5bbd5200c143ec627a

## Source changes
- Redirect `/legacy-home/` to the current portfolio front door.
- Redirect `/casino/` and `/live-casino-studio/` to the Demo Coins-only That’s My Lingo route.
- Redirect `/monetization/` to the non-transactional Drop preview.
- Add `static-site/drop/index.html` with no order, payment, checkout, deposit, purchase form, or delivery workflow.
- Align the static Full Entity Simulcast identity with THE PRESTIGIOUS HOUSE OF D’USSE.
- Add regression tests for redirects, non-transactional Drop copy, Demo Coins disclosures, and canonical House of D’USSE identity.

## Preview controls
Cloudflare Pages project: `thelingolegacy-static-backup`.
- Root directory: `static-site`.
- Production deployments explicitly disabled.
- Preview and production `fail_open=false`.
- Only the named repair branch was added to the preview allowlist; no production branch or custom domain was changed.

This is a preview-only source repair. It does not change the active apex Worker, DNS, routes, payments, or production runtime.
