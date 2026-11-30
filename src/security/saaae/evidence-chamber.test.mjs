import test from "node:test";
import assert from "node:assert/strict";
import { appendEvidenceRecord, assertEvidenceTransition, verifyEvidenceRecord } from "./evidence-chamber.mjs";
import { digestCanonicalJson } from "./canonical.mjs";

const record = {
  evidence_id: "ev_1234567890abcdef",
  recorded_at: "2026-11-30T12:00:00.000Z",
  state: "verified",
  evidence_type: "target_identity",
  source: { system: "firebase", locator: "provider-api" },
  subject: { operation_id: "target.identity.verify", target_id: "spades-target" },
  environment: "unknown",
  provenance: { repository: "thelingolegacy-blip/TheLingoLegacy", branch: "test", commit_sha: null, capture_context: "unit-test" },
  verification: { method: "provider-identity", verifier: "test", verified_at: "2026-11-30T12:00:00.000Z", authoritative_source: "firebase", result: "pass" },
  retention_class: "security-critical"
};
const cryptoImpl = globalThis.crypto;

test("Evidence Chamber appends immutable content and requires a verified checkpoint for promotion", async () => {
  let stored;
  const store = {
    async appendImmutable({ evidenceId, record: value, digest }) {
      if (stored) return { committed: true, replayed: stored.digest === digest, digest: stored.digest };
      stored = { evidenceId, record: value, digest };
      return { committed: true, replayed: false, digest };
    },
    async get() { return stored; }
  };
  const pending = await appendEvidenceRecord({
    store, record,
    checkpointPublisher: { async publish() { return { checkpointId: "cp-1", keyId: "key-1" }; } },
    checkpointVerifier: { async verify() { return { verified: false }; } },
    cryptoImpl
  });
  assert.equal(pending.durable, true);
  assert.equal(pending.checkpointVerified, false);
  const verified = await appendEvidenceRecord({
    store, record,
    checkpointPublisher: { async publish() { return { checkpointId: "cp-1", keyId: "key-1" }; } },
    checkpointVerifier: { async verify() { return { verified: true, checkpointId: "cp-1", keyId: "key-1" }; } },
    cryptoImpl
  });
  assert.equal(verified.replayed, true);
  assert.equal(verified.promotionEligible, true);
});

test("Evidence Chamber independently recomputes digest and verifies external checkpoint", async () => {
  let stored;
  const store = {
    async appendImmutable({ evidenceId, record: value, digest }) {
      stored = { evidenceId, record: value, digest };
      return { committed: true, replayed: false, digest };
    },
    async get() { return stored; }
  };
  const proof = { checkpointId: "cp-2", keyId: "independent-key" };
  await appendEvidenceRecord({
    store, record,
    checkpointPublisher: { async publish() { return proof; } },
    checkpointVerifier: { async verify() { return { verified: true, checkpointId: proof.checkpointId }; } },
    cryptoImpl
  });
  const valid = await verifyEvidenceRecord({
    store,
    checkpointResolver: { async getForEvidence() { return proof; } },
    checkpointVerifier: { async verify(received, expected) {
      return received === proof && expected.evidenceId === record.evidence_id
        ? { verified: true, checkpointId: proof.checkpointId } : { verified: false };
    } },
    evidenceId: record.evidence_id, cryptoImpl
  });
  assert.equal(valid.verified, true);
  const tamperedStore = {
    async get() {
      const tampered = { ...stored.record, notes: "tampered" };
      return { record: tampered, digest: stored.digest };
    }
  };
  const invalid = await verifyEvidenceRecord({
    store: tamperedStore,
    checkpointResolver: { async getForEvidence() { return proof; } },
    checkpointVerifier: { async verify() { return { verified: true }; } },
    evidenceId: record.evidence_id, cryptoImpl
  });
  assert.equal(invalid.verified, false);
  assert.equal(invalid.reason, "EVIDENCE_DIGEST_MISMATCH");
});

test("Evidence lifecycle rejects skipped or reversed transitions", () => {
  assert.equal(assertEvidenceTransition("proposed", "executed"), true);
  assert.throws(() => assertEvidenceTransition("proposed", "accepted"), /EVIDENCE_STATE_TRANSITION_FORBIDDEN/);
  assert.throws(() => assertEvidenceTransition("accepted", "executed"), /EVIDENCE_STATE_TRANSITION_FORBIDDEN/);
});
