import { digestCanonicalJson } from "./canonical.mjs";

const STATES = new Set([
  "proposed", "executed", "verified", "accepted", "blocked",
  "failed", "reconciliation_required", "rejected"
]);
const TYPES = new Set([
  "source", "commit", "pull_request", "build", "test", "provider_inventory",
  "target_identity", "pre_state", "post_state", "approval",
  "authorization_decision", "execution", "audit_event", "rollback",
  "reconciliation", "security_review", "acceptance", "incident", "other"
]);

function required(value) {
  return typeof value === "string" && value.trim().length > 0;
}
function plain(value) {
  if (!value || typeof value !== "object" || Array.isArray(value)) return false;
  const proto = Object.getPrototypeOf(value);
  return proto === Object.prototype || proto === null;
}
function validateRecord(record) {
  if (!plain(record) || !required(record.evidence_id) || !required(record.recorded_at)
    || !STATES.has(record.state) || !TYPES.has(record.evidence_type)
    || !plain(record.source) || !required(record.source.system) || !required(record.source.locator)
    || !plain(record.subject) || !required(record.subject.operation_id) || !required(record.subject.target_id)
    || !["development", "test", "staging", "production", "unknown"].includes(record.environment)
    || !plain(record.provenance) || !required(record.provenance.capture_context)
    || !required(record.retention_class)) {
    throw new TypeError("EVIDENCE_RECORD_INVALID");
  }
  if (record.state === "verified" && !plain(record.verification)) {
    throw new TypeError("EVIDENCE_VERIFICATION_REQUIRED");
  }
  if (record.state === "accepted" && (!plain(record.verification) || !plain(record.acceptance))) {
    throw new TypeError("EVIDENCE_ACCEPTANCE_REQUIRED");
  }
}
export function assertEvidenceTransition(previousState, nextState) {
  const allowed = {
    proposed: ["executed", "blocked"],
    executed: ["verified", "failed", "reconciliation_required"],
    verified: ["accepted", "rejected"],
    reconciliation_required: ["verified", "failed", "rejected"],
    blocked: [], failed: [], accepted: [], rejected: []
  };
  if (!allowed[previousState]?.includes(nextState)) {
    throw new Error("EVIDENCE_STATE_TRANSITION_FORBIDDEN");
  }
  return true;
}

/**
 * Evidence storage is append-only. State changes create new linked records;
 * callers never update an existing evidence record.
 */
export async function appendEvidenceRecord({
  store, checkpointPublisher, checkpointVerifier, record, cryptoImpl = globalThis.crypto
} = {}) {
  if (!store || typeof store.appendImmutable !== "function") {
    throw new Error("EVIDENCE_STORE_UNAVAILABLE");
  }
  validateRecord(record);
  const { integrity: ignoredIntegrity, ...content } = record;
  const digest = await digestCanonicalJson(content, cryptoImpl);
  const envelope = {
    ...content,
    integrity: {
      digest_algorithm: "SHA-256",
      content_digest: digest,
      canonicalization: "LINGO-SAAAE-canonical-json-v1",
      manifest_status: "pending",
      ...(record.integrity?.manifest_id ? { manifest_id: record.integrity.manifest_id } : {})
    }
  };
  const persisted = await store.appendImmutable({
    evidenceId: record.evidence_id,
    record: envelope,
    digest
  });
  if (!(persisted?.committed === true || persisted?.replayed === true)
    || persisted.digest !== digest) {
    throw new Error("EVIDENCE_DURABLE_APPEND_UNCONFIRMED");
  }

  let checkpoint = { verified: false, reason: "CHECKPOINT_SERVICE_UNAVAILABLE" };
  if (checkpointPublisher?.publish && checkpointVerifier?.verify) {
    try {
      const proof = await checkpointPublisher.publish({
        evidenceId: record.evidence_id,
        digest,
        recordedAt: record.recorded_at,
        environment: record.environment
      });
      const result = await checkpointVerifier.verify(proof, {
        evidenceId: record.evidence_id,
        digest
      });
      if (result?.verified === true) {
        checkpoint = {
          verified: true,
          checkpointId: result.checkpointId || proof.checkpointId || null,
          keyId: result.keyId || proof.keyId || null
        };
      } else {
        checkpoint = { verified: false, reason: "CHECKPOINT_VERIFICATION_FAILED" };
      }
    } catch {
      checkpoint = { verified: false, reason: "CHECKPOINT_PUBLISH_OR_VERIFY_FAILED" };
    }
  }

  return Object.freeze({
    evidenceId: record.evidence_id,
    digest,
    durable: true,
    replayed: persisted.replayed === true,
    checkpointVerified: checkpoint.verified,
    checkpointId: checkpoint.checkpointId || null,
    checkpointKeyId: checkpoint.keyId || null,
    checkpointReason: checkpoint.reason || null,
    promotionEligible: checkpoint.verified
  });
}

export async function verifyEvidenceRecord({
  store, checkpointResolver, checkpointVerifier, evidenceId, cryptoImpl = globalThis.crypto
} = {}) {
  if (!store || typeof store.get !== "function" || typeof checkpointResolver?.getForEvidence !== "function" || !checkpointVerifier?.verify) {
    return { verified: false, reason: "EVIDENCE_VERIFICATION_DEPENDENCY_UNAVAILABLE" };
  }
  const stored = await store.get(evidenceId);
  if (!stored || !stored.record || !required(stored.digest)) {
    return { verified: false, reason: "EVIDENCE_NOT_FOUND" };
  }
  const { integrity, ...content } = stored.record;
  const digest = await digestCanonicalJson(content, cryptoImpl);
  if (digest !== stored.digest || integrity?.content_digest !== digest) {
    return { verified: false, reason: "EVIDENCE_DIGEST_MISMATCH" };
  }
  let checkpointProof;
  let checkpoint;
  try {
    checkpointProof = await checkpointResolver.getForEvidence(evidenceId);
    if (!checkpointProof) return { verified: false, reason: "EVIDENCE_CHECKPOINT_NOT_FOUND" };
    checkpoint = await checkpointVerifier.verify(checkpointProof, { evidenceId, digest });
  } catch {
    return { verified: false, reason: "EVIDENCE_CHECKPOINT_VERIFICATION_UNAVAILABLE" };
  }
  if (checkpoint?.verified !== true) {
    return { verified: false, reason: "EVIDENCE_CHECKPOINT_INVALID" };
  }
  return { verified: true, evidenceId, digest, checkpointId: checkpoint.checkpointId || null };
}
