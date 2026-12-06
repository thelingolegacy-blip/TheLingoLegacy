# LINGO Cloudflare Access Independent MFA Standard v1

**Status:** Adopted architecture baseline; staging policy hardening pending controlled change  
**Date:** 2026-12-06  
**Scope:** Cloudflare Zero Trust Access applications protecting LINGO operator, staging, administrative, and infrastructure surfaces  
**Production disposition:** PROTECTED HOLD. This standard does not authorize production changes.

## 1. Decision

Cloudflare Access independent MFA is the primary second-factor enforcement layer for human access to protected LINGO applications. Identity-provider authentication establishes the identity; Cloudflare Access independently verifies the second factor; the application and SAAAE still perform their own authorization.

IdP-reported MFA may be an additional Require condition where the configured IdP reliably reports the required method. It is not the sole basis for privileged-access MFA.

## 2. Enforcement chain

1. **Identity provider authentication:** authenticate the human identity and resolve the approved identity-provider connection.
2. **Cloudflare Access independent MFA:** require an enrolled, allowed second factor according to organization, application, and policy configuration.
3. **Cloudflare Access policy:** evaluate explicit identity selectors, exclusions, requirements, and decision. No broad or bypass grant for privileged applications.
4. **Application token validation:** validate Access JWT signature, issuer, audience, expiry, and the exact application-specific identity contract.
5. **LINGO SAAAE authorization:** perform server-side default-deny RBAC/ABAC, tenant/resource/environment checks, approval verification, idempotency, and append-only audit. Access MFA is not application authorization.

## 3. Observed account configuration — read-only snapshot, 2026-12-06

Cloudflare account `THE LINGO LEGACY` returned the following organization settings:

- `mfa_required_for_all_apps: true`
- Allowed independent authenticators: `biometrics`, `security_key`, `totp`, `piv_key`, `ssh_fido2_key`
- Organization MFA session duration: `24h`

The dedicated application `LINGO SAAAE Staging Privileged Executor`:
- Application ID: `32ebd30f-3edf-4b42-9e59-23372bcadd59`
- Hostname: `saaae-staging.thelingolegacy.com`
- Allow policy ID: `fb069644-812c-4a6f-ac2e-3977ef42d6fc`
- Includes exactly two explicitly named operator email identities.
- Application session duration: `1h`.
- Read-back showed no application-level `mfa_config` and no policy-level `mfa_config`; no policy `require` selectors were returned by the current Access API read. Therefore the app currently inherits organization-level independent MFA. The one-hour application session does **not** prove a one-hour MFA reauthentication interval; the inherited MFA session is 24 hours.

The separate `LINGO Execution Pipeline — Isolated Staging` policy has explicit independent MFA configuration allowing TOTP, biometrics, and security keys with a one-hour MFA session.

**Important distinction:** Cloudflare Access organization-level MFA for protected applications is not the same control as MFA on Cloudflare dashboard/account-member sign-in. Account-member MFA must be checked and enforced separately. Do not treat one as evidence for the other.

Public website applications with intentional Bypass policies are not privileged operator surfaces. Keep public delivery separate from administrative and execution endpoints; never attach privileged APIs to a public bypass application.

## 4. Target policy standard

| Application class | Target independent MFA | Target session |
|---|---|---|
| SAAAE privileged executor (staging) | Custom policy MFA: security key + TOTP fallback | 1 hour |
| Execution pipeline staging | Preserve existing explicit TOTP, biometrics, security key policy | 1 hour |
| Command Center staging | Inherit organization MFA; consider explicit policy MFA after scope review | 1 hour if explicitly configured |
| DX360 and private previews | Inherit organization MFA unless a stricter explicit policy applies | Organization default unless reviewed |
| Public websites | Public delivery remains separate; no privileged API exposure through bypass | Not applicable to anonymous public routes |
| SSH infrastructure applications | PIV and/or SSH FIDO2 key only, where supported and enrolled | 0m for every new SSH connection where operational recovery is verified |

For SAAAE, the target is **security_key + TOTP fallback**, with a one-hour MFA session. Do not set `0m` or remove fallback methods until each approved operator's authenticator enrollment, recovery path, device availability, and break-glass procedure are verified. Any break-glass path must be narrow, time-limited, separately approved, and audited; it must not silently bypass MFA.

Policy-level settings override application-level settings, which override organization-level settings. An explicit application-level Disable MFA cannot be repaired by a lower policy-level custom setting; never configure Disable MFA on a privileged app. Review all matching Allow policies for unintended MFA exemptions.

## 5. Required staging change procedure

Before changing the live SAAAE policy:

1. Retrieve and preserve the complete current application and policy configuration.
2. Confirm both approved operators can enroll and use at least one security key and TOTP fallback; confirm recovery access.
3. Prepare a minimal policy-only change that adds custom MFA settings `allowed_authenticators: [security_key, totp]`, `session_duration: 1h`, and `mfa_disabled: false`, preserving identity selectors, policy decision, precedence, application hostname, IdP binding, cookie protections, and all unrelated fields.
4. Apply only to the staging policy; do not change organization settings or production applications.
5. Read back the complete app and policy and compare every field against the approved pre-change snapshot.
6. Execute and retain evidence for: valid operator + security key, valid operator + TOTP fallback, expired MFA session re-prompt, unauthorized identity denial, and no-MFA/invalid-factor denial.
7. Verify SAAAE's own Access JWT validation, default-deny RBAC/ABAC, approval, idempotency, and audit behavior independently.
8. Maintain a tested rollback to the exact prior staging policy snapshot. If any approved operator is locked out or any negative test passes unexpectedly, restore the prior configuration and stop.

No live Access policy change is authorized by this document alone. The operator-enrollment and recovery prerequisites must be verified first.

## 6. Acceptance evidence

- [ ] Organization-level independent MFA remains required for protected Access applications.
- [ ] SAAAE staging policy explicitly specifies security key + TOTP fallback and a one-hour MFA session.
- [ ] Both approved operators' enrollment and recovery paths are confirmed.
- [ ] Every matching Allow policy is reviewed; no privileged Bypass or Disable MFA path exists.
- [ ] Allowed security-key and TOTP logins succeed.
- [ ] Unauthorized, no-MFA, invalid-factor, and expired-session cases deny or re-prompt as expected.
- [ ] Access JWT validation and application SAAAE authorization are independently tested.
- [ ] Cloudflare dashboard/account-member MFA is independently verified and enforced.
- [ ] Read-back, before/after diff, test logs, operator confirmation, and rollback evidence are retained.
- [ ] Production Access configuration remains unchanged until separate production authorization.

## 7. Change and evidence boundaries

This document records a target standard and a read-only observed snapshot. No Cloudflare Access setting, account-member setting, IdP configuration, application, policy, DNS record, Worker route, secret, or production resource was changed while preparing it.

**Final control sequence:** Preserve → Repair → Verify → Accept → Authorize → Release.
