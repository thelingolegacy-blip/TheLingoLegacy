# Launch verification status snapshot — 2026-12-01

This public-facing status page is an evidence snapshot, not a certification. It distinguishes public reachability and TLS from execution, security, product, and release acceptance.

## Verified observations

- The public apex homepage is reachable; `www.thelingolegacy.com` redirects to the apex.
- Cloudflare zone SSL mode is `strict`; the zone certificate status is active and the active certificate inventory includes the apex and wildcard hostname.
- The catch-all Worker production deployment remains version 137 at 100%.
- The exact-root flagship Worker production deployment remains version 1 at 100%.
- Newer Worker versions are preview candidates, not production acceptance.
- Core and Web GitHub Actions latest inspected runs fail with `startup_failure` before job creation.
- The SAAAE staging allow policy has no MFA requirement, and the only accepted Cloudflare account member has MFA disabled.
- DNS still includes `casino.thelingolegacy.com` → AppDeploy, `app.thelingolegacy.com` → Pages, and `admin.thelingolegacy.com` → Firebase Hosting.

## Release disposition

- PROTECTED HOLD: ACTIVE
- G02: FAIL / UNVERIFIED
- Production promotion: BLOCKED
- Payments, cash-out, redeemable rewards, and real-money gameplay: DISABLED

## Evidence limitations

Public reachability does not establish origin health, full route correctness, Worker source parity, authenticated access, data integrity, mobile/device behavior, or rollback readiness. GitHub Actions startup failure is not a test failure and is not a test pass. Preview tests are not production certification.

No production DNS, routes, Workers, Firebase, secrets, payments, or data were changed by this status correction.

Test maintenance note: the launch-status regression assertion matches the published sentence “do not prove source parity”; it does not infer acceptance from the TLS check.

Preview-harness note: optional test scripts are invoked only when the corresponding script file exists on the branch, so independent draft branches can share the same non-production Pages test lane without missing-script failures.
