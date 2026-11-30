import { digestCanonicalJson } from "./canonical.mjs";
import { authorizeServerRequest } from "./authorization.mjs";
import { verifyAndConsumeApproval } from "./approval.mjs";
import { claimIdempotentOperation, completeIdempotentOperation } from "./idempotency.mjs";

const ENVIRONMENTS = new Set(["development", "test", "staging", "production"]);
const RISKS = new Set(["R0", "R1", "R2", "R3", "R4"]);
const IDENTITY_FIELDS = ["provider", "account_id", "project_id", "database_id", "zone_id", "resource_id"];

function required(value) { return typeof value === "string" && value.trim().length > 0; }
function sameIdentity(expected, actual) {
  return IDENTITY_FIELDS.every(key => {
    const wanted = expected[key];
    return wanted === null || wanted === undefined
      ? actual[key] === null || actual[key] === undefined
      : actual[key] === wanted;
  });
}
function normalizeIdentity(identity) {
  const normalized = {};
  for (const key of IDENTITY_FIELDS) normalized[key] = identity[key] ?? null;
  normalized.environment = identity.environment ?? null;
  return normalized;
}

/**
 * Identify the actual runtime target using a provider adapter that reads its
 * own trusted runtime configuration and provider metadata. It does not accept
 * a caller-selected project/database. Registry status is advanced only after
 * durable evidence and a signed external checkpoint are independently verified.
 */
export async function verifyRuntimeTarget({
  provider, providerAdapters, targetRegistry, evidenceChamber,
  provenance, now = new Date(), cryptoImpl = globalThis.crypto
} = {}) {
  const adapter = providerAdapters?.[provider];
  if (!required(provider) || typeof adapter?.discoverRuntimeIdentity !== "function"
    || typeof targetRegistry?.listTargets !== "function"
    || typeof targetRegistry?.markIdentityVerified !== "function"
    || typeof evidenceChamber?.append !== "function") {
    return { status: "indeterminate", reason: "TARGET_DISCOVERY_DEPENDENCY_UNAVAILABLE" };
  }
  let observed;
  try { observed = await adapter.discoverRuntimeIdentity(); }
  catch { return { status: "indeterminate", reason: "PROVIDER_IDENTITY_DISCOVERY_FAILED" }; }
  if (!observed || observed.provider !== provider
    || !required(observed.project_id) || !required(observed.database_id)) {
    return { status: "indeterminate", reason: "PROVIDER_IDENTITY_INCOMPLETE" };
  }

  let candidates;
  try { candidates = await targetRegistry.listTargets({ provider }); }
  catch { return { status: "indeterminate", reason: "TARGET_REGISTRY_UNAVAILABLE" }; }
  const matches = candidates.filter(target =>
    target.provider === provider && sameIdentity(target, observed));
  const observedDigest = await digestCanonicalJson(normalizeIdentity(observed), cryptoImpl);
  if (matches.length !== 1) {
    const diagnostic = {
      status: "blocked",
      reason: matches.length ? "TARGET_IDENTITY_AMBIGUOUS" : "RUNTIME_TARGET_NOT_REGISTERED",
      observedDigest,
      matchingTargetCount: matches.length
    };
    try { await evidenceChamber.append({
      evidence_id: "ev_target_discovery_" + observedDigest.slice(0, 24),
      recorded_at: now.toISOString(),
      state: "blocked",
      evidence_type: "target_identity",
      source: { system: provider, locator: "trusted-runtime-identity-discovery" },
      subject: { operation_id: "target.identity.discover", target_id: "unregistered-runtime-target" },
      environment: ENVIRONMENTS.has(observed.environment) ? observed.environment : "unknown",
      provenance: provenance || { repository: null, branch: null, commit_sha: null, capture_context: "runtime target identity discovery" },
      retention_class: "security-critical",
      notes: diagnostic.reason
    }); } catch {}
    return diagnostic;
  }

  const target = matches[0];
  let result;
  try { result = await evidenceChamber.append({
    evidence_id: "ev_target_verified_" + observedDigest.slice(0, 24),
    recorded_at: now.toISOString(),
    state: "verified",
    evidence_type: "target_identity",
    source: { system: provider, locator: "trusted-provider-identity-api" },
    subject: { operation_id: "target.identity.verify", target_id: target.target_id },
    environment: ENVIRONMENTS.has(target.environment) ? target.environment : "unknown",
    provenance: provenance || { repository: null, branch: null, commit_sha: null, capture_context: "runtime target identity verification" },
    verification: {
      method: "independent-provider-identity-match",
      verifier: "server-side-provider-adapter",
      verified_at: now.toISOString(),
      authoritative_source: provider,
      result: "pass",
      details_ref: observedDigest
    },
    retention_class: "security-critical",
    notes: "Provider-observed runtime identity exactly matched one registered target. Environment classification remains a separate governance attribute."
  }); } catch { return { status: "indeterminate", reason: "TARGET_EVIDENCE_APPEND_FAILED", targetId: target.target_id }; }
  if (result?.durable !== true || result?.checkpointVerified !== true) {
    return { status: "indeterminate", reason: "TARGET_EVIDENCE_CHECKPOINT_NOT_VERIFIED", targetId: target.target_id };
  }
  let marked;
  try {
    marked = await targetRegistry.markIdentityVerified({
      targetId: target.target_id,
      observedIdentity: normalizeIdentity(observed),
      observedDigest,
      evidenceId: result.evidenceId,
      verifiedAt: now.toISOString()
    });
  } catch { return { status: "indeterminate", reason: "TARGET_REGISTRY_UPDATE_UNCONFIRMED", targetId: target.target_id }; }
  if (marked?.committed !== true) {
    return { status: "indeterminate", reason: "TARGET_REGISTRY_UPDATE_UNCONFIRMED", targetId: target.target_id };
  }
  return { status: "verified", targetId: target.target_id, observedDigest, evidenceId: result.evidenceId };
}

/** Re-check identity immediately before a protected operation. */
export async function resolveVerifiedTarget({
  targetId, expectedEnvironment, targetRegistry, providerAdapters,
  cryptoImpl = globalThis.crypto
} = {}) {
  if (!required(targetId) || !ENVIRONMENTS.has(expectedEnvironment)
    || typeof targetRegistry?.getTarget !== "function") {
    return { ok: false, reason: "TARGET_REQUEST_INVALID" };
  }
  let target;
  try { target = await targetRegistry.getTarget(targetId); }
  catch { return { ok: false, reason: "TARGET_REGISTRY_UNAVAILABLE" }; }
  if (!target) return { ok: false, reason: "TARGET_NOT_REGISTERED" };
  if (target.identity_status !== "verified") return { ok: false, reason: "TARGET_IDENTITY_NOT_VERIFIED" };
  if (!ENVIRONMENTS.has(target.environment) || target.environment !== expectedEnvironment) {
    return { ok: false, reason: "TARGET_ENVIRONMENT_MISMATCH" };
  }
  const adapter = providerAdapters?.[target.provider];
  if (typeof adapter?.inspectTarget !== "function") {
    return { ok: false, reason: "TARGET_PROVIDER_ADAPTER_UNAVAILABLE" };
  }
  let observed;
  try { observed = await adapter.inspectTarget(target); }
  catch { return { ok: false, reason: "TARGET_PROVIDER_INSPECTION_FAILED" }; }
  if (!observed || !sameIdentity(target, observed)) {
    return { ok: false, reason: "TARGET_IDENTITY_MISMATCH" };
  }
  const digest = await digestCanonicalJson(normalizeIdentity(observed), cryptoImpl);
  if (!required(target.actual_identity_digest) || digest !== target.actual_identity_digest) {
    return { ok: false, reason: "TARGET_IDENTITY_DIGEST_MISMATCH" };
  }
  return { ok: true, target, observedIdentity: normalizeIdentity(observed), observedDigest: digest };
}

/**
 * Controlled operation runner. All integrations are injected server-side.
 * No provider mutation is attempted unless identity, SAAAE, risk, approval,
 * idempotency, pre-state evidence, signed checkpoint and audit intent pass.
 */
export async function executeTargetOperation(input, deps) {
  const deny = (reason, extra = {}) => ({ status: "blocked", reason, ...extra });
  if (!input || !deps || !required(input.targetId) || !required(input.operation)
    || !required(input.expectedEnvironment) || !required(input.idempotencyKey)
    || !deps.targetRegistry || !deps.providerAdapters || !deps.operationCatalog
    || !deps.authenticate || !deps.resolveTrustedContext || !deps.loadPolicy
    || !deps.audit || typeof deps.audit.authorizationDecision !== "function"
    || typeof deps.audit.appendIntent !== "function" || typeof deps.audit.appendOutcome !== "function"
    || !deps.evidenceChamber || typeof deps.evidenceChamber.append !== "function"
    || !deps.riskPolicy || typeof deps.riskPolicy.classify !== "function"
    || typeof deps.riskPolicy.requiresApproval !== "function"
    || typeof deps.buildEvidenceRecord !== "function"
    || !deps.idempotencyStore || !deps.approvalResolver
    || typeof deps.reconciliationQueue?.enqueue !== "function") {
    return deny("CONTROL_PLANE_DEPENDENCY_UNAVAILABLE");
  }

  const targetResult = await resolveVerifiedTarget({
    targetId: input.targetId,
    expectedEnvironment: input.expectedEnvironment,
    targetRegistry: deps.targetRegistry,
    providerAdapters: deps.providerAdapters
  });
  if (!targetResult.ok) return deny(targetResult.reason);
  const { target } = targetResult;

  let handler;
  try { handler = await deps.operationCatalog.resolve(input.operation); }
  catch { return deny("OPERATION_CATALOG_UNAVAILABLE"); }
  if (!handler || typeof handler.execute !== "function"
    || typeof handler.capturePreState !== "function"
    || typeof handler.verifyPostcondition !== "function"
    || !required(handler.productDomain)) return deny("OPERATION_HANDLER_UNAVAILABLE");

  let risk;
  try { risk = await deps.riskPolicy.classify({ target, operation: input.operation, handler }); }
  catch { return deny("RISK_CLASSIFICATION_UNAVAILABLE"); }
  if (!RISKS.has(risk)) return deny("RISK_CLASSIFICATION_INVALID");
  const rank = { R0: 0, R1: 1, R2: 2, R3: 3, R4: 4 };
  if (target.environment === "production" && rank[risk] < rank.R3) risk = "R3";
  if (handler.minimumRisk && RISKS.has(handler.minimumRisk) && rank[risk] < rank[handler.minimumRisk]) {
    risk = handler.minimumRisk;
  }
  if (risk === "R4" && handler.safetyCaseAccepted !== true) {
    return deny("R4_DOMAIN_SAFETY_CASE_REQUIRED");
  }

  let trustedContext;
  const requestId = typeof deps.createRequestId === "function"
    ? deps.createRequestId()
    : globalThis.crypto?.randomUUID?.();
  if (!required(requestId)) return deny("REQUEST_ID_UNAVAILABLE");
  const authorization = await authorizeServerRequest({
    request: input.request,
    requestId,
    authenticate: deps.authenticate,
    resolveTrustedContext: async ({ identity, request }) => {
      trustedContext = await deps.resolveTrustedContext({ identity, request, target, operation: input.operation, payload: input.payload });
      return trustedContext;
    },
    loadPolicy: deps.loadPolicy,
    auditDecision: deps.audit.authorizationDecision,
    now: deps.now || new Date()
  });
  if (authorization.decision !== "ALLOW") return deny("SAAAE_" + authorization.decision, { authorization });
  if (!trustedContext || trustedContext.action !== input.operation
    || trustedContext.resource?.id !== target.target_id
    || trustedContext.resource?.productDomain !== handler.productDomain
    || trustedContext.context?.environment !== target.environment
    || trustedContext.resource?.tenantId !== trustedContext.context?.tenantId) {
    return deny("TRUSTED_CONTEXT_TARGET_BINDING_MISMATCH");
  }

  const claimed = await claimIdempotentOperation({
    store: deps.idempotencyStore,
    principalId: trustedContext.principal.id,
    tenantId: trustedContext.resource.tenantId,
    operation: input.operation,
    resourceId: target.target_id,
    idempotencyKey: input.idempotencyKey,
    payload: input.payload,
    now: deps.now || new Date()
  });
  if (!claimed.ok && claimed.status === "replay") return { status: "replayed", outcome: claimed.outcome };
  if (!claimed.ok) return deny(claimed.reason || "IDEMPOTENCY_NOT_CLAIMED");

  let approvalRequired;
  try { approvalRequired = await deps.riskPolicy.requiresApproval({ risk, target, operation: input.operation, handler }); }
  catch { return deny("APPROVAL_POLICY_UNAVAILABLE"); }
  if (typeof approvalRequired !== "boolean") return deny("APPROVAL_POLICY_INVALID");
  approvalRequired = approvalRequired || risk === "R3" || risk === "R4";
  if (approvalRequired) {
    if (!required(input.approvalId) || typeof deps.approvalResolver.get !== "function"
      || typeof deps.approvalSignatureVerifier !== "function"
      || typeof deps.revalidateApprover !== "function"
      || typeof deps.approvalStore?.consumeAtomically !== "function") {
      return deny("INDEPENDENT_APPROVAL_REQUIRED");
    }
    let approval;
    try { approval = await deps.approvalResolver.get(input.approvalId); }
    catch {
      await completeIdempotentOperation({
        store: deps.idempotencyStore, claimId: claimed.claimId, payloadDigest: claimed.payloadDigest,
        outcome: { status: "blocked", reason: "APPROVAL_RECORD_UNAVAILABLE" }, completedAt: deps.now || new Date()
      });
      return deny("APPROVAL_RECORD_UNAVAILABLE");
    }
    const verified = await verifyAndConsumeApproval({
      approval,
      expected: {
        requestId, operation: input.operation, resourceId: target.target_id,
        tenantId: trustedContext.resource.tenantId, productDomain: handler.productDomain,
        environment: target.environment, policyVersion: authorization.policyVersion,
        payload: input.payload
      },
      requester: trustedContext.principal,
      now: deps.now || new Date(),
      signatureVerifier: deps.approvalSignatureVerifier,
      revalidateApprover: deps.revalidateApprover,
      approvalStore: deps.approvalStore
    });
    if (verified.ok !== true) {
      await completeIdempotentOperation({
        store: deps.idempotencyStore, claimId: claimed.claimId, payloadDigest: claimed.payloadDigest,
        outcome: { status: "blocked", reason: "APPROVAL_" + verified.reason }, completedAt: deps.now || new Date()
      });
      return deny("APPROVAL_" + verified.reason);
    }
  }



  let preState;
  try { preState = await handler.capturePreState({ target, payload: input.payload }); }
  catch {
    await completeIdempotentOperation({
      store: deps.idempotencyStore, claimId: claimed.claimId, payloadDigest: claimed.payloadDigest,
      outcome: { status: "blocked", reason: "PRE_STATE_CAPTURE_FAILED" }, completedAt: deps.now || new Date()
    });
    return deny("PRE_STATE_CAPTURE_FAILED");
  }
  let preEvidence;
  try {
    preEvidence = await deps.evidenceChamber.append(deps.buildEvidenceRecord({
      state: "verified", evidenceType: "pre_state", operationId: input.operation,
      target, requestId, payload: input.payload, stateData: preState, now: deps.now || new Date(),
      verification: { method: "authoritative-pre-state-capture", verifier: "server-side-operation-handler",
        verified_at: (deps.now || new Date()).toISOString(), authoritative_source: target.provider,
        result: "pass", details_ref: requestId }
    }));
  } catch {
    await completeIdempotentOperation({
      store: deps.idempotencyStore, claimId: claimed.claimId, payloadDigest: claimed.payloadDigest,
      outcome: { status: "blocked", reason: "PRE_STATE_EVIDENCE_APPEND_FAILED" }, completedAt: deps.now || new Date()
    });
    return deny("PRE_STATE_EVIDENCE_APPEND_FAILED");
  }
  if (preEvidence?.durable !== true || preEvidence?.checkpointVerified !== true) {
    await completeIdempotentOperation({
      store: deps.idempotencyStore, claimId: claimed.claimId, payloadDigest: claimed.payloadDigest,
      outcome: { status: "blocked", reason: "PRE_STATE_EVIDENCE_NOT_CHECKPOINTED" }, completedAt: deps.now || new Date()
    });
    return deny("PRE_STATE_EVIDENCE_NOT_CHECKPOINTED");
  }


  let intent;
  try {
    intent = await deps.audit.appendIntent({
      requestId, operation: input.operation, targetId: target.target_id, environment: target.environment,
      risk, payloadDigest: claimed.payloadDigest, preEvidenceId: preEvidence.evidenceId
    });
  } catch { intent = null; }
  if (intent?.committed !== true) {
    await completeIdempotentOperation({
      store: deps.idempotencyStore, claimId: claimed.claimId, payloadDigest: claimed.payloadDigest,
      outcome: { status: "blocked", reason: "AUDIT_INTENT_NOT_COMMITTED" }, completedAt: deps.now || new Date()
    });
    return deny("AUDIT_INTENT_NOT_COMMITTED");
  }


  const rechecked = await resolveVerifiedTarget({
    targetId: input.targetId,
    expectedEnvironment: input.expectedEnvironment,
    targetRegistry: deps.targetRegistry,
    providerAdapters: deps.providerAdapters
  });
  if (!rechecked.ok || rechecked.observedDigest !== targetResult.observedDigest) {
    try { await deps.audit.appendOutcome({ requestId, operation: input.operation, targetId: target.target_id, outcome: "blocked", reason: "TARGET_CHANGED_BEFORE_EXECUTION" }); } catch {}
    await completeIdempotentOperation({
      store: deps.idempotencyStore, claimId: claimed.claimId, payloadDigest: claimed.payloadDigest,
      outcome: { status: "blocked", reason: "TARGET_CHANGED_BEFORE_EXECUTION" }, completedAt: deps.now || new Date()
    });
    return deny("TARGET_CHANGED_BEFORE_EXECUTION");
  }
  let execution;
  try {
    execution = await handler.execute({ target, payload: input.payload, requestId, idempotencyKey: input.idempotencyKey });
  } catch {
    try {
      await deps.reconciliationQueue.enqueue({ requestId, targetId: target.target_id, operation: input.operation, reason: "EXECUTION_OUTCOME_UNCERTAIN" });
      await deps.audit.appendOutcome({ requestId, operation: input.operation, targetId: target.target_id, outcome: "reconciliation_required", reason: "EXECUTION_OUTCOME_UNCERTAIN" });
      await deps.evidenceChamber.append(deps.buildEvidenceRecord({
        state: "reconciliation_required", evidenceType: "reconciliation", operationId: input.operation,
        target, requestId, payload: input.payload, stateData: { reason: "EXECUTION_OUTCOME_UNCERTAIN" },
        links: [{ relation: "pre_state", evidence_id: preEvidence.evidenceId }], now: deps.now || new Date()
      }));
    } catch {}
    return { status: "reconciliation_required", reason: "EXECUTION_OUTCOME_UNCERTAIN", requestId };
  }
  if (!execution || execution.status !== "executed") {
    try {
      await deps.reconciliationQueue.enqueue({ requestId, targetId: target.target_id, operation: input.operation, reason: "EXECUTION_OUTCOME_UNCERTAIN" });
      await deps.audit.appendOutcome({ requestId, operation: input.operation, targetId: target.target_id, outcome: "reconciliation_required", reason: "EXECUTION_OUTCOME_UNCERTAIN" });
      await deps.evidenceChamber.append(deps.buildEvidenceRecord({
        state: "reconciliation_required", evidenceType: "reconciliation", operationId: input.operation,
        target, requestId, payload: input.payload, stateData: { reason: "EXECUTION_OUTCOME_UNCERTAIN" },
        links: [{ relation: "pre_state", evidence_id: preEvidence.evidenceId }], now: deps.now || new Date()
      }));
    } catch {}
    return { status: "reconciliation_required", reason: "EXECUTION_OUTCOME_UNCERTAIN", requestId };
  }

  let executionEvidence;
  try {
    executionEvidence = await deps.evidenceChamber.append(deps.buildEvidenceRecord({
      state: "executed", evidenceType: "execution", operationId: input.operation,
      target, requestId, payload: input.payload, stateData: execution,
      links: [{ relation: "pre_state", evidence_id: preEvidence.evidenceId }],
      now: deps.now || new Date()
    }));
  } catch { executionEvidence = null; }
  if (executionEvidence?.durable !== true || executionEvidence?.checkpointVerified !== true) {
    try {
      await deps.reconciliationQueue.enqueue({ requestId, targetId: target.target_id, operation: input.operation, reason: "EXECUTION_EVIDENCE_NOT_CHECKPOINTED" });
      await deps.audit.appendOutcome({ requestId, operation: input.operation, targetId: target.target_id, outcome: "reconciliation_required", reason: "EXECUTION_EVIDENCE_NOT_CHECKPOINTED" });
    } catch {}
    return { status: "reconciliation_required", reason: "EXECUTION_EVIDENCE_NOT_CHECKPOINTED", requestId };
  }

  let postcondition;
  try { postcondition = await handler.verifyPostcondition({ target, payload: input.payload, execution }); }
  catch { postcondition = { verified: false, reason: "POSTCONDITION_QUERY_FAILED" }; }
  if (postcondition?.verified !== true) {
    try {
      await deps.reconciliationQueue.enqueue({ requestId, targetId: target.target_id, operation: input.operation, reason: postcondition?.reason || "POSTCONDITION_NOT_PROVEN" });
      await deps.audit.appendOutcome({ requestId, operation: input.operation, targetId: target.target_id, outcome: "reconciliation_required", reason: postcondition?.reason || "POSTCONDITION_NOT_PROVEN" });
      await deps.evidenceChamber.append(deps.buildEvidenceRecord({
        state: "reconciliation_required", evidenceType: "reconciliation", operationId: input.operation,
        target, requestId, payload: input.payload, stateData: postcondition,
        links: [{ relation: "execution", evidence_id: executionEvidence.evidenceId }],
        now: deps.now || new Date()
      }));
    } catch {}
    return { status: "reconciliation_required", reason: postcondition?.reason || "POSTCONDITION_NOT_PROVEN", requestId };
  }


  let verifiedEvidence;
  try {
    verifiedEvidence = await deps.evidenceChamber.append(deps.buildEvidenceRecord({
      state: "verified", evidenceType: "post_state", operationId: input.operation,
      target, requestId, payload: input.payload, stateData: postcondition, now: deps.now || new Date(),
      verification: { method: "authoritative-provider-postcondition", verifier: "server-side-operation-handler",
        verified_at: (deps.now || new Date()).toISOString(), authoritative_source: target.provider,
        result: "pass", details_ref: requestId },
      links: [{ relation: "execution", evidence_id: executionEvidence.evidenceId }]
    }));
  } catch { verifiedEvidence = null; }
  if (verifiedEvidence?.durable !== true || verifiedEvidence?.checkpointVerified !== true) {
    await deps.reconciliationQueue.enqueue({ requestId, targetId: target.target_id, operation: input.operation, reason: "POST_STATE_EVIDENCE_NOT_CHECKPOINTED" });
    try { await deps.audit.appendOutcome({ requestId, operation: input.operation, targetId: target.target_id, outcome: "reconciliation_required", reason: "POST_STATE_EVIDENCE_NOT_CHECKPOINTED" }); } catch {}
    return { status: "reconciliation_required", reason: "POST_STATE_EVIDENCE_NOT_CHECKPOINTED", requestId };
  }

  let outcomeAudit;
  try {
    outcomeAudit = await deps.audit.appendOutcome({
      requestId, operation: input.operation, targetId: target.target_id, outcome: "verified",
      postcondition: postcondition.summary || "authoritative-postcondition-pass",
      postEvidenceId: verifiedEvidence.evidenceId
    });
  } catch { outcomeAudit = null; }
  if (outcomeAudit?.committed !== true) {
    try { await deps.reconciliationQueue.enqueue({ requestId, targetId: target.target_id, operation: input.operation, reason: "AUDIT_OUTCOME_NOT_COMMITTED" }); } catch {}
    return { status: "reconciliation_required", reason: "AUDIT_OUTCOME_NOT_COMMITTED", requestId };
  }

  const outcome = { status: "verified", requestId, targetId: target.target_id, evidenceId: verifiedEvidence.evidenceId };
  const completed = await completeIdempotentOperation({
    store: deps.idempotencyStore, claimId: claimed.claimId, payloadDigest: claimed.payloadDigest,
    outcome, completedAt: deps.now || new Date()
  });
  if (!completed.ok) {
    await deps.reconciliationQueue.enqueue({ requestId, targetId: target.target_id, operation: input.operation, reason: "IDEMPOTENCY_COMPLETION_UNCONFIRMED" });
    return { status: "reconciliation_required", reason: "IDEMPOTENCY_COMPLETION_UNCONFIRMED", requestId };
  }
  return outcome;
}
