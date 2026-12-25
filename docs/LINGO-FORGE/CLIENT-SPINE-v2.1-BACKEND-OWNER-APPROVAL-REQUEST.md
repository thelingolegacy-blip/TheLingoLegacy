# LINGOforge Client Spine v2.1 — Backend Owner Approval Request

**Status:** AWAITING EXPLICIT OWNER DECISION  
**Date:** 2026-12-16  
**Related remediation:** PR #854 — Post-Merge Reconciliation  
**Target environment:** Dedicated non-production only  
**Production:** NOT AUTHORIZED  
**Payments/settlement:** LOCKED

## 1. Purpose

This record requests a narrowly scoped decision to establish a dedicated, isolated non-production backend and resource registry for the LINGOforge Client Spine. It does not authorize production deployment, payment processing, migration of existing data, or reuse of any ASK LINGO/SAAAE resource.

## 2. Required owner decisions

Each item must be explicitly approved or declined. Blank, inferred, or default values are not approval.

| Decision | Required owner entry |
|---|---|
| Accountable resource owner (person/team) | PENDING |
| Canonical backend repository and package path | PENDING |
| Cloud provider account and account identifier | PENDING |
| Non-production environment name and isolation boundary | PENDING |
| Dedicated Worker/service name | PENDING |
| Dedicated D1 database name and immutable ID (after provisioning) | PENDING |
| Dedicated R2 bucket name and immutable ID (after provisioning) | PENDING |
| Durable Object namespaces, if required | PENDING / NOT YET DETERMINED |
| Identity issuer, audience, and claim contract | PENDING |
| Worker execution identity and admission owner | PENDING |
| Logs, traces, retention, and redaction policy | PENDING |
| Migration owner, migration review, backup, and restore policy | PENDING |
| Budget owner and maximum approved non-production spend | PENDING |
| Approval expiry / review date | PENDING |

## 3. Non-reuse boundaries

The following observed resources are excluded from this approval request and must not be rebound, migrated, repurposed, or treated as disposable:

- `lingo-execution-staging` and its `SAAAE_DB` binding to `asklingo-v2-staging-isolated-20261130`.
- ASK LINGO/SAAAE staging Workers and databases, including `asklingo-v2-staging-20261122`.
- Existing public-site Workers, production databases, payment services, DNS, secrets, and customer data.

Any future proposal to reuse an existing resource requires a separate impact assessment, owner approval, security review, data-owner approval, and independent readback. No reuse is implied here.

## 4. Proposed technical controls

The dedicated non-production environment must have:

1. Separate account/environment/resource identities and no production data.
2. Least-privilege, short-lived credentials; no shared operator secrets.
3. Explicit service identity, verified issuer/audience/claims, and tenant isolation.
4. D1 migrations reviewed and versioned before execution; backup and restore rehearsal before destructive changes.
5. R2 private by default, scoped object access, retention rules, and immutable evidence custody.
6. Worker logs and traces enabled with PII/secret redaction and defined retention.
7. Pinned runtime image, dependency lock, reproducible build inputs, and worker admission/revocation.
8. Audit events for provisioning, access, migration, execution, evidence signing, and revocation.
9. Cost limits, usage alerts, and a documented shutdown procedure.
10. No production credentials, payment unlock, or production route bindings.

## 5. Approval is deliberately staged

Approval of this record, when completed, authorizes only the specific non-production resources and controls explicitly named above, within the stated budget and expiry. It does not by itself authorize:
- production deployment or release;
- payment, settlement, or financial operations;
- migration or deletion of existing data;
- changes to existing ASK LINGO/SAAAE resources;
- DNS cutover, public exposure, or customer traffic;
- bypassing G01–G05 or independent acceptance.

Provisioning must be followed by provider-side readback, resource-register update, worker admission review, and independent verification. G02 remains HOLD until trusted LINGOforge execution is demonstrated. G03–G05 remain locked until their own acceptance evidence and approvals exist.

## 6. Owner decision

**Decision:** PENDING — no approval is inferred.

**Approved scope:** PENDING

**Approved account/environment:** PENDING

**Approved resource names/IDs:** PENDING

**Maximum non-production spend:** PENDING

**Approval expiry/review date:** PENDING

**Approving owner name and role:** PENDING

**Approval reference (ticket, signed record, or auditable approval event):** PENDING

**Owner confirmation:** I approve only the exact scope and limits recorded above. I understand that production, payments, existing ASK LINGO/SAAAE resources, and customer data remain excluded.

## 7. Current disposition

Until the owner decision is completed and independently checked:

- Backend admission: `BLOCKED_OWNER_APPROVAL_PENDING`
- Existing staging resources: `OBSERVED_NOT_ADMITTED`
- R2 enablement/provisioning: `NOT AUTHORIZED`
- Worker rebinding or migration: `NOT AUTHORIZED`
- Trusted execution: `NOT ESTABLISHED`
- Production release: `NOT AUTHORIZED`
