import test from "node:test";
import assert from "node:assert/strict";
import { createFirestoreOperationProposalStore } from "./firestore-operation-proposal-store.mjs";
import { digestCanonicalJson } from "./canonical.mjs";

function fakeFirestore() {
  const records = new Map();
  const doc = path => ({
    path,
    collection(name) { return collection(path + "/" + name); },
    async get() { const value = records.get(path); return { exists: value !== undefined, data: () => value }; }
  });
  const collection = path => ({ doc(id) { return doc(path + "/" + id); } });
  const db = {
    collection,
    async runTransaction(callback) {
      const writes = [];
      const tx = {
        async get(ref) { const value = records.get(ref.path); return { exists: value !== undefined, data: () => value }; },
        create(ref, value) {
          if (records.has(ref.path)) throw new Error("ALREADY_EXISTS");
          writes.push(() => records.set(ref.path, value));
        }
      };
      const result = await callback(tx);
      for (const write of writes) write();
      return result;
    }
  };
  return { db, records };
}
const FieldValue = { serverTimestamp: () => "SERVER_TIMESTAMP" };

test("Operation proposal store is immutable and returns exact proposals", async () => {
  const { db, records } = fakeFirestore();
  const store = createFirestoreOperationProposalStore({ db, FieldValue });
  const proposal = {
    schema_version: "lingo.operation-proposal.v1", proposal_id: "proposal_1234567890",
    request_id: "request_1234567890", operation: "spades.wallet.credit",
    target_id: "spades-staging-db", environment: "staging",
    payload: { units: 5 }, status: "pending_approval"
  };
  const digest = await digestCanonicalJson(proposal);
  const first = await store.createImmutable({ proposalId: proposal.proposal_id, proposal, digest });
  const replay = await store.createImmutable({ proposalId: proposal.proposal_id, proposal, digest });
  assert.equal(first.committed, true);
  assert.equal(first.replayed, false);
  assert.equal(replay.replayed, true);
  assert.deepEqual(await store.get(proposal.proposal_id), { proposal, digest });
  assert.equal(records.size, 1);
  assert.deepEqual(Object.keys(store).sort(), ["createImmutable", "get"]);
  await assert.rejects(
    () => store.createImmutable({ proposalId: proposal.proposal_id, proposal: { ...proposal, payload: { units: 50 } }, digest }),
    /OPERATION_PROPOSAL_DIGEST_MISMATCH/
  );
});
