# LINGO Evidence Chamber & Live Target Cage
**Workstream:** LINGOlegacy_MASTER / Admin Realm / SAAAE  
**Status:** P0 design and contract baseline — implementation not certified  
**Scope:** Shared control-plane components; not standalone applications  
**First integration:** Spades wallet remediation  
**Change class:** Documentation and machine-readable contracts only

## Architectural decision
The LINGO Evidence Chamber is the proof, provenance, and accountability subsystem. The LINGO Live Target Cage is the target-identity and constrained-execution subsystem. SAAAE governs both through server-side policy decision and enforcement points.

Neither component grants permission by itself. Neither a UI state, client-supplied target, screenshot, generated report, source commit, or successful upload is sufficient proof that a protected operation succeeded.

## Responsibilities

### Evidence Chamber
- Store durable, append-only evidence records with immutable IDs.
- Preserve source provenance, actor/principal, timestamps, environment, operation correlation, and content digests.
- Link evidence to commits, PRs, builds, tests, provider resource identities, approvals, execution records, and postcondition checks.
- Distinguish proposed, executed, verified, and accepted; never infer one state from another.
- Support independently verifiable manifests/checkpoints whose signing keys and checkpoint destination are outside the event store.
- Record denials, failures, uncertain outcomes, reconciliation, rollback, and evidence-integrity failures.

### Live Target Cage
- Resolve targets from trusted server-side inventory, never from a client-supplied resource locator alone.
- Bind each operation to exact provider, account/project, resource, environment, region/database, version and immutable identifiers where available.
- Capture pre-operation state and verify target identity before authorization.
- Apply risk classification and SAAAE policy; require independent approval for policy-designated operations.
- Execute only through narrowly scoped server-side adapters.
- Verify authoritative postconditions and record before/after evidence.
- Route uncertain outcomes to reconciliation; never blindly retry a non-idempotent action.

## Mandatory operation lifecycle
1. Receive a request and assign a server-generated request/correlation ID.
2. Authenticate the principal; resolve current membership, tenant, product/domain and delegation from trusted records.
3. Resolve the target from the trusted registry and independently query provider identity where supported.
4. Compare requested target, registered target, provider-reported identity and environment. Any mismatch or unknown identity returns INDETERMINATE and blocks.
5. Capture and digest the authoritative pre-state.
6. Canonicalize the exact operation and payload; compute SHA-256 digest.
7. Classify risk using server-owned policy. Client risk labels are ignored.
8. Evaluate SAAAE RBAC/ABAC, environment, resource scope, policy version and operation permissions.
9. Persist the authorization decision and audit intent durably before any protected side effect. Failure blocks.
10. Verify exact, current, unexpired, single-use, signed approval where required; enforce requester/approver separation of duties and payload binding.
11. Revalidate authorization and target identity immediately before execution.
12. Claim durable idempotency scoped to principal, tenant, operation, resource and key. Same digest returns the prior outcome; different digest conflicts.
13. Execute via a trusted adapter limited to the approved target and operation.
14. Query the authoritative provider state and verify the expected postcondition independently of the execution response.
15. Persist outcome, post-state digest, evidence links and terminal idempotency result.
16. If execution or verification is uncertain, mark reconciliation_required; do not report success or retry blindly.
17. Append signed manifest/checkpoint references and independently verify integrity.
18. Mark accepted only after required independent review and owner acceptance.

## Evidence state model
| State | Meaning | Permitted transition |
|---|---|---|
| proposed | Planned; no execution claimed | executed or blocked |
| executed | Adapter reports it attempted/completed an operation; postcondition not yet proven | verified, failed, reconciliation_required |
| verified | Independent authoritative postcondition check passed | accepted or rejected |
| accepted | Authorized reviewer/owner accepted evidence against defined criteria | terminal |
| blocked | No execution permitted or started | terminal or new request |
| failed | Execution failed with a known outcome | new request after reconciliation |
| reconciliation_required | Outcome uncertain; no success claim and no blind retry | verified, failed, or rejected after reconciliation |
| rejected | Evidence or operation rejected by reviewer/policy | terminal |

A record cannot skip directly from proposed to verified or accepted.

## Initial target registry — Spades
The machine-readable registry at registry/targets.initial.json deliberately separates:
- intended production project: lingo-legacy-production;
- configured Spades client project: project-ba7da5c2-a534-47f9-9b8;
- configured Spades Firestore database: ai-studio-remixspadesismyl-b8b92d21-b34e-4ef9-8bc7-e87ec5687bbe;
- actual deployed target: UNVERIFIED.

Repository configuration is evidence of configuration, not proof of the deployed runtime target. No production or staging target may be inferred from a project name alone. Existing wallet balances and ledger data are out of scope for this documentation change and must remain untouched until target identity and authoritative data state are independently established.

## Risk classes
- R0 — Read-only discovery: provider identity and metadata reads; no mutation.
- R1 — Reversible non-production change: staging-only, bounded and recoverable.
- R2 — Privileged non-production change: requires explicit SAAAE permission, audit intent, idempotency and independent verification; approval per policy.
- R3 — Production or high-impact change: requires explicit operation-specific authorization, independent human approval, separation of duties, verified rollback/recovery, pre/post evidence and a separately accepted release gate.
- R4 — Irreversible, financial, identity, destructive, or safety-critical action: default deny until a domain-specific safety case, legal/provider authority, independent approval and recovery design are accepted.

Risk is computed server-side from target, operation, data class, blast radius, reversibility and domain. A request cannot downgrade its own risk.

## P0 deliverables and acceptance
- Evidence record JSON Schema and target registry JSON Schema.
- Initial Spades target registry entry with actual deployment explicitly unverified.
- Lifecycle, risk, evidence integrity, failure and reconciliation contracts.
- Traceability from these contracts to existing SAAAE authorization, approval, audit and idempotency primitives.

P0 is accepted only after schema validation, adversarial tests, durable storage design, signing/checkpoint custody, trusted provider identity adapters, SAAAE PEP/PDP integration and independent security review. This branch contains documentation/contracts only; it does not establish any of those runtime capabilities.

## Explicit non-actions
This change does not deploy or configure Firebase, Firestore, Cloudflare, GitHub Actions, payment providers, IAM, secrets, signing keys, production routes, or application runtimes. It does not read or mutate wallet balances, change Firestore Rules, migrate data, or promote production. Existing production protections remain in force.

## Related source contracts
- docs/admin/MASTER-ADMIN-COMPLETION-REGISTER.md
- docs/security/SAAAE-FOUNDATION-v1.md
- docs/security/SAAAE-DURABLE-ADAPTER-CONTRACTS-v1.md
- docs/architecture/ezca/wave-00-2-wallet-ledger-remediation.md
