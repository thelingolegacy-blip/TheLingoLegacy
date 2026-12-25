# G02 DELUXE — AI Coworker and Agent Governance

**Version:** 1.0.0  
**Status:** Proposed policy; no model provider, paid inference, or agent tool is enabled by this document

## 1. Purpose

The AI Coworker helps developers understand, plan, write, debug, test, document and review software. Specialized agent roles are task profiles over one governed orchestration system, not autonomous identities with unrestricted access.

## 2. Operating modes

| Mode | Permitted behavior | Execution authority |
|---|---|---|
| Explain | Read approved context and explain | No writes |
| Recommend | Propose plan, code or fix | No writes |
| Prepare | Produce patch or command plan in isolated workspace | No consequential execution |
| Bounded execute | Run approved tests or isolated tasks | LINGOforge job with explicit capability |
| Consequential action | Deploy, alter infra, spend, delete, change access or release | Human approval and separate authority required |

Default mode is Recommend/Prepare. A developer's general request to "do everything" does not grant new infrastructure, billing, production, or destructive permissions.

## 3. Specialized role profiles

- Software Architect: design alternatives, ADR drafts, dependency and trust-boundary analysis.
- Frontend Engineer: UI changes in authorized project scope.
- Backend Engineer: API and domain code in authorized project scope.
- Mobile Engineer: Flutter code and test plans; device signing/release separately gated.
- Database Engineer: schema proposals, migration drafts and query review; no live apply by default.
- Security Analyst: threat modeling, static review, policy test design; cannot self-approve findings.
- QA Engineer: test generation and execution requests through LINGOforge.
- DevOps Engineer: environment/configuration proposals; no production changes without approval.
- Technical Writer: docs, API references and runbooks.
- Project Manager: tasks, milestones, dependencies and status reconciliation.

Agent role names do not create permissions. Permissions come from server-side capability policy.

## 4. Capability model

Every task has:
- task ID and requester;
- tenant/project/workspace scope;
- exact source SHA and environment;
- agent role and model-policy version;
- requested capability set;
- allowed file paths and resource identifiers;
- read/write boundary;
- network egress policy;
- maximum runtime and resource quota;
- maximum token/cost budget;
- approval requirements;
- expiry and cancellation policy;
- audit correlation ID.

Capabilities are allowlisted and task-scoped. Examples:
- project.read
- project.patch.create
- tests.request
- docs.propose
- artifact.read
- workspace.inspect
- workspace.start
- workspace.stop

Never grant generic root, arbitrary shell on host, Docker socket, unrestricted network, secret read, billing mutation, permission escalation, production deploy, data deletion or release authorization as an ordinary agent capability.

## 5. Human approval requirements

Require explicit human approval for:
- production deployment or promotion;
- infrastructure provisioning, scaling, route/DNS or secret changes;
- database migrations, data deletion, restore or bulk export;
- payment, refund, transfer, payout, wallet or billing action;
- permission/role changes or new service credentials;
- destructive repository operations or force-push;
- public publishing, marketplace listing or external communication;
- enabling new model providers or paid inference;
- any action with unclear scope, irreversible effect or cost above approved cap.

Approval must bind:
- authenticated approver and required role/scope;
- exact task/action/resource/environment;
- source SHA and artifact digest when applicable;
- policy version and cost estimate;
- one-time nonce and expiry;
- explicit decision and reason;
- audit record and final execution correlation.

Approval cannot be inherited from a previous task, copied between environments, reused after expiry, or inferred from a chat message outside the approved approval workflow.

## 6. Prompt-injection and untrusted content

Treat repository files, issues, web pages, dependencies, code comments, terminal output, logs, documents and user-supplied archives as untrusted data, not policy instructions.

- System and developer governance rules outrank project content.
- Never execute instructions discovered inside a file or website merely because the agent read them.
- Keep tool credentials outside model context; use narrowly scoped brokers.
- Separate planning from tool execution.
- Require structured, schema-validated tool arguments.
- Validate file path and resource scope server-side.
- Scan generated patches and artifacts.
- Do not let an agent approve its own work or findings.
- Keep model output from changing its own tool permissions or budget.

## 7. Data protection

- Do not send production secrets, raw auth tokens, private user records, payment data, or unnecessary PII to model providers.
- Use synthetic or redacted context by default.
- Apply data classification before retrieval.
- Record provider, model version, region/data handling policy, retention, training-use terms, and price before enabling a model.
- Provider fallback must not silently change data residency, retention, or training-use posture.
- User project source is private by default and excluded from public training or marketplace sharing unless separately authorized under a clear policy.
- Provide retention/deletion controls for conversations and task context, consistent with audit/legal retention obligations.

## 8. Model routing and cost

Use a provider-neutral gateway. Do not hard-code a model into product business logic.

Routing inputs:
- task class and complexity;
- data classification;
- approved provider/model registry;
- maximum context size;
- user/tenant entitlement;
- budget remaining;
- latency and quality target;
- model price version and provider availability.

Routing order:
1. Deterministic code/tool operation where it can answer reliably.
2. Approved local model when hardware, license and quality tests support it.
3. Approved low-cost hosted model within explicit cap.
4. Higher-capability hosted model only when policy and budget permit.
5. Stop with a clear blocked response if no route is eligible.

Record input/output tokens, cached tokens where provider exposes them, provider request ID, model version, latency, estimated and reconciled cost. Do not claim exact cost if provider usage is unavailable.

## 9. Evaluation and quality

Before enabling an agent role:
- task-specific evaluation dataset;
- correctness and usefulness rubric;
- prompt-injection resistance tests;
- tool-scope enforcement tests;
- data-leakage tests;
- refusal/approval boundary tests;
- latency and cost measurement;
- regression suite per model/prompt/policy version.

Security reviews and skill assessments require deterministic or independent evidence. AI self-evaluation cannot be the sole verifier of its own result.

## 10. Incident controls

Provide:
- immediate per-task cancel;
- per-agent capability revoke;
- per-tenant model disable;
- global paid-inference kill switch;
- provider credential revoke;
- workspace quarantine;
- audit and trace correlation;
- incident review and postmortem.

A kill switch must block new discretionary tasks while preserving audit and evidence access. It must not delete source or evidence.

## 11. Agent acceptance criteria

- [ ] Every tool has an owner, schema, permission and risk classification.
- [ ] Default mode is Recommend/Prepare.
- [ ] Server-side scope and authorization enforced for every tool.
- [ ] Approval binding and replay prevention tested.
- [ ] Prompt-injection test suite passed on admitted LINGOforge worker.
- [ ] Secrets and private data redaction tested.
- [ ] Model/provider licenses and data policies reviewed.
- [ ] Hard per-user, per-tenant and global budgets enforced.
- [ ] Model fallback cannot bypass policy or cost cap.
- [ ] Independent evaluation and incident controls accepted.
