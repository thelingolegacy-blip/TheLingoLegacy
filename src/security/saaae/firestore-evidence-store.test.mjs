import test from "node:test";
import assert from "node:assert/strict";
import { createFirestoreEvidenceStore } from "./firestore-evidence-store.mjs";
import { digestCanonicalJson } from "./canonical.mjs";

function fakeFirestore() {
  const records = new Map();
  const doc = path => ({
    path,
    collection(name) { return collection(path + "/" + name); },
    async get() { const value = records.get(path); return { exists: value !== undefined, data: () => value }; }
  });
  const collection = path => ({
    doc(id) { return doc(path + "/" + id); }
  });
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

test("Firestore Evidence Chamber store is append-only and exact-replay safe", async () => {
  const { db, records } = fakeFirestore();
  const store = createFirestoreEvidenceStore({ db, FieldValue });
  const content = {
    evidence_id: "ev_0123456789abcdef",
    recorded_at: "2026-11-30T12:00:00.000Z",
    state: "proposed",
    evidence_type: "execution",
    source: { system: "test", locator: "unit-test" },
    subject: { operation_id: "test.operation", target_id: "target-1" },
    environment: "test",
    provenance: { repository: null, branch: null, commit_sha: null, capture_context: "unit-test" },
    retention_class: "security-critical"
  };
  const digest = await digestCanonicalJson(content);
  const record = { ...content, integrity: {
    digest_algorithm: "SHA-256", content_digest: digest,
    canonicalization: "LINGO-SAAAE-canonical-json-v1", manifest_status: "pending"
  } };
  const first = await store.appendImmutable({ evidenceId: content.evidence_id, record, digest });
  const replay = await store.appendImmutable({ evidenceId: content.evidence_id, record, digest });
  assert.deepEqual(first, { committed: true, replayed: false, digest });
  assert.deepEqual(replay, { committed: true, replayed: true, digest });
  assert.equal(records.size, 1);
  assert.deepEqual(Object.keys(store).sort(), ["appendImmutable", "get"]);
  await assert.rejects(
    () => store.appendImmutable({ evidenceId: content.evidence_id, record: { ...record, notes: "different" }, digest }),
    /EVIDENCE_DIGEST_MISMATCH/
  );
});
