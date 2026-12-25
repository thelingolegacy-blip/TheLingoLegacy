import { digestCanonicalJson } from "./canonical.mjs";

const SAFE_SEGMENT = /^[A-Za-z0-9_-]{1,100}$/;

/**
 * Append-only Firestore Admin SDK evidence adapter.
 * This factory accepts an already initialized, server-only Firestore instance.
 * It never initializes Firebase, selects a project, grants IAM, or deploys.
 * Firestore Rules do not constrain Admin SDK access; IAM separation and
 * independently signed checkpoints remain mandatory.
 */
export function createFirestoreEvidenceStore({ db, FieldValue, namespace = "saaae_v1" } = {}) {
  if (!db || typeof db.collection !== "function" || typeof db.runTransaction !== "function"
    || !FieldValue || typeof FieldValue.serverTimestamp !== "function"
    || !SAFE_SEGMENT.test(namespace)) {
    throw new TypeError("EVIDENCE_FIRESTORE_CONFIGURATION_INVALID");
  }
  const records = db.collection("security").doc(namespace).collection("evidenceRecords");
  const store = {
    async appendImmutable({ evidenceId, record, digest }) {
      if (!SAFE_SEGMENT.test(evidenceId || "") || !record || record.evidence_id !== evidenceId
        || !/^[a-f0-9]{64}$/.test(digest || "")) {
        throw new TypeError("EVIDENCE_APPEND_INPUT_INVALID");
      }
      const { integrity, ...content } = record;
      const computed = await digestCanonicalJson(content);
      if (computed !== digest || integrity?.content_digest !== digest) {
        throw new Error("EVIDENCE_DIGEST_MISMATCH");
      }
      const ref = records.doc(evidenceId);
      return db.runTransaction(async tx => {
        const existing = await tx.get(ref);
        if (existing.exists) {
          const prior = existing.data();
          if (prior.digest !== digest) throw new Error("EVIDENCE_ID_COLLISION");
          return { committed: true, replayed: true, digest };
        }
        tx.create(ref, {
          evidenceId,
          record,
          digest,
          persistedAt: FieldValue.serverTimestamp()
        });
        return { committed: true, replayed: false, digest };
      });
    },
    async get(evidenceId) {
      if (!SAFE_SEGMENT.test(evidenceId || "")) throw new TypeError("EVIDENCE_ID_INVALID");
      const snap = await records.doc(evidenceId).get();
      if (!snap.exists) return null;
      const data = snap.data();
      return { record: data.record, digest: data.digest, checkpoint: data.checkpoint || null };
    }
  };
  return Object.freeze(store);
}
