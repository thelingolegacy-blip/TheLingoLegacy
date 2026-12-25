# LINGO Command Center — Production Promotion Readiness Runbook

**Status:** preparation only; no production changes authorized by this runbook.  
**Current staging release:** PR #697, branch feat/cloudflare-command-center-staging-2026-11-29.  
**Current staging service:** lingo-saaae-staging, version 3.

## 1. Production baseline

Read-only Cloudflare inventory shows existing production routes assigned to the established production Worker(s), including the apex and www routes on thelingolegacyv-5. No dedicated production SAAAE/Command Center Access application was found. Existing website Access apps are not substitutes for a privileged executor application.

**Do not** attach the staging Worker, staging D1, staging Durable Object namespace, or staging grants to production.

Production hostname is intentionally unresolved. Do not invent saaae.thelingolegacy.com or command-center.thelingolegacy.com; the release owner must confirm the canonical name before any production Access/DNS setup.

## 2. Required production architecture

- Separate production Worker script and deployment lifecycle.
- Separate production D1 database, migration history, backup/restore plan, and service bindings.
- Separate production Durable Object namespace and class migration tag.
- Separate Cloudflare Access self-hosted application and explicit allowlist.
- Access policy: allow named production operators only; require MFA; no Bypass; no Everyone; no wildcard email domain unless separately risk-approved; short session; HttpOnly/SameSite Strict cookies; automatic identity redirect.
- Separate production grants, principal records, approval records, and audit stream.
- Production Workers AI quota/budget control and monitoring. Do not assume staging free-tier use or account quota can be relied upon for production load.
- No browser/mobile client receives provider credentials, Cloudflare API tokens, or privileged execution capability.

## 3. Pre-promotion gates

| Gate | Required evidence | Failure action |
|---|---|---|
| Source | PR reviewed, exact commit SHA pinned, no unreviewed changes | Stop |
| CI | Focused tests and aggregate npm test pass on healthy runner | Stop |
| Access | Production app/policies read back; MFA and identity tests pass | Stop |
| Identity | JWT issuer/audience/signature/expiry/revocation checks pass | Stop |
| Authorization | RBAC/ABAC default-deny, tenant/resource isolation, grant expiry/revocation tests pass | Stop |
| Approval | High-impact action approval is signed, exact-payload bound, dual-control, single-use | Stop |
| Audit | Intent/outcome events durable; append-only behavior and independent integrity verification pass | Stop |
| Data | Production D1/DO isolated; migration dry-run, backup, restore, and retention evidence | Stop |
| AI | Provider/model terms reviewed; request/token/neurons caps; budget and quota alerts; no paid fallback without approval | Stop |
| Security | Independent review with no unresolved critical/high findings | Stop |
| Device QA | iOS, Android, tablet, LG webOS pass; accessibility and performance evidence | Stop |
| Rollback | Previous production Worker version, DNS/route reversal, D1 recovery point, DO recovery plan validated | Stop |

## 4. Promotion sequence (only after gates pass)

1. Freeze the reviewed release SHA and record the PR, build, test, and security evidence.
2. Export/backup current production Worker configuration, route inventory, DNS records, D1 state/bookmark, and DO recovery data.
3. Provision the production Access app on the owner-confirmed hostname. Configure identity provider, MFA, short session, allowlist, and no Bypass. Test unauthenticated redirect, valid operator, invalid operator, and expired session.
4. Provision new production D1 and DO resources. Apply reviewed production migrations. Confirm production grants use environment='production'; never copy staging grants.
5. Upload the reviewed Worker version with production-only bindings and secrets. Do not use a staging script name or staging database ID.
6. Verify the new Worker on an isolated preview endpoint behind production Access before routing user traffic.
7. Create production DNS/Worker route only after the release owner confirms the exact hostname and target. Keep current apex/www routes untouched unless the promotion explicitly includes them.
8. Start with a small canary only if the application supports safe traffic splitting and the rollback target is verified. Suggested sequence: 1% → 10% → 25% → 50% → 100%, with health/error/latency/authorization/audit checks between steps.
9. At every stage verify: authenticated health, allowed/denied requests, D1 read/write boundaries, DO state, AI usage, error rates, and no prompt-body persistence.
10. Record final production deployment ID, Worker version, route/DNS IDs, database IDs, DO namespace ID, policy IDs, test run IDs, and release approver.
11. Keep the previous Worker version and data recovery points available for the agreed rollback window.

## 5. Rollback procedure

Trigger rollback on authentication bypass, authorization failure, cross-tenant data exposure, audit loss, unexpected prompt persistence, elevated 5xx/latency, quota/cost breach, or data-integrity anomaly.

1. Stop promotion immediately; do not continue traffic ramp.
2. Reassign the production Worker deployment to the last verified version or route to the previous stable Worker.
3. Revert only the exact production DNS/route changes from this promotion; do not change unrelated LINGO routes.
4. If D1 data integrity is affected, restore to the reviewed Time Travel bookmark or tested backup under the data-owner's approval. Do not blindly replay non-idempotent operations.
5. If DO state is affected, use the validated export/restore or application reconciliation plan; do not delete the namespace.
6. Disable the feature flag or inference route if provider behavior is implicated; do not rotate secrets unless compromise is confirmed and the secret owner approves the rotation plan.
7. Preserve logs, audit records, deployment metadata, and incident timeline. Reconcile intent/outcome events before retrying.
8. Require independent post-rollback verification before reopening traffic.

## 6. Staging-to-production delta

| Item | Staging | Production requirement |
|---|---|---|
| Access app | LINGO SAAAE Staging Privileged Executor | New dedicated production app; hostname pending owner confirmation |
| D1 | asklingo-v2-staging-isolated-20261130 | New isolated production database |
| DO | SAAAEControlSession staging namespace | Separate production namespace |
| Worker | lingo-saaae-staging | New production script/version |
| Grant environment | staging | production |
| AI cap | 20 requests/operator/day; 384 output tokens | Production budget, quotas, monitoring, and explicit cost approval |
| Route | saaae-staging.thelingolegacy.com/* | Owner-approved production hostname only |
| Session | Metadata only; no transcript | Retention/privacy policy and controls approved before any transcript persistence |

## 7. Release authorization record

Before production mutation, record all of the following in the release PR:

- Exact source commit and PR.
- Exact production hostname, Worker name, D1 ID, DO namespace, Access app/policy IDs, and secrets to be bound (never include secret values).
- Canary percentages and health thresholds.
- Rollback version and data recovery points.
- Test run IDs and independent reviewer.
- Explicit approver, timestamp, and statement authorizing the named production changes.

This document prepares production promotion. It does not itself deploy, merge, migrate, rotate, delete, or alter production resources.
