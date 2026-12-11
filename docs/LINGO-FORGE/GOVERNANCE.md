# LINGO Forge — Governance, RACI & Evidence Policy

## 1. Authority model

- **Requester/Product Owner:** defines desired outcome and accepts product scope.
- **Department Lead:** accountable for implementation quality, capacity and operational readiness.
- **Implementer:** builds and documents scoped changes.
- **Security Reviewer:** independently evaluates security and privacy risks.
- **QA/Acceptance Reviewer:** independently verifies defined acceptance criteria.
- **Release Manager:** assembles release packet and executes only approved promotion.
- **Authorized Human Approver:** explicitly authorizes consequential actions within their authority.
- **Auditor:** inspects provenance and decision records; does not silently modify source.

No person or agent may implement and independently accept the same high-risk change. No agent may authorize its own release.

## 2. RACI matrix

| Activity | Product | Engineering | Security | QA | Release | Human authority |
|---|---|---|---|---|---|---|
| Product requirements | A/R | C | C | C | I | I |
| Architecture | C | A/R | C | C | I | I |
| Implementation | C | A/R | C | I | I | I |
| Security review | I | C | A/R | C | I | I |
| Test execution | C | R | C | A | I | I |
| Independent acceptance | C | I | C | A/R | I | I |
| Release packet | I | R | C | C | A | I |
| Production authorization | I | I | C | C | R | A |
| Production promotion | I | R | C | C | A/R | approval required |
| Post-release operations | I | R | C | C | A/R | I |

A = accountable; R = responsible; C = consulted; I = informed.

## 3. Evidence record schema

Every material work item must link:
- work_item_id, product_id, department_id, owner;
- requirement/spec version and acceptance criteria;
- repository, branch, commit SHA and PR;
- workflow name/ID, run ID, attempt, job ID, runner ID/name;
- step results and log references;
- artifact ID/name/size/digest/checksum and retention;
- test suite/version, environment and timestamp;
- security/accessibility review references;
- independent reviewer identity and decision;
- release authorization identity, scope, expiry and change window;
- deployed resource/version and smoke-test evidence, if released;
- rollback target and recovery evidence.

Sensitive tokens, private keys, raw credentials and unnecessary personal data must never be copied into the evidence store.

## 4. State transition rules

`PLANNED → IN_PROGRESS → IMPLEMENTED → EXECUTED → VERIFIED → ACCEPTED → AUTHORIZED → RELEASED`

- A state can move to BLOCKED, FAILED or UNKNOWN at any point.
- No transition may skip required predecessor evidence.
- ACCEPTED requires independent review.
- AUTHORIZED requires the correct human authority and scope.
- RELEASED requires promotion evidence and post-promotion checks.
- Reopening a defect invalidates affected acceptance until re-tested.
- A changed commit invalidates test evidence for the prior commit unless artifact provenance proves the exact tested artifact is being promoted.

## 5. Security and release invariants

- Default deny for all privileged operations.
- Least-privilege identities and scoped, short-lived credentials.
- MFA for privileged access.
- Secrets remain in approved secret stores.
- No direct push to protected branches as a routine workflow.
- No disabling checks, weakening branch policy or changing runner labels to bypass a blocker.
- No production DNS, Worker routes, secrets, Firebase resources, payment settings or data mutation without separately scoped authorization.
- No paid infrastructure provisioning or subscription change without cost review and explicit approval.
- Stripe test mode only until staging acceptance and separate live authorization.
- Virtual gameplay credits remain non-redeemable and non-cashout.
- Last-known-good production state remains protected.

## 6. Current release posture

- G02: **FAIL / UNVERIFIED**; prior Actions runs failed at startup before executable steps.
- G03–G11: **HOLD / UNVERIFIED** until current evidence establishes otherwise.
- Production: **PROTECTED HOLD**.
- No release authorization is implied by this blueprint or by broad creative approval.
- Existing controls and exact branch/ruleset settings must be verified from the authoritative platform, not inferred from repository text.

## 7. Decision and exception records

Every exception requires: requestor, rationale, scope, affected assets, risk analysis, compensating controls, expiry, approver and rollback/reversal. Exceptions cannot silently override platform-level policy. Expired exceptions revert to default deny.
