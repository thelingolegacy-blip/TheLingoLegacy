# Live Target Cage — Operation Control Contract v1

## Non-negotiable invariants
1. **Default deny:** missing, stale, contradictory or unverifiable identity/policy/evidence produces INDETERMINATE and no execution.
2. **No client authority:** client inputs cannot establish target identity, environment, role, tenant, risk, approval, policy version or postcondition.
3. **No silent target substitution:** bind immutable provider/account/project/database/resource identifiers and re-check them immediately before execution.
4. **Environment separation:** production, staging, test and development are distinct policy attributes. A target marked unknown is denied.
5. **Audit-before-effect:** durable authorization decision and operation intent must be committed before protected side effects. Audit unavailability blocks execution.
6. **Exact approval binding:** approvals bind requester, approver, operation, canonical payload digest, resource, tenant, product/domain, environment, policy version, expiry and nonce.
7. **Separation of duties:** requester cannot approve their own designated high-risk operation; agents/services cannot self-approve.
8. **Durable idempotency:** same key and same digest returns the prior outcome; same key with different digest conflicts. Approval nonce consumption is separate.
9. **Independent postcondition:** execution response is not success proof. Query authoritative provider state and compare with expected postcondition.
10. **Uncertain outcome:** enter reconciliation; no blind retry and no success claim.
11. **Least privilege:** adapter credentials are scoped to the narrowest resource and operation. Firestore Rules do not constrain Firebase Admin SDK access; IAM must.
12. **Evidence integrity:** digest canonical evidence bytes with SHA-256; signed manifests/checkpoints use keys outside the event store and are independently verifiable.

## Target identity envelope
Each execution request must resolve a server-owned target envelope containing:
- target registry ID and registry version;
- provider and provider account/organization identity;
- immutable project/zone/repository/resource identifiers;
- database ID and region/location where applicable;
- environment and data classification;
- current provider-observed timestamp and evidence reference;
- expected identity digest and provider-observed identity digest;
- allowed operation classes and scope;
- provider adapter identity and credential scope.

If a provider cannot expose an immutable identifier or current identity observation, the adapter must document the limitation and use an independent second signal. No operation may rely solely on a display name or URL.

## Risk classification
Risk is computed by trusted policy from operation semantics, target environment, data classification, blast radius, reversibility and safety impact:
- R0 read-only discovery;
- R1 reversible, bounded non-production operation;
- R2 privileged non-production operation;
- R3 production/high-impact operation;
- R4 irreversible, destructive, financial, identity, or safety-critical operation.

Risk may be escalated by any signal; it cannot be lowered by the caller. Unclassified operations are R4/deny.

## Required execution record
Every operation record must bind:
- request, correlation and execution IDs;
- authenticated principal and trusted membership resolution;
- operation name and canonical payload digest;
- exact target identity envelope and environment;
- policy ID/version and ALLOW/DENY/INDETERMINATE decision;
- risk class and rationale;
- approval ID, approver identity, signature key ID and nonce-consumption result, if required;
- idempotency key and digest;
- pre-state evidence ID/digest;
- adapter version and scoped credential identity (never credential material);
- execution start/end and provider operation/request IDs;
- authoritative postcondition query, result and evidence ID/digest;
- terminal outcome and reconciliation/rollback references.

## Failure semantics
| Failure | Required outcome |
|---|---|
| Unknown/mismatched target | Block before side effect; record denial |
| Wrong environment | Block before side effect |
| Auth, membership or policy unavailable | INDETERMINATE; block |
| Audit intent unavailable | Block |
| Required approval absent/invalid/expired/replayed | Block |
| Idempotency store unavailable | Block |
| Adapter timeout before known outcome | reconciliation_required; no blind retry |
| Provider reports success but postcondition cannot be proven | reconciliation_required; do not mark verified |
| Postcondition mismatch | Fail, freeze affected scope and reconcile |
| Rollback unavailable for an operation requiring rollback | Block before execution |
| Evidence digest/signature/checkpoint invalid | Reject evidence; block dependent promotion |

## Recovery and rollback
Rollback is itself a protected operation and requires its own target verification, authorization, approval, idempotency and evidence chain. Do not assume a compensating action is safe or reversible. Before execution, define the recovery objective, authoritative recovery source, data-loss boundary, and conditions requiring human escalation. If state is uncertain, reconcile before attempting rollback.

## Spades initial constraints
Until the actual deployed Firebase project/database is independently verified:
- allow only read-only identity discovery;
- deny wallet balance/ticket/progression mutations;
- deny Firestore Rules deployment;
- deny data migration, deletion, financial value movement and production promotion;
- do not read, reset, seed, rewrite or reconcile user balances against an assumed database;
- keep the intended production project, configured client project/database and actual deployed target as separate registry records.
