# Cloudflare Pages mainline verification run

Date: 2026-11-30
Base commit: fb7ea90537439f182871a9e57b148b15cbdd619e
Purpose: trigger the existing isolated Cloudflare Pages test harness against the exact current Core mainline source.

## Scope
- This branch contains no application/runtime code changes.
- The Pages project is `lingo-legacy-github-integration-test`.
- Its build command is `node --version && npm --version && npm test`, followed by creation of a small static preview marker.
- The deployment is preview-only. `production_deployments_enabled` remains false.
- Both Pages deployment environments have `fail_open=false`.
- The preview branch is explicitly allowlisted for this one validation branch.
- No Firebase Hosting, production Worker, DNS, payment, database, secrets, or G02/Sentinel operation is invoked.

## Acceptance evidence to record
- Exact checked-out commit SHA.
- Cloudflare Pages deployment ID and stage result.
- Full build logs, including every npm test suite summary.
- Test totals, failures and skipped tests.
- Output asset and preview URL.
- Explicit statement that this is source/unit validation only; it is not production release acceptance, live SAAAE enforcement acceptance, or physical-device/store acceptance.

This evidence branch exists only to execute and record the alternative preview test route. It must not be merged as a substitute for independent review or production release gates.
