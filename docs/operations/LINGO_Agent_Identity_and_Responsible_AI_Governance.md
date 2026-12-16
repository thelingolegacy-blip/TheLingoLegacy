# LINGO Agent Identity, Lifecycle, and Responsible AI Governance Standard

**Status:** Mandatory design standard; runtime implementation NOT VERIFIED.  
**Effective:** 2026-12-16  
**Scope:** AI sessions, automation runners, CI bots, deployment workers, and model-backed processes acting for THE LINGO LEGACY.

This specification extends LINGO ID/SAAAE. Its presence is not evidence that controls are implemented. Until independently tested, agent access is READ-ONLY by default and production mutation is DENIED.

## 1. Agent identity
- Every agent instance receives a unique LINGO Agent ID (LAID) issued by LINGO ID, distinct from human LINGO IDs.
- The signed identity record binds immutable LAID, verified human owner, purpose, allowed lanes, environments, creation time, expiry, lifecycle status, scope-manifest digest, and issuance/revocation audit references. Do not encode secrets or sensitive personal data in the identifier.
- No agent may perform privileged reads, writes, external side effects, or dispatch without a valid, non-expired, non-revoked LAID and verified scope. Missing/invalid identity means READ-ONLY.
- LAID validation is part of bootstrap preflight alongside service-account and environment checks. Missing identity fails closed for privileged operations.

## 2. Owner confirmation and transfer
- Every LAID has one named, verified human owner. Ownership is not inherited from the session initiator, repository author, or service-account holder.
- Before write access, the owner must explicitly approve using an authenticated handle. Record verified approver, exact scope, decision, timestamp, decision ID, and expiry.
- If the owner is unavailable, the agent remains READ-ONLY and queues proposed actions. Silence or general prior authorization is not consent.
- Transfer requires authenticated approval from both outgoing and incoming owners in one linked decision record. Until both approvals are verified, no authority is expanded.
- A named human remains accountable for every agent-produced artifact that ships.

## 3. Scope manifest and edge enforcement
Each LAID has a signed, versioned manifest listing permitted lanes, environments, task classes, repository paths, API routes/resources/operations, explicit denies, data classes/providers, approval reference, expiry, and maximum blast radius (files, records, resources, or API mutations per run).
- Check authorization at the execution edge before dispatch and before each privileged operation.
- Reject out-of-scope actions before mutation; log LAID, owner, requested action, target, policy result, and correlation ID.
- Scope may narrow mid-session. Widening lanes, environments, paths, endpoints, data classes, permissions, or blast radius requires fresh owner approval and a new authorization record.
- Production is DENY by default. Production writes require separate, explicit, time-bounded, task-specific human authorization after evidence review.
- Enforce blast-radius ceilings centrally; agents cannot raise limits or split logical work to evade them.

## 4. Expiry, retirement, revocation, kill switch
- LAIDs expire no later than seven calendar days after issuance by default. Extension requires owner re-confirmation and a new expiry record.
- Retirement/revocation immediately invalidates the LAID, prevents new work, terminates active sessions and credentials, and checkpoints or cancels in-flight tasks.
- Checkpoint active work to SESSION_HANDOFF.md or cancel with a recorded disposition. Preserve uncommitted work under the approved recovery procedure.
- Write an immutable audit event with reason, initiator, timestamp, affected sessions/tasks, credential invalidation results, and evidence references.
- Revocation is irreversible for that LAID. Re-entry requires a new ID, scope manifest, and owner confirmation. Historical artifacts remain attributable to the retired ID.
- Authenticated human command `revoke all agents` revokes every active LAID, terminates sessions, freezes all lane dispatch and write operations, and preserves state for recovery.
- Test the kill switch quarterly in an isolated non-production exercise. Record scope, test identities, termination latency, recovery proof, reviewer, and exceptions. Do not use a production-wide revocation as an unapproved test.

## 5. Responsible AI, action provenance, acceptable use
Every agent action and artifact must be attributable to LAID, verified owner and approval, triggering prompt/instruction/task reference (or protected digest), provider/model/version/configuration, timestamp, tool/API action and target, environment/lane, scope-manifest version, policy result, output digest/commit/resource ID, evidence, and human reviewer/acceptance. Logs must be access-controlled and tamper-evident, with secrets and unnecessary personal data redacted.
- No anonymous or unattributable AI output enters production.
- Prohibited: real-money gambling promotion/inducement or misleading claims; deceptive content, impersonation, fabricated endorsements or undisclosed synthetic testimonials; unauthorized personal-data collection/profiling/disclosure/reuse; copyright-infringing asset generation; and unlawful or platform-prohibited actions.
- Violations suspend the session, preserve evidence, notify the owner, and trigger human review; severe/repeated violations revoke the LAID. Agents cannot suppress or self-clear violation records.

## 6. Model/provider risk management
Maintain an inventory for OpenAI, Google, Anthropic, and every other provider: purpose, model/version, allowed data classes, contractual handling terms, retention/deletion, training-use/opt-out status, region/subprocessors where applicable, and accountable owner.
- Personal data, confidential business information, source code, unreleased assets, or proprietary material may only be sent through providers/configurations with verified contractual no-training commitments and approved data protections for that class.
- If terms or settings cannot be verified, sensitive-data routing is DENIED. Do not infer guarantees from marketing claims.
- Record every model/provider/version/configuration change. Before a changed model enters a production-bound lane, run documented quality, security, safety, privacy, tool-boundary, and compatibility regression tests and obtain human approval. Pin versions where supported; unexpected changes trigger revalidation and may downgrade agents to READ-ONLY.

## 7. Bias, safety, and content review
- Creative outputs depicting people, cultures, communities, or sensitive topics require documented human review before publication.
- Each game, animation, media, and character property maintains a cultural-sensitivity checklist covering representation, stereotypes, context, audience age, and foreseeable harm.
- Run automated toxicity, abuse, privacy, and policy filters on user-generated content before storage or display. Document false-positive handling, appeals, and urgent-threat handling.
- Filters supplement rather than replace human review. Record reviewer, checklist version, decision, remediation, and approved content/asset digest.

## 8. Compliance mapping
Maintain a living matrix with requirement, applicability, accountable owner, control, evidence location, last/next review dates, and gap status. At minimum assess:
- FTC requirements relevant to deceptive practices, advertising disclosures, and endorsements;
- COPPA obligations for child-directed or knowingly used under-13 surfaces, including applicable privacy and parental-consent requirements;
- applicable state privacy laws and consumer rights for collection, use, retention, deletion, access, and disclosure;
- PCI-DSS scope boundaries for Stripe/payment flows, including cardholder-data segmentation and approved payment components.
This matrix is a mapping aid, not legal advice, compliance certification, or proof of applicability. Qualified human/legal review is required. Material unresolved gaps block release.

## 9. Human accountability and release
A named human signs off each shipped artifact. Decision-log sign-off records verified approver/handle, artifact version/digest, scope, evidence reviewed, decision, timestamp, and conditions. Agent authorship, green CI, or automated policy passes do not replace human acceptance or release authorization. Preserve: PRESERVE → REPAIR → VERIFY → ACCEPT → AUTHORIZE → RELEASE.

## 10. Implementation acceptance gates
Do not mark this standard implemented until evidence proves:
1. LAID issuance, signature validation, expiry, and revocation tests;
2. owner confirmation and dual-approval transfer tests;
3. per-operation scope and blast-radius rejection tests;
4. session termination, checkpoint, and quarterly kill-switch exercise;
5. attributable audit records and secret/PII redaction;
6. provider inventory and contractual data-handling evidence;
7. model-change regression and production-admission records;
8. content-filter and human-review evidence;
9. dated compliance matrix and accountable reviews.
Until independently tested, agent privileged access is READ-ONLY and production mutation is DENIED.
