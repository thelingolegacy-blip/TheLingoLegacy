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

function resolveRiskFloor(risk, target, handler) {
  const rank = { R0: 0, R1: 1, R2: 2, R3: 3, R4: 4 };
  let result = risk;
  if (target.environment === "production" && rank[result] < rank.R3) result = "R3";
  if (handler.minimumRisk && RISKS.has(handler.minimumRisk) && rank[result] < rank[handler.minimumRisk]) {
    result = handler.minimumRisk;
  }
  return result;
}

async function resolveHandler(operationCatalog, operation) {
  if (typeof operationCatalog?.resolve !== "function") return null;
  return operationCatalog.resolve(operation);
}

/**
 * Create an immutable server-issued proposal. Approval workflows sign this
 * proposal's request ID, target, scope, policy version and payload digest.
 * Clients never choose request IDs or supply authoritative proposal metadata.
 */
export async function createOperationProposal(input, deps) {
  const deny = (reason, extra = {}) => ({ status: "blocked", reason, ...extra });
  if (!input || !deps || !required(input.targetId) || !required(input.operation)
    || !required(input.expectedEnvironment) || !input.request
    || typeof deps.createRequestId !== "function" || typeof deps.createProposalId !== "function"
    || typeof deps.proposalStore?.createImmutable !== "function"
    || typeof deps.audit?.authorizationDecision !== "function"
    || typeof deps.audit?.appendProposal !== "function"
    || typeof deps.buildEvidenceRecord !== "function"
    || typeof deps.evidenceChamber?.append !== "function"
    || typeof deps.riskPolicy?.classify !== "function"
    || typeof deps.riskPolicy?.requiresApproval !== "function") {
    return deny("PROPOSAL_CONTROL_DEPENDENCY_UNAVAILABLE");
  }

  const resolved = await resolveVerifiedTarget({
    targetId: input.targetId, expectedEnvironment: input.expectedEnvironment,
    targetRegistry: deps.targetRegistry, providerAdapters: deps.providerAdapters
  });
  if (!resolved.ok) return deny(resolved.reason);
  const target = resolved.target;

  let handler;
  try { handler = await resolveHandler(deps.operationCatalog, input.operation); }
  catch { return deny("OPERATION_CATALOG_UNAVAILABLE"); }
  if (!handler || !required(handler.productDomain)
    || !required(handler.contractVersion) || !/^[a-f0-9]{64}$/.test(handler.implementationDigest || "")
    || !required(deps.operationCatalog.version)) return deny("OPERATION_HANDLER_VERSION_UNVERIFIED");

  let risk;
  try { risk = await deps.riskPolicy.classify({ target, operation: input.operation, handler }); }
  catch { return deny("RISK_CLASSIFICATION_UNAVAILABLE"); }
  if (!RISKS.has(risk)) return deny("RISK_CLASSIFICATION_INVALID");
  risk = resolveRiskFloor(risk, target, handler);
  if (risk === "R4" && handler.safetyCaseAccepted !== true) {
    return deny("R4_DOMAIN_SAFETY_CASE_REQUIRED");
  }
  let policyApproval;
  try { policyApproval = await deps.riskPolicy.requiresApproval({ risk, target, operation: input.operation, handler }); }
  catch { return deny("APPROVAL_POLICY_UNAVAILABLE"); }
  if (typeof policyApproval !== "boolean") return deny("APPROVAL_POLICY_INVALID");
  const approvalRequired = policyApproval || risk === "R3" || risk === "R4";

  const requestId = deps.createRequestId();
  const proposalId = deps.createProposalId();
  if (!required(requestId) || !required(proposalId)) return deny("SERVER_PROPOSAL_ID_UNAVAILABLE");

  let trustedContext;
  const authorization = await authorizeServerRequest({
    request: input.request,
    requestId,
    authenticate: deps.authenticate,
    resolveTrustedContext: async ({ identity, request }) => {
      trustedContext = await deps.resolveTrustedContext({
        identity, request, target, operation: input.operation, payload: input.payload
      });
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
    || trustedContext.resource?.tenantId !== trustedContext.context?.tenantId
    || !required(trustedContext.principal?.id)) {
    return deny("TRUSTED_CONTEXT_TARGET_BINDING_MISMATCH");
  }

  let payloadDigest;
  try { payloadDigest = await digestCanonicalJson(input.payload, deps.cryptoImpl || globalThis.crypto); }
  catch { return deny("PROPOSAL_PAYLOAD_INVALID"); }
  const now = deps.now || new Date();
  const ttl = Number.isSafeInteger(deps.proposalTtlMs) && deps.proposalTtlMs > 0
    && deps.proposalTtlMs <= 24 * 60 * 60 * 1000 ? deps.proposalTtlMs : 30 * 60 * 1000;
  const proposal = Object.freeze({
    schema_version: "lingo.operation-proposal.v1",
    proposal_id: proposalId,
    request_id: requestId,
    requester_principal_id: trustedContext.principal.id,
    operation: input.operation,
    target_id: target.target_id,
    environment: target.environment,
    tenant_id: trustedContext.resource.tenantId,
    product_domain: handler.productDomain,
    operation_contract_version: handler.contractVersion,
    operation_implementation_digest: handler.implementationDigest,
    operation_catalog_version: deps.operationCatalog.version,
    policy_version: authorization.policyVersion,
    risk,
    approval_required: approvalRequired,
    payload: structuredClone(input.payload),
    payload_digest: payloadDigest,
    status: approvalRequired ? "pending_approval" : "ready",
    created_at: now.toISOString(),
    expires_at: new Date(now.getTime() + ttl).toISOString(),
    target_identity_digest: resolved.observedDigest
  });
  let proposalAudit;
  try {
    proposalAudit = await deps.audit.appendProposal({
      requestId, proposalId, operation: proposal.operation, targetId: target.target_id,
      environment: target.environment, risk, approvalRequired, payloadDigest,
      policyVersion: authorization.policyVersion
    });
  } catch { proposalAudit = null; }
  if (proposalAudit?.committed !== true) return deny("PROPOSAL_AUDIT_NOT_COMMITTED");

  let proposalEvidence;
  try {
    proposalEvidence = await deps.evidenceChamber.append(deps.buildEvidenceRecord({
      state: "proposed", evidenceType: "execution", operationId: input.operation,
      target, requestId, payload: { payloadDigest, proposalId },
      stateData: { risk, approvalRequired, policyVersion: authorization.policyVersion },
      now
    }));
  } catch { proposalEvidence = null; }
  if (proposalEvidence?.durable !== true || proposalEvidence?.checkpointVerified !== true) {
    return deny("PROPOSAL_EVIDENCE_NOT_CHECKPOINTED", { proposalId, requestId });
  }

  const durableProposal = Object.freeze({ ...proposal, evidence_id: proposalEvidence.evidenceId });
  const proposalDigest = await digestCanonicalJson(durableProposal, deps.cryptoImpl || globalThis.crypto);
  let persisted;
  try {
    persisted = await deps.proposalStore.createImmutable({
      proposalId, proposal: durableProposal, digest: proposalDigest
    });
  } catch { persisted = null; }
  if (persisted?.committed !== true) return deny("PROPOSAL_DURABLE_STORE_UNCONFIRMED");
  return {
    status: proposal.status,
    proposalId,
    requestId,
    targetId: target.target_id,
    risk,
    approvalRequired,
    payloadDigest,
    evidenceId: proposalEvidence.evidenceId,
    expiresAt: proposal.expires_at
  };
}

/**
 * Execute only a server-issued immutable proposal. The caller supplies opaque
 * proposal/approval IDs and an idempotency key; operation, target, environment,
 * tenant, payload and request ID are loaded from the trusted proposal store.
 */
export async function executeTargetOperation(input, deps) {
  const deny = (reason, extra = {}) => ({ status: "blocked", reason, ...extra });
  if (!input || !deps || !required(input.proposalId) || !required(input.idempotencyKey)
    || typeof deps.proposalStore?.get !== "function"
    || !deps.targetRegistry || !deps.providerAdapters || !deps.operationCatalog
    || !deps.authenticate || !deps.resolveTrustedContext || !deps.loadPolicy
    || typeof deps.audit?.authorizationDecision !== "function"
    || typeof deps.audit?.appendIntent !== "function" || typeof deps.audit?.appendOutcome !== "function"
    || !deps.evidenceChamber || typeof deps.evidenceChamber.append !== "function"
    || !deps.riskPolicy || typeof deps.riskPolicy.classify !== "function"
    || typeof deps.riskPolicy.requiresApproval !== "function"
    || typeof deps.buildEvidenceRecord !== "function"
    || !deps.idempotencyStore || typeof deps.reconciliationQueue?.enqueue !== "function") {
    return deny("CONTROL_PLANE_DEPENDENCY_UNAVAILABLE");
  }

  let storedProposal;
  try { storedProposal = await deps.proposalStore.get(input.proposalId); }
  catch { return deny("PROPOSAL_STORE_UNAVAILABLE"); }
  const proposal = storedProposal?.proposal;
  if (!proposal || proposal.schema_version !== "lingo.operation-proposal.v1"
    || proposal.proposal_id !== input.proposalId || !required(proposal.request_id)
    || !required(proposal.requester_principal_id) || !required(proposal.operation)
    || !required(proposal.target_id) || !required(proposal.tenant_id)
    || !required(proposal.product_domain) || !required(proposal.policy_version)
    || !required(proposal.operation_contract_version)
    || !/^[a-f0-9]{64}$/.test(proposal.operation_implementation_digest || "")
    || !required(proposal.operation_catalog_version) || !required(proposal.evidence_id)
    || !["pending_approval", "ready"].includes(proposal.status)
    || !RISKS.has(proposal.risk) || !/^[a-f0-9]{64}$/.test(proposal.payload_digest || "")) {
    return deny("PROPOSAL_INVALID");
  }
  let proposalDigest;
  try { proposalDigest = await digestCanonicalJson(proposal, deps.cryptoImpl || globalThis.crypto); }
  catch { return deny("PROPOSAL_DIGEST_INVALID"); }
  if (storedProposal.digest !== proposalDigest) return deny("PROPOSAL_TAMPERED");
  const now = deps.now || new Date();
  if (!Number.isFinite(Date.parse(proposal.expires_at)) || Date.parse(proposal.expires_at) <= now.getTime()) {
    return deny("PROPOSAL_EXPIRED");
  }
  let payloadDigest;
  try { payloadDigest = await digestCanonicalJson(proposal.payload, deps.cryptoImpl || globalThis.crypto); }
  catch { return deny("PROPOSAL_PAYLOAD_INVALID"); }
  if (payloadDigest !== proposal.payload_digest) return deny("PROPOSAL_PAYLOAD_DIGEST_MISMATCH");

  const targetResult = await resolveVerifiedTarget({
    targetId: proposal.target_id,
    expectedEnvironment: proposal.environment,
    targetRegistry: deps.targetRegistry,
    providerAdapters: deps.providerAdapters
  });
  if (!targetResult.ok) return deny(targetResult.reason);
  if (targetResult.observedDigest !== proposal.target_identity_digest) {
    return deny("PROPOSAL_TARGET_IDENTITY_CHANGED");
  }
  const target = targetResult.target;

  let handler;
  try { handler = await resolveHandler(deps.operationCatalog, proposal.operation); }
  catch { return deny("OPERATION_CATALOG_UNAVAILABLE"); }
  if (!handler || typeof handler.execute !== "function"
    || typeof handler.capturePreState !== "function"
    || typeof handler.verifyPostcondition !== "function"
    || handler.productDomain !== proposal.product_domain
    || handler.contractVersion !== proposal.operation_contract_version
    || handler.implementationDigest !== proposal.operation_implementation_digest
    || deps.operationCatalog.version !== proposal.operation_catalog_version) {
    return deny("OPERATION_HANDLER_VERSION_CHANGED");
  }

  let risk;
  try { risk = await deps.riskPolicy.classify({ target, operation: proposal.operation, handler }); }
  catch { return deny("RISK_CLASSIFICATION_UNAVAILABLE"); }
  if (!RISKS.has(risk)) return deny("RISK_CLASSIFICATION_INVALID");
  risk = resolveRiskFloor(risk, target, handler);
  if (risk !== proposal.risk) return deny("PROPOSAL_RISK_CHANGED");
  if (risk === "R4" && handler.safetyCaseAccepted !== true) return deny("R4_DOMAIN_SAFETY_CASE_REQUIRED");
  let approvalPolicy;
  try { approvalPolicy = await deps.riskPolicy.requiresApproval({ risk, target, operation: proposal.operation, handler }); }
  catch { return deny("APPROVAL_POLICY_UNAVAILABLE"); }
  if (typeof approvalPolicy !== "boolean") return deny("APPROVAL_POLICY_INVALID");
  const approvalRequired = proposal.approval_required === true || approvalPolicy || risk === "R3" || risk === "R4";

  let trustedContext;
  const authorization = await authorizeServerRequest({
    request: input.request,
    requestId: proposal.request_id,
    authenticate: deps.authenticate,
    resolveTrustedContext: async ({ identity, request }) => {
      trustedContext = await deps.resolveTrustedContext({
        identity, request, target, operation: proposal.operation, payload: proposal.payload, proposal
      });
      return trustedContext;
    },
    loadPolicy: deps.loadPolicy,
    auditDecision: deps.audit.authorizationDecision,
    now
  });
  if (authorization.decision !== "ALLOW") return deny("SAAAE_" + authorization.decision, { authorization });
  if (authorization.policyVersion !== proposal.policy_version
    || !trustedContext || trustedContext.principal?.id !== proposal.requester_principal_id
    || trustedContext.action !== proposal.operation
    || trustedContext.resource?.id !== target.target_id
    || trustedContext.resource?.tenantId !== proposal.tenant_id
    || trustedContext.resource?.productDomain !== proposal.product_domain
    || trustedContext.context?.environment !== proposal.environment
    || trustedContext.context?.tenantId !== proposal.tenant_id) {
    return deny("PROPOSAL_AUTHORIZATION_BINDING_CHANGED");
  }

  const claimed = await claimIdempotentOperation({
    store: deps.idempotencyStore,
    principalId: trustedContext.principal.id,
    tenantId: proposal.tenant_id,
    productDomain: proposal.product_domain,
    environment: proposal.environment,
    operation: proposal.operation,
    resourceId: target.target_id,
    idempotencyKey: input.idempotencyKey,
    payload: proposal.payload,
    now,
    cryptoImpl: deps.cryptoImpl || globalThis.crypto
  });
  if (!claimed.ok && claimed.status === "replay") return { status: "replayed", outcome: claimed.outcome };
  if (!claimed.ok) return deny(claimed.reason || "IDEMPOTENCY_NOT_CLAIMED");

  if (approvalRequired) {
    if (!required(input.approvalId) || typeof deps.approvalResolver?.get !== "function"
      || typeof deps.approvalSignatureVerifier !== "function"
      || typeof deps.revalidateApprover !== "function"
      || typeof deps.approvalStore?.consumeAtomically !== "function") {
      await completeIdempotentOperation({
        store: deps.idempotencyStore, claimId: claimed.claimId, payloadDigest: claimed.payloadDigest,
        outcome: { status: "blocked", reason: "INDEPENDENT_APPROVAL_REQUIRED" }, completedAt: now
      });
      return deny("INDEPENDENT_APPROVAL_REQUIRED");
    }
    let approval;
    try { approval = await deps.approvalResolver.get(input.approvalId); }
    catch { approval = null; }
    const verified = await verifyAndConsumeApproval({
      approval,
      expected: {
        requestId: proposal.request_id, operation: proposal.operation, resourceId: target.target_id,
        tenantId: proposal.tenant_id, productDomain: proposal.product_domain,
        environment: proposal.environment, policyVersion: proposal.policy_version,
        payload: proposal.payload
      },
      requester: trustedContext.principal,
      now,
      signatureVerifier: deps.approvalSignatureVerifier,
      revalidateApprover: deps.revalidateApprover,
      approvalStore: deps.approvalStore,
      cryptoImpl: deps.cryptoImpl || globalThis.crypto
    });
    if (verified.ok !== true) {
      await completeIdempotentOperation({
        store: deps.idempotencyStore, claimId: claimed.claimId, payloadDigest: claimed.payloadDigest,
        outcome: { status: "blocked", reason: "APPROVAL_" + verified.reason }, completedAt: now
      });
      return deny("APPROVAL_" + verified.reason);
    }
  }

  let preState;
  try { preState = await handler.capturePreState({ target, payload: proposal.payload }); }
  catch {
    await completeIdempotentOperation({
      store: deps.idempotencyStore, claimId: claimed.claimId, payloadDigest: claimed.payloadDigest,
      outcome: { status: "blocked", reason: "PRE_STATE_CAPTURE_FAILED" }, completedAt: now
    });
    return deny("PRE_STATE_CAPTURE_FAILED");
  }
  let preEvidence;
  try {
    preEvidence = await deps.evidenceChamber.append(deps.buildEvidenceRecord({
      state: "verified", evidenceType: "pre_state", operationId: proposal.operation,
      target, requestId: proposal.request_id, proposalId: proposal.proposal_id,
      payloadDigest: proposal.payload_digest, stateData: preState, now,
      verification: { method: "authoritative-pre-state-capture", verifier: "server-side-operation-handler",
        verified_at: now.toISOString(), authoritative_source: target.provider,
        result: "pass", details_ref: proposal.request_id }
    }));
  } catch { preEvidence = null; }
  if (preEvidence?.durable !== true || preEvidence?.checkpointVerified !== true) {
    await completeIdempotentOperation({
      store: deps.idempotencyStore, claimId: claimed.claimId, payloadDigest: claimed.payloadDigest,
      outcome: { status: "blocked", reason: "PRE_STATE_EVIDENCE_NOT_CHECKPOINTED" }, completedAt: now
    });
    return deny("PRE_STATE_EVIDENCE_NOT_CHECKPOINTED");
  }

  let intent;
  try {
    intent = await deps.audit.appendIntent({
      requestId: proposal.request_id, proposalId: proposal.proposal_id, operation: proposal.operation,
      targetId: target.target_id, environment: target.environment, risk,
      payloadDigest: claimed.payloadDigest, preEvidenceId: preEvidence.evidenceId
    });
  } catch { intent = null; }
  if (intent?.committed !== true) {
    await completeIdempotentOperation({
      store: deps.idempotencyStore, claimId: claimed.claimId, payloadDigest: claimed.payloadDigest,
      outcome: { status: "blocked", reason: "AUDIT_INTENT_NOT_COMMITTED" }, completedAt: now
    });
    return deny("AUDIT_INTENT_NOT_COMMITTED");
  }

  const rechecked = await resolveVerifiedTarget({
    targetId: proposal.target_id, expectedEnvironment: proposal.environment,
    targetRegistry: deps.targetRegistry, providerAdapters: deps.providerAdapters
  });
  if (!rechecked.ok || rechecked.observedDigest !== targetResult.observedDigest) {
    try { await deps.audit.appendOutcome({ requestId: proposal.request_id, operation: proposal.operation, targetId: target.target_id, outcome: "blocked", reason: "TARGET_CHANGED_BEFORE_EXECUTION" }); } catch {}
    await completeIdempotentOperation({
      store: deps.idempotencyStore, claimId: claimed.claimId, payloadDigest: claimed.payloadDigest,
      outcome: { status: "blocked", reason: "TARGET_CHANGED_BEFORE_EXECUTION" }, completedAt: now
    });
    return deny("TARGET_CHANGED_BEFORE_EXECUTION");
  }

  let execution;
  try {
    execution = await handler.execute({
      target, payload: proposal.payload, requestId: proposal.request_id,
      proposalId: proposal.proposal_id, idempotencyKey: input.idempotencyKey
    });
  } catch {
    try {
      await deps.reconciliationQueue.enqueue({ requestId: proposal.request_id, targetId: target.target_id, operation: proposal.operation, reason: "EXECUTION_OUTCOME_UNCERTAIN" });
      await deps.audit.appendOutcome({ requestId: proposal.request_id, operation: proposal.operation, targetId: target.target_id, outcome: "reconciliation_required", reason: "EXECUTION_OUTCOME_UNCERTAIN" });
      await deps.evidenceChamber.append(deps.buildEvidenceRecord({
        state: "reconciliation_required", evidenceType: "reconciliation", operationId: proposal.operation,
        target, requestId: proposal.request_id, proposalId: proposal.proposal_id,
        payloadDigest: proposal.payload_digest, stateData: { reason: "EXECUTION_OUTCOME_UNCERTAIN" },
        links: [{ relation: "pre_state", evidence_id: preEvidence.evidenceId }], now
      }));
    } catch {}
    return { status: "reconciliation_required", reason: "EXECUTION_OUTCOME_UNCERTAIN", requestId: proposal.request_id };
  }
  if (!execution || execution.status !== "executed") {
    try {
      await deps.reconciliationQueue.enqueue({ requestId: proposal.request_id, targetId: target.target_id, operation: proposal.operation, reason: "EXECUTION_OUTCOME_UNCERTAIN" });
      await deps.audit.appendOutcome({ requestId: proposal.request_id, operation: proposal.operation, targetId: target.target_id, outcome: "reconciliation_required", reason: "EXECUTION_OUTCOME_UNCERTAIN" });
      await deps.evidenceChamber.append(deps.buildEvidenceRecord({
        state: "reconciliation_required", evidenceType: "reconciliation", operationId: proposal.operation,
        target, requestId: proposal.request_id, proposalId: proposal.proposal_id,
        payloadDigest: proposal.payload_digest, stateData: { reason: "EXECUTION_OUTCOME_UNCERTAIN" },
        links: [{ relation: "pre_state", evidence_id: preEvidence.evidenceId }], now
      }));
    } catch {}
    return { status: "reconciliation_required", reason: "EXECUTION_OUTCOME_UNCERTAIN", requestId: proposal.request_id };
  }

  let executionEvidence;
  try {
    executionEvidence = await deps.evidenceChamber.append(deps.buildEvidenceRecord({
      state: "executed", evidenceType: "execution", operationId: proposal.operation,
      target, requestId: proposal.request_id, proposalId: proposal.proposal_id,
      payloadDigest: proposal.payload_digest, stateData: execution,
      links: [{ relation: "pre_state", evidence_id: preEvidence.evidenceId }], now
    }));
  } catch { executionEvidence = null; }
  if (executionEvidence?.durable !== true || executionEvidence?.checkpointVerified !== true) {
    try {
      await deps.reconciliationQueue.enqueue({ requestId: proposal.request_id, targetId: target.target_id, operation: proposal.operation, reason: "EXECUTION_EVIDENCE_NOT_CHECKPOINTED" });
      await deps.audit.appendOutcome({ requestId: proposal.request_id, operation: proposal.operation, targetId: target.target_id, outcome: "reconciliation_required", reason: "EXECUTION_EVIDENCE_NOT_CHECKPOINTED" });
    } catch {}
    return { status: "reconciliation_required", reason: "EXECUTION_EVIDENCE_NOT_CHECKPOINTED", requestId: proposal.request_id };
  }

  let postcondition;
  try { postcondition = await handler.verifyPostcondition({ target, payload: proposal.payload, execution }); }
  catch { postcondition = { verified: false, reason: "POSTCONDITION_QUERY_FAILED" }; }
  if (postcondition?.verified !== true) {
    try {
      await deps.reconciliationQueue.enqueue({ requestId: proposal.request_id, targetId: target.target_id, operation: proposal.operation, reason: postcondition?.reason || "POSTCONDITION_NOT_PROVEN" });
      await deps.audit.appendOutcome({ requestId: proposal.request_id, operation: proposal.operation, targetId: target.target_id, outcome: "reconciliation_required", reason: postcondition?.reason || "POSTCONDITION_NOT_PROVEN" });
      await deps.evidenceChamber.append(deps.buildEvidenceRecord({
        state: "reconciliation_required", evidenceType: "reconciliation", operationId: proposal.operation,
        target, requestId: proposal.request_id, proposalId: proposal.proposal_id,
        payloadDigest: proposal.payload_digest, stateData: postcondition,
        links: [{ relation: "execution", evidence_id: executionEvidence.evidenceId }], now
      }));
    } catch {}
    return { status: "reconciliation_required", reason: postcondition?.reason || "POSTCONDITION_NOT_PROVEN", requestId: proposal.request_id };
  }

  let verifiedEvidence;
  try {
    verifiedEvidence = await deps.evidenceChamber.append(deps.buildEvidenceRecord({
      state: "verified", evidenceType: "post_state", operationId: proposal.operation,
      target, requestId: proposal.request_id, proposalId: proposal.proposal_id,
      payloadDigest: proposal.payload_digest, stateData: postcondition, now,
      verification: { method: "authoritative-provider-postcondition", verifier: "server-side-operation-handler",
        verified_at: now.toISOString(), authoritative_source: target.provider,
        result: "pass", details_ref: proposal.request_id },
      links: [{ relation: "execution", evidence_id: executionEvidence.evidenceId }]
    }));
  } catch { verifiedEvidence = null; }
  if (verifiedEvidence?.durable !== true || verifiedEvidence?.checkpointVerified !== true) {
    try {
      await deps.reconciliationQueue.enqueue({ requestId: proposal.request_id, targetId: target.target_id, operation: proposal.operation, reason: "POST_STATE_EVIDENCE_NOT_CHECKPOINTED" });
      await deps.audit.appendOutcome({ requestId: proposal.request_id, operation: proposal.operation, targetId: target.target_id, outcome: "reconciliation_required", reason: "POST_STATE_EVIDENCE_NOT_CHECKPOINTED" });
    } catch {}
    return { status: "reconciliation_required", reason: "POST_STATE_EVIDENCE_NOT_CHECKPOINTED", requestId: proposal.request_id };
  }

  let outcomeAudit;
  try {
    outcomeAudit = await deps.audit.appendOutcome({
      requestId: proposal.request_id, proposalId: proposal.proposal_id,
      operation: proposal.operation, targetId: target.target_id, outcome: "verified",
      postcondition: postcondition.summary || "authoritative-postcondition-pass",
      postEvidenceId: verifiedEvidence.evidenceId
    });
  } catch { outcomeAudit = null; }
  if (outcomeAudit?.committed !== true) {
    try { await deps.reconciliationQueue.enqueue({ requestId: proposal.request_id, targetId: target.target_id, operation: proposal.operation, reason: "AUDIT_OUTCOME_NOT_COMMITTED" }); } catch {}
    return { status: "reconciliation_required", reason: "AUDIT_OUTCOME_NOT_COMMITTED", requestId: proposal.request_id };
  }

  const outcome = { status: "verified", requestId: proposal.request_id, proposalId: proposal.proposal_id, targetId: target.target_id, evidenceId: verifiedEvidence.evidenceId };
  const completed = await completeIdempotentOperation({
    store: deps.idempotencyStore, claimId: claimed.claimId, payloadDigest: claimed.payloadDigest,
    outcome, completedAt: now
  });
  if (!completed.ok) {
    try { await deps.reconciliationQueue.enqueue({ requestId: proposal.request_id, targetId: target.target_id, operation: proposal.operation, reason: "IDEMPOTENCY_COMPLETION_UNCONFIRMED" }); } catch {}
    return { status: "reconciliation_required", reason: "IDEMPOTENCY_COMPLETION_UNCONFIRMED", requestId: proposal.request_id };
  }
  return outcome;
}
