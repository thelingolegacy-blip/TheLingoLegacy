import test from "node:test";
import assert from "node:assert/strict";
import { createOperationProposal, executeTargetOperation, resolveVerifiedTarget, verifyRuntimeTarget } from "./target-cage.mjs";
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

test("Live Target Cage executes only a server-issued, version-bound proposal with evidence and postcondition proof", async () => {
  const actualDigest = await digestCanonicalJson({
    provider: identity.provider, account_id: identity.account_id, project_id: identity.project_id,
    database_id: identity.database_id, zone_id: identity.zone_id, resource_id: identity.resource_id,
    environment: identity.environment
  });
  const verifiedTarget = { ...target, actual_identity_digest: actualDigest };
  const principal = {
    id: "user-1", type: "human", status: "active",
    tenantIds: ["tenant-1"], roles: ["Portfolio Owner"], attributes: {}
  };
  const trusted = {
    authenticatedUid: "user-1", principal, action: "spades.wallet.read",
    resource: { id: verifiedTarget.target_id, type: "firebase-project", tenantId: "tenant-1", productDomain: "spades", attributes: {} },
    context: { tenantId: "tenant-1", productDomain: "spades", environment: "staging", attributes: {} }
  };
  const policy = {
    version: "policy-v1", status: "active",
    rules: [{
      id: "allow-owner-read", effect: "allow", actions: ["spades.wallet.read"],
      resourceTypes: ["firebase-project"], productDomains: ["spades"],
      environments: ["staging"], tenantIds: ["tenant-1"], principalIds: ["user-1"]
    }]
  };
  const handler = {
    productDomain: "spades", contractVersion: "1.0.0", implementationDigest: "a".repeat(64),
    async capturePreState() { return { walletVersion: 4 }; },
    async execute() { return { status: "executed", providerOperationId: "provider-op-1" }; },
    async verifyPostcondition() { return { verified: true, summary: "authoritative read-after-write matched" }; }
  };
  let storedProposal;
  let evidenceSequence = 0;
  let executions = 0;
  let claimCount = 0;
  let storedOutcome;
  const deps = {
    now: new Date("2026-11-30T12:00:00.000Z"),
    createRequestId: () => "request_1234567890",
    createProposalId: () => "proposal_1234567890",
    targetRegistry: {
      async getTarget() { return verifiedTarget; },
      async listTargets() { return [verifiedTarget]; }
    },
    providerAdapters: { firebase: { async inspectTarget() { return identity; } } },
    operationCatalog: { version: "catalog-v1", async resolve() { return {
      ...handler,
      async execute(args) { executions += 1; return handler.execute(args); }
    }; } },
    riskPolicy: { async classify() { return "R1"; }, async requiresApproval() { return false; } },
    authenticate: async () => ({ ok: true, uid: "user-1" }),
    resolveTrustedContext: async () => trusted,
    loadPolicy: async () => policy,
    audit: {
      async authorizationDecision() { return { committed: true }; },
      async appendProposal() { return { committed: true }; },
      async appendIntent() { return { committed: true }; },
      async appendOutcome() { return { committed: true }; }
    },
    evidenceChamber: {
      async append() {
        evidenceSequence += 1;
        return { durable: true, checkpointVerified: true, evidenceId: "ev_" + String(evidenceSequence).padStart(16, "0") };
      }
    },
    buildEvidenceRecord: value => value,
    proposalStore: {
      async createImmutable({ proposal, digest }) { storedProposal = { proposal, digest }; return { committed: true }; },
      async get() { return storedProposal; }
    },
    idempotencyStore: {
      async claimAtomically() {
        if (claimCount++ > 0) return { status: "replay", outcome: storedOutcome };
        return { status: "claimed", claimId: "claim_1234567890" };
      },
      async completeAtomically(input) { storedOutcome = input.outcome; return true; }
    },
    approvalResolver: {},
    reconciliationQueue: { async enqueue() {} }
  };

  const proposal = await createOperationProposal({
    request: {}, targetId: verifiedTarget.target_id, operation: "spades.wallet.read",
    expectedEnvironment: "staging", payload: { playerId: "user-1" }
  }, deps);
  assert.equal(proposal.status, "ready");
  assert.equal(proposal.approvalRequired, false);
  assert.equal(storedProposal.proposal.payload_digest, proposal.payloadDigest);

  const result = await executeTargetOperation({
    request: {}, proposalId: proposal.proposalId, idempotencyKey: "0123456789abcdef"
  }, deps);
  assert.equal(result.status, "verified");
  assert.equal(executions, 1);
  assert.ok(result.evidenceId);

  const replay = await executeTargetOperation({
    request: {}, proposalId: proposal.proposalId, idempotencyKey: "0123456789abcdef"
  }, deps);
  assert.equal(replay.status, "replayed");
  assert.deepEqual(replay.outcome, result);
  assert.equal(executions, 1, "completed replay must not execute the protected operation again");
});

test("Live Target Cage refuses an altered immutable proposal before target execution", async () => {
  const badProposal = {
    schema_version: "lingo.operation-proposal.v1",
    proposal_id: "proposal_1234567890", request_id: "request_1234567890",
    requester_principal_id: "user-1", operation: "spades.wallet.read",
    target_id: "spades-configured-client-project", environment: "staging",
    tenant_id: "tenant-1", product_domain: "spades", policy_version: "policy-v1",
    operation_contract_version: "1.0.0", operation_implementation_digest: "a".repeat(64),
    operation_catalog_version: "catalog-v1", risk: "R1", approval_required: false,
    payload: { playerId: "user-1" }, payload_digest: "b".repeat(64),
    status: "ready", created_at: "2026-11-30T12:00:00.000Z",
    expires_at: "2026-11-30T13:00:00.000Z", target_identity_digest: "c".repeat(64),
    evidence_id: "ev_1234567890abcdef"
  };
  const deps = {
    proposalStore: { async get() { return { proposal: badProposal, digest: "d".repeat(64) }; } },
    targetRegistry: {}, providerAdapters: {}, operationCatalog: {},
    authenticate: async () => ({ ok: true, uid: "user-1" }),
    resolveTrustedContext: async () => ({}), loadPolicy: async () => ({}),
    audit: { authorizationDecision: async () => ({ committed: true }), appendIntent: async () => ({ committed: true }), appendOutcome: async () => ({ committed: true }) },
    evidenceChamber: { append: async () => ({ durable: true, checkpointVerified: true }) },
    riskPolicy: { classify: async () => "R1", requiresApproval: async () => false },
    buildEvidenceRecord: value => value, idempotencyStore: {},
    approvalResolver: {}, reconciliationQueue: { enqueue: async () => {} }
  };
  const result = await executeTargetOperation({
    proposalId: badProposal.proposal_id, idempotencyKey: "0123456789abcdef", request: {}
  }, deps);
  assert.equal(result.status, "blocked");
  assert.equal(result.reason, "PROPOSAL_TAMPERED");
});
