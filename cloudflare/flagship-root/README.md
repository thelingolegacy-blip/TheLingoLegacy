# Flagship root Worker — recovered source baseline

This directory contains a source snapshot recovered from the currently deployed Cloudflare Worker `lingo-flagship-root`.

## Provenance

- Zone: `thelingolegacy.com`
- Exact-root route: `thelingolegacy.com/`
- Route ID: `04e6903aedf14510b58b34b57df699e1`
- Worker: `lingo-flagship-root`
- Deployment ID: `31ccefbb-ddf4-4a62-974b-3ee9d0bc81d3`
- Deployed version: `658acd1a-997b-45cd-b8fc-e59c59b26b45`
- Traffic allocation observed: 100%
- Bindings observed in the cutover runbook: none


- Compatibility date: `2026-09-01`
- Compatibility flags: `nodejs_compat`
- Usage model: `standard`
- Cloudflare script ETag: `763efc28368aa4585b0e92bcd546918d69acfe10f05e1ed099c66fde6a7005a8`
- Recovered source SHA-256: `9dab8b015ff50c16f075f5d26866e0ab93ab925e1f3399ebd1312d1211f2287f`
- Recovered source size: `30,715` bytes

The separate catch-all Worker was independently observed at version `137` (version ID `2d161fa5-598f-4998-ada8-7ac4c72c3461`) with the `ASSETS`, `CANONICAL_DOMAIN`, and `PUBLIC_SITE_URL` bindings. The exact-root Worker has no bindings. Do not treat these two runtime contracts as interchangeable.

## Important boundary

This is a recovered source baseline, not a deployment authorization or a completed migration. It was not deployed or modified in Cloudflare by this change. The live root Worker is still a separate production route from the catch-all Worker `thelingolegacyv-5`.

Before using this file for any future deployment:
1. Review the recovered source against the current public homepage and approved brand canon.
2. Run syntax, security, accessibility, responsive, and route tests.
3. Add a dedicated, reviewed Wrangler configuration and environment contract for the root Worker.
4. Verify route precedence, rollback targets, and the www/apex experience in isolated staging.
5. Obtain independent release acceptance and explicit production promotion authorization.

Do not add this Worker to the catch-all configuration or change the exact-root route as a shortcut.


## 2026-12-01 flagship portal candidate

A separately scoped portal candidate is now staged in this directory and should be reviewed independently from the broader navigation/content changes in PR #548.

- The root Worker serves the flagship discovery portal only for `GET /` and `HEAD /`; it does not take ownership of non-root paths.
- The portal uses the shared `/assets/flagship-home.css` and `/assets/flagship-home.js` files. The latter provides local realm search and category filtering.
- The portal uses the approved “One Legacy. Many Worlds.” identity and does not advertise Stripe checkout or live payments.
- Identity, live payments, cash-out, redeemable rewards and real-money gameplay remain explicitly disabled pending independent security, legal, provider and release checks.
- A source-level regression suite checks the identity/payment copy, response boundary, security headers, and existence of every internal homepage asset/destination.

This remains a GitHub review candidate. It has not been promoted to the Cloudflare exact-root Worker. The active production version, route, DNS, and traffic allocation are unchanged. A successful Pages preview test is not equivalent to exact-root Worker runtime/browser acceptance; obtain independent browser QA and release approval before any promotion.
