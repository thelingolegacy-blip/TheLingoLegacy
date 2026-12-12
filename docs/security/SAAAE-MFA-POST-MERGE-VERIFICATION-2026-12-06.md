# SAAAE MFA Post-Merge Verification Addendum

**Observed:** 2026-12-06  
**Scope:** Cloudflare Access SAAAE staging privileged executor and its supporting GitHub evidence  
**Disposition:** Policy configuration verified; interactive acceptance remains NOT VERIFIED; production remains PROTECTED HOLD.

## 1. Live Cloudflare read-back

A fresh read-only API inspection of the dedicated Access application `LINGO SAAAE Staging Privileged Executor` (`saaae-staging.thelingolegacy.com`) confirmed:

- Application session duration: `1h`.
- The single Allow policy remains precedence `1`.
- The exact two previously authorized operator email selectors remain present.
- `exclude: []` and `require: []` remain unchanged.
- Policy `mfa_config.allowed_authenticators: [security_key, totp]`.
- Policy `mfa_config.session_duration: 1h`.
- Policy `mfa_config.mfa_disabled: false`.
- No additional SAAAE application policy was returned.

The Access organization read-back confirmed `mfa_required_for_all_apps: true`, with organization MFA session duration `24h` and allowed authenticators `biometrics`, `security_key`, `totp`, `piv_key`, and `ssh_fido2_key`. These organization settings were read only and not changed.

## 2. Cloudflare dashboard/account-member MFA

A fresh account-member read returned one accepted Cloudflare account member. Its user record reports `two_factor_authentication_enabled: true`. The Cloudflare account settings also report `enforce_twofactor: true`.

This closes the account-member **configuration/record** evidence item that was previously listed as wholly unverified. It does not prove a fresh interactive Cloudflare dashboard sign-in completed an MFA challenge. That interactive challenge remains NOT VERIFIED.

## 3. Authentication event evidence

A read-only Access authentication-log query filtered to the SAAAE application UID from the start of 2026-12-06 returned zero events. Therefore the inspected evidence contains no SAAAE-specific successful security-key login, TOTP fallback login, expired-session re-prompt, unauthorized-identity denial, or missing/invalid-factor denial.

Do not infer success or failure of those interactive scenarios from an empty log result. They remain NOT RUN / NOT VERIFIED until operators complete the tests through the actual login flow and retain the corresponding event evidence.

## 4. GitHub PR #763 post-merge audit

PR [#763 — Establish Cloudflare Access independent MFA baseline](https://github.com/thelingolegacy-blip/TheLingoLegacy/pull/763) is closed and merged. Its merge commit is `91d636a4d628ef8ee0bec6f6ffb6911c4752efaa`.

The post-merge audit found:

- No submitted pull-request reviews.
- Two workflow runs associated with the PR head; both ended `startup_failure`, and the inspected jobs endpoint returned zero jobs for each.
- Two workflow runs associated with the merge commit: one ended `startup_failure` with zero jobs; the hosted canary ended `failure` with one failed job.
- No workflow artifacts were returned for the inspected runs.
- The PR body itself says interactive authentication tests remain pending and calls for the PR to remain draft until interactive evidence and CI/review requirements are satisfied, but the actual GitHub PR state is merged.

**Governance finding:** The merge is a repository event, not evidence of security acceptance. PR #763 did not establish a passing CI run, a submitted review, or completed interactive MFA acceptance in the inspected records. Keep these as explicit open gates; do not backfill a PASS or treat the merge as authorization to release.

## 5. Acceptance ledger

| Control | Evidence state |
|---|---|
| SAAAE policy MFA configuration | PASS — fresh live API read-back |
| Two-operator allowlist and policy precedence | PASS — fresh live API read-back |
| Organization Access MFA required | PASS — fresh live API read-back |
| Cloudflare account-member MFA setting | PASS — account enforcement and member record report enabled |
| Fresh dashboard MFA challenge | NOT VERIFIED |
| Operator 1 security-key login | NOT RUN / NOT VERIFIED |
| Operator 1 TOTP fallback | NOT RUN / NOT VERIFIED |
| Operator 2 security-key login | NOT RUN / NOT VERIFIED |
| Operator 2 TOTP fallback | NOT RUN / NOT VERIFIED |
| One-hour MFA expiry and fresh challenge | NOT RUN / NOT VERIFIED |
| Unauthorized identity denial | NOT RUN / NOT VERIFIED |
| Missing/invalid MFA denial | NOT RUN / NOT VERIFIED |
| SAAAE Access JWT validation | NOT VERIFIED |
| SAAAE server-side RBAC/ABAC, approvals, idempotency and audit integration | NOT VERIFIED |
| PR #763 review and CI acceptance evidence | FAIL / UNVERIFIED — no reviews; no passing workflow; failed/startup-failure runs |
| Production configuration | NOT CHANGED; PROTECTED HOLD |

## 6. Required operator-run tests

The two authorized operators must use the real staging login in a controlled test window:

1. Sign in with the registered security key and retain the successful Access event.
2. In a separate session, exercise TOTP fallback and retain the successful event.
3. After the one-hour MFA session expires, verify a fresh challenge is required.
4. Attempt access using an identity outside the two-operator allowlist and verify denial.
5. Test missing and invalid second-factor scenarios and verify denial.
6. Separately perform a fresh Cloudflare dashboard/account-member sign-in and verify its MFA challenge.

Do not ask an operator to disclose a TOTP seed, recovery code, private key, or security-key secret. Capture only non-secret test outcome, timestamp, application, actor identifier, event/ray ID, and allow/deny result.

If a negative test unexpectedly succeeds, stop privileged staging operations, preserve logs, and investigate before further use. Do not weaken or broaden the policy to make a test pass.

## 7. Change boundary

This addendum records read-only verification and GitHub evidence. It makes no Cloudflare, DNS, Worker, route, secret, account membership, organization, or production changes. The SAAAE staging MFA policy remains configured as read back. Production remains PROTECTED HOLD.

**Acceptance sequence:** Preserve → Repair → Verify → Accept → Authorize → Release.
