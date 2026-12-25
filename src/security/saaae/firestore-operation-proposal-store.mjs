import { digestCanonicalJson } from "./canonical.mjs";

const SAFE_ID = /^[A-Za-z0-9_-]{3,120}$/;
const SHA256 = /^[a-f0-9]{64}$/;

/**
 * Immutable Firestore operation-proposal store.
 * Proposal payloads are stored only in a server-only collection protected by
 * IAM. The adapter exposes create/get only; no update/delete method exists.
 * Approval state is held in the separate SAAAE approval store.
 */
export function createFirestoreOperationProposalStore({ db, FieldValue, namespace = "saaae_v1" } = {}) {
  if (!db || typeof db.collection !== "function" || typeof db.runTransaction !== "function"
    || !FieldValue || typeof FieldValue.serverTimestamp !== "function"
    || !/^[A-Za-z0-9_-]{1,80}$/.test(namespace)) {
    throw new TypeError("OPERATION_PROPOSAL_STORE_CONFIGURATION_INVALID");
  }
  const proposals = db.collection("security").doc(namespace).collection("operationProposals");
  return Object.freeze({
    async createImmutable({ proposalId, proposal, digest } = {}) {
      if (!SAFE_ID.test(proposalId || "") || !proposal || proposal.proposal_id !== proposalId
        || !SHA256.test(digest || "")) throw new TypeError("OPERATION_PROPOSAL_INVALID");
      const computed = await digestCanonicalJson(proposal);
      if (computed !== digest) throw new Error("OPERATION_PROPOSAL_DIGEST_MISMATCH");
      const ref = proposals.doc(proposalId);
      return db.runTransaction(async tx => {
        const prior = await tx.get(ref);
        if (prior.exists) {
          const value = prior.data();
          if (value.digest !== digest) throw new Error("OPERATION_PROPOSAL_ID_COLLISION");
          return { committed: true, replayed: true, digest };
        }
        tx.create(ref, {
          proposalId,
          proposal,
          digest,
          createdAt: FieldValue.serverTimestamp()
        });
        return { committed: true, replayed: false, digest };
      });
    },
    async get(proposalId) {
      if (!SAFE_ID.test(proposalId || "")) throw new TypeError("OPERATION_PROPOSAL_ID_INVALID");
      const snap = await proposals.doc(proposalId).get();
      if (!snap.exists) return null;
      const value = snap.data();
      return { proposal: value.proposal, digest: value.digest };
    }
  });
}
