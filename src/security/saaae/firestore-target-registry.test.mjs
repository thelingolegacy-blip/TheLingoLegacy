import test from "node:test";
import assert from "node:assert/strict";
import { createFirestoreTargetRegistry } from "./firestore-target-registry.mjs";
import { digestCanonicalJson } from "./canonical.mjs";

function fakeFirestore(seed = {}) {
  const records = new Map(Object.entries(seed));
  const doc = path => ({
    path,
    collection(name) { return collection(path + "/" + name); },
    async get() { const value = records.get(path); return { exists: value !== undefined, data: () => value }; }
  });
  const collection = path => ({
    doc(id) { return doc(path + "/" + id); },
    async get() {
      const prefix = path + "/";
      const docs = [...records.entries()].filter(([key]) => key.startsWith(prefix) && !key.slice(prefix.length).includes("/"))
        .map(([key, value]) => ({ id: key.slice(prefix.length), data: () => value }));
      return { docs };
    }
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
        },
        update(ref, value) {
          writes.push(() => {
            if (!records.has(ref.path)) throw new Error("NOT_FOUND");
            records.set(ref.path, { ...records.get(ref.path), ...value });
          });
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
const target = {
  target_id: "spades-staging-db", provider: "firebase", account_id: null,
  project_id: "project-staging", database_id: "spades-staging",
  zone_id: null, resource_id: null, environment: "unknown",
  identity_status: "configured_only", actual_identity_digest: null
};
const identity = {
  provider: "firebase", account_id: null, project_id: "project-staging",
  database_id: "spades-staging", zone_id: null, resource_id: null
};

test("Firestore target registry records identity verification without assigning environment", async () => {
  const path = "security/saaae_v1/targets/spades-staging-db";
  const { db, records } = fakeFirestore({ [path]: target });
  const registry = createFirestoreTargetRegistry({ db, FieldValue });
  const observedDigest = await digestCanonicalJson({
    provider: identity.provider, account_id: identity.account_id,
    project_id: identity.project_id, database_id: identity.database_id,
    zone_id: identity.zone_id, resource_id: identity.resource_id,
    environment: identity.environment ?? null
  });
  const result = await registry.markIdentityVerified({
    targetId: target.target_id, observedIdentity: identity,
    observedDigest, evidenceId: "ev_1234567890abcdef",
    verifiedAt: "2026-11-30T12:00:00.000Z"
  });
  assert.equal(result.committed, true);
  const updated = records.get(path);
  assert.equal(updated.identity_status, "verified");
  assert.equal(updated.environment, "unknown");
  assert.equal(records.size, 2);
});

test("Firestore target registry rejects target substitution and identity digest changes", async () => {
  const path = "security/saaae_v1/targets/spades-staging-db";
  const { db } = fakeFirestore({ [path]: { ...target, actual_identity_digest: "b".repeat(64) } });
  const registry = createFirestoreTargetRegistry({ db, FieldValue });
  const wrongIdentity = { ...identity, project_id: "wrong-project" };
  const mismatchDigest = await digestCanonicalJson({
    provider: wrongIdentity.provider, account_id: wrongIdentity.account_id,
    project_id: wrongIdentity.project_id, database_id: wrongIdentity.database_id,
    zone_id: wrongIdentity.zone_id, resource_id: wrongIdentity.resource_id,
    environment: wrongIdentity.environment ?? null
  });
  const mismatch = await registry.markIdentityVerified({
    targetId: target.target_id, observedIdentity: wrongIdentity,
    observedDigest: mismatchDigest, evidenceId: "ev_1234567890abcdef",
    verifiedAt: "2026-11-30T12:00:00.000Z"
  });
  assert.equal(mismatch.committed, false);
  assert.equal(mismatch.reason, "TARGET_IDENTITY_MISMATCH");
  const observedDigest = await digestCanonicalJson({
    provider: identity.provider, account_id: identity.account_id,
    project_id: identity.project_id, database_id: identity.database_id,
    zone_id: identity.zone_id, resource_id: identity.resource_id,
    environment: identity.environment ?? null
  });
  const conflict = await registry.markIdentityVerified({
    targetId: target.target_id, observedIdentity: identity,
    observedDigest, evidenceId: "ev_1234567890abcdef",
    verifiedAt: "2026-11-30T12:00:00.000Z"
  });
  assert.equal(conflict.committed, false);
  assert.equal(conflict.reason, "TARGET_IDENTITY_DIGEST_CONFLICT");
});

test("Firestore target registry rejects caller-supplied digest that does not match observed identity", async () => {
  const path = "security/saaae_v1/targets/spades-staging-db";
  const { db } = fakeFirestore({ [path]: target });
  const registry = createFirestoreTargetRegistry({ db, FieldValue });
  await assert.rejects(() => registry.markIdentityVerified({
    targetId: target.target_id, observedIdentity: identity,
    observedDigest: "f".repeat(64), evidenceId: "ev_1234567890abcdef",
    verifiedAt: "2026-11-30T12:00:00.000Z"
  }), /TARGET_IDENTITY_DIGEST_MISMATCH/);
});
