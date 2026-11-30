import test from "node:test";
import assert from "node:assert/strict";
import { resolveVerifiedTarget, verifyRuntimeTarget } from "./target-cage.mjs";
import { digestCanonicalJson } from "./canonical.mjs";

const target = {
  target_id: "spades-configured-client-project", provider: "firebase",
  account_id: null, project_id: "project-ba7da5c2-a534-47f9-9b8",
  database_id: "ai-studio-remixspadesismyl-b8b92d21-b34e-4ef9-8bc7-e87ec5687bbe",
  zone_id: null, resource_id: null, environment: "staging",
  identity_status: "verified", actual_identity_digest: ""
};
const identity = {
  provider: "firebase", account_id: null, project_id: target.project_id,
  database_id: target.database_id, zone_id: null, resource_id: null,
  environment: "staging"
};

test("Target Cage blocks unknown environments even when provider identity matches", async () => {
  const result = await resolveVerifiedTarget({
    targetId: target.target_id, expectedEnvironment: "staging",
    targetRegistry: { async getTarget() { return { ...target, environment: "unknown" }; } },
    providerAdapters: { firebase: { async inspectTarget() { return identity; } } }
  });
  assert.equal(result.ok, false);
  assert.equal(result.reason, "TARGET_ENVIRONMENT_MISMATCH");
});

test("Target Cage blocks provider target substitution", async () => {
  const result = await resolveVerifiedTarget({
    targetId: target.target_id, expectedEnvironment: "staging",
    targetRegistry: { async getTarget() { return target; } },
    providerAdapters: { firebase: { async inspectTarget() { return { ...identity, project_id: "attacker-project" }; } } }
  });
  assert.equal(result.ok, false);
  assert.equal(result.reason, "TARGET_IDENTITY_MISMATCH");
});

test("Runtime discovery does not mark a target verified without independently checkpointed evidence", async () => {
  let marked = false;
  const result = await verifyRuntimeTarget({
    provider: "firebase",
    providerAdapters: { firebase: { async discoverRuntimeIdentity() { return identity; } } },
    targetRegistry: {
      async listTargets() { return [{ ...target, identity_status: "configured_only", environment: "unknown" }]; },
      async markIdentityVerified() { marked = true; return { committed: true }; }
    },
    evidenceChamber: { async append() { return { durable: true, checkpointVerified: false, evidenceId: "ev_1234567890abcdef" }; } },
    provenance: { repository: null, branch: null, commit_sha: null, capture_context: "test" },
    now: new Date("2026-11-30T12:00:00.000Z")
  });
  assert.equal(result.status, "indeterminate");
  assert.equal(marked, false);
});

test("Runtime identity match is recorded but does not silently classify an unknown environment", async () => {
  const actualDigest = await digestCanonicalJson({
    provider: identity.provider, account_id: identity.account_id, project_id: identity.project_id,
    database_id: identity.database_id, zone_id: identity.zone_id, resource_id: identity.resource_id,
    environment: identity.environment
  });
  let markInput;
  const result = await verifyRuntimeTarget({
    provider: "firebase",
    providerAdapters: { firebase: { async discoverRuntimeIdentity() { return identity; } } },
    targetRegistry: {
      async listTargets() { return [{ ...target, identity_status: "configured_only", environment: "unknown" }]; },
      async markIdentityVerified(input) { markInput = input; return { committed: true }; }
    },
    evidenceChamber: { async append() { return { durable: true, checkpointVerified: true, evidenceId: "ev_target_verified_123456789012345678901234" }; } },
    provenance: { repository: null, branch: null, commit_sha: null, capture_context: "test" },
    now: new Date("2026-11-30T12:00:00.000Z")
  });
  assert.equal(result.status, "verified");
  assert.equal(markInput.observedDigest, actualDigest);
  const blocked = await resolveVerifiedTarget({
    targetId: target.target_id, expectedEnvironment: "staging",
    targetRegistry: { async getTarget() { return { ...target, environment: "unknown", actual_identity_digest: actualDigest }; } },
    providerAdapters: { firebase: { async inspectTarget() { return identity; } } }
  });
  assert.equal(blocked.ok, false);
  assert.equal(blocked.reason, "TARGET_ENVIRONMENT_MISMATCH");
});
