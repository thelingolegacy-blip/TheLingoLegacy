import { digestCanonicalJson } from "./canonical.mjs";

const SAFE_ID = /^[A-Za-z0-9_-]{3,120}$/;
const DIGEST = /^[a-f0-9]{64}$/;
const IDENTITY_FIELDS = ["provider", "account_id", "project_id", "database_id", "zone_id", "resource_id"];

function sameIdentity(expected, actual) {
  return IDENTITY_FIELDS.every(key => {
    const left = expected[key] ?? null;
    const right = actual[key] ?? null;
    return left === right;
  });
}

/**
 * Server-only Firestore target registry adapter.
 * Registry target definitions must be provisioned through a separately
 * authorized governance workflow. This adapter reads targets and records
 * provider identity verification as an append-only event plus a transactional
 * current-state pointer. It does not seed targets or classify environments.
 */
export function createFirestoreTargetRegistry({ db, FieldValue, namespace = "saaae_v1" } = {}) {
  if (!db || typeof db.collection !== "function" || typeof db.runTransaction !== "function"
    || !FieldValue || typeof FieldValue.serverTimestamp !== "function"
    || !/^[A-Za-z0-9_-]{1,80}$/.test(namespace)) {
    throw new TypeError("TARGET_REGISTRY_CONFIGURATION_INVALID");
  }
  const security = db.collection("security").doc(namespace);
  const targets = security.collection("targets");
  const identityEvents = security.collection("targetIdentityEvents");

  return Object.freeze({
    async getTarget(targetId) {
      if (!SAFE_ID.test(targetId || "")) throw new TypeError("TARGET_ID_INVALID");
      const snap = await targets.doc(targetId).get();
      return snap.exists ? snap.data() : null;
    },
    async listTargets({ provider } = {}) {
      if (typeof provider !== "string" || !provider) throw new TypeError("TARGET_PROVIDER_REQUIRED");
      const snapshot = await targets.get();
      return snapshot.docs.map(doc => doc.data()).filter(target => target.provider === provider);
    },
    async markIdentityVerified({ targetId, observedIdentity, observedDigest, evidenceId, verifiedAt } = {}) {
      if (!SAFE_ID.test(targetId || "") || !observedIdentity
        || !DIGEST.test(observedDigest || "") || !SAFE_ID.test(evidenceId || "")
        || !Number.isFinite(Date.parse(verifiedAt || ""))) {
        throw new TypeError("TARGET_IDENTITY_VERIFICATION_INPUT_INVALID");
      }
      if (!observedIdentity.provider || !observedIdentity.project_id || !observedIdentity.database_id) {
        throw new TypeError("TARGET_IDENTITY_INCOMPLETE");
      }
      const computedDigest = await digestCanonicalJson({
        provider: observedIdentity.provider,
        account_id: observedIdentity.account_id ?? null,
        project_id: observedIdentity.project_id,
        database_id: observedIdentity.database_id,
        zone_id: observedIdentity.zone_id ?? null,
        resource_id: observedIdentity.resource_id ?? null,
        environment: observedIdentity.environment ?? null
      });
      if (computedDigest !== observedDigest) {
        throw new Error("TARGET_IDENTITY_DIGEST_MISMATCH");
      }
      const targetRef = targets.doc(targetId);
      const eventId = targetId + "-" + observedDigest.slice(0, 24);
      const eventRef = identityEvents.doc(eventId);
      return db.runTransaction(async tx => {
        const [targetSnap, eventSnap] = await Promise.all([tx.get(targetRef), tx.get(eventRef)]);
        if (!targetSnap.exists) return { committed: false, reason: "TARGET_NOT_REGISTERED" };
        const target = targetSnap.data();
        if (!sameIdentity(target, observedIdentity)) {
          return { committed: false, reason: "TARGET_IDENTITY_MISMATCH" };
        }
        if (target.actual_identity_digest && target.actual_identity_digest !== observedDigest) {
          return { committed: false, reason: "TARGET_IDENTITY_DIGEST_CONFLICT" };
        }
        if (eventSnap.exists) {
          const event = eventSnap.data();
          if (event.observedDigest !== observedDigest || event.evidenceId !== evidenceId) {
            return { committed: false, reason: "TARGET_IDENTITY_EVENT_CONFLICT" };
          }
          return { committed: true, replayed: true, targetId };
        }
        tx.create(eventRef, {
          eventId, targetId, observedIdentity, observedDigest, evidenceId,
          verifiedAt, persistedAt: FieldValue.serverTimestamp()
        });
        tx.update(targetRef, {
          identity_status: "verified",
          actual_identity_digest: observedDigest,
          provider_observed_at: verifiedAt,
          last_identity_evidence_id: evidenceId,
          identity_verified_at: verifiedAt,
          updatedAt: FieldValue.serverTimestamp()
        });
        return { committed: true, replayed: false, targetId };
      });
    }
  });
}
