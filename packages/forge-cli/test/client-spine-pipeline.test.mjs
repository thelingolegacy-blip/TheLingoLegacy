import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { generateEvidenceBundle } from "../lib/client-spine-evidence.mjs";
import { verifyClientSpinePipeline } from "../lib/client-spine-pipeline.mjs";

const COMMIT = "b".repeat(40);

function fixture() {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "lingo-pipeline-"));
  fs.mkdirSync(path.join(root, ".forge"), { recursive: true });
  fs.mkdirSync(path.join(root, "dist"), { recursive: true });
  fs.writeFileSync(path.join(root, ".forge", "manifest.yaml"), "apiVersion: forge.lingolegacy.io/v1alpha1\nkind: ForgeControlPlane\n");
  fs.writeFileSync(path.join(root, "dist", "client.bin"), "synthetic artifact");
  return root;
}

test("pipeline precheck is structured, read-only and fail-closed without trusted provenance", () => {
  const root = fixture();
  try {
    generateEvidenceBundle({
      root, files: ["dist/client.bin"], candidateId: "candidate-v2.1",
      repository: "thelingolegacy-blip/TheLingoLegacy", commitSha: COMMIT,
      output: ".forge/evidence/bundle.json"
    });
    const before = fs.readdirSync(path.join(root, ".forge")).sort();
    const report = verifyClientSpinePipeline({
      root, evidenceManifestPath: ".forge/evidence/bundle.json",
      now: "2026-12-15T23:00:00.000Z"
    });
    assert.equal(report.mode, "READ_ONLY_PRECHECK");
    assert.equal(report.overall_status, "BLOCKED");
    assert.equal(report.exit_code, 1);
    assert.equal(report.trust_class, "LOCAL_UNTRUSTED_DIAGNOSTIC");
    assert.deepEqual(report.mutations, []);
    assert.deepEqual(report.provider_operations, []);
    assert.equal(report.gate_decisions, "NOT_EVALUATED");
    assert.ok(report.stages.some(stage => stage.stage_id === "evidence_integrity" && stage.status === "PASS"));
    assert.ok(report.stages.some(stage => stage.stage_id === "trusted_lingoforge_execution" && stage.status === "BLOCKED"));
    assert.deepEqual(fs.readdirSync(path.join(root, ".forge")).sort(), before);
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
});

test("pipeline precheck blocks when evidence is omitted", () => {
  const root = fixture();
  try {
    const report = verifyClientSpinePipeline({ root });
    assert.equal(report.overall_status, "BLOCKED");
    assert.equal(report.exit_code, 1);
    assert.ok(report.stages.some(stage => stage.stage_id === "evidence_integrity" && stage.status === "BLOCKED"));
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
});
