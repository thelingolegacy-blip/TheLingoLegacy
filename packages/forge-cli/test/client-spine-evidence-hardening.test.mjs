import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { generateEvidenceBundle, verifyEvidenceBundle } from "../lib/client-spine-evidence.mjs";

const repository = "thelingolegacy-blip/TheLingoLegacy";
const commitSha = "c".repeat(40);

function fixture() {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "lingo-evidence-hardening-"));
  fs.mkdirSync(path.join(root, "dist"), { recursive: true });
  fs.writeFileSync(path.join(root, "dist", "artifact.bin"), "known bytes");
  return root;
}

function generate(root) {
  return generateEvidenceBundle({
    root, files: ["dist/artifact.bin"], candidateId: "candidate-v2.1",
    repository, commitSha
  });
}

test("rejects NUL bytes in artifact and output paths", () => {
  const root = fixture();
  try {
    assert.throws(() => generateEvidenceBundle({
      root, files: ["dist/artifact.bin\0ignored"], candidateId: "candidate-v2.1",
      repository, commitSha
    }), /Invalid artifact path/);
    assert.throws(() => generateEvidenceBundle({
      root, files: ["dist/artifact.bin"], candidateId: "candidate-v2.1",
      repository, commitSha, output: ".forge/evidence/out\0.json"
    }), /Invalid output path/);
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
});

test("rejects malformed repository identity at generation", () => {
  const root = fixture();
  try {
    assert.throws(() => generateEvidenceBundle({
      root, files: ["dist/artifact.bin"], candidateId: "candidate-v2.1",
      repository: "owner/name/extra", commitSha
    }), /exact owner\/name identifier/);
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
});

test("rejects malformed repository identity during verification", () => {
  const root = fixture();
  try {
    generate(root);
    const manifestPath = path.join(root, ".forge/evidence/candidates/evidence-bundle.json");
    const manifest = JSON.parse(fs.readFileSync(manifestPath, "utf8"));
    manifest.repository = "owner/name/extra";
    fs.writeFileSync(manifestPath, JSON.stringify(manifest));
    const report = verifyEvidenceBundle({ root, manifestPath: ".forge/evidence/candidates/evidence-bundle.json" });
    assert.equal(report.status, "FAIL");
    assert.ok(report.errors.some(error => error.includes("Invalid repository identity")));
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
});

test("rejects missing required manifest properties", () => {
  const root = fixture();
  try {
    generate(root);
    const manifestPath = path.join(root, ".forge/evidence/candidates/evidence-bundle.json");
    const manifest = JSON.parse(fs.readFileSync(manifestPath, "utf8"));
    delete manifest.commit_sha;
    fs.writeFileSync(manifestPath, JSON.stringify(manifest));
    const report = verifyEvidenceBundle({ root, manifestPath: ".forge/evidence/candidates/evidence-bundle.json" });
    assert.equal(report.status, "FAIL");
    assert.ok(report.errors.some(error => error.includes("Missing manifest property: commit_sha")));
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
});

test("rejects non-array artifact collections", () => {
  const root = fixture();
  try {
    generate(root);
    const manifestPath = path.join(root, ".forge/evidence/candidates/evidence-bundle.json");
    const manifest = JSON.parse(fs.readFileSync(manifestPath, "utf8"));
    manifest.artifacts = { path: "dist/artifact.bin" };
    fs.writeFileSync(manifestPath, JSON.stringify(manifest));
    const report = verifyEvidenceBundle({ root, manifestPath: ".forge/evidence/candidates/evidence-bundle.json" });
    assert.equal(report.status, "FAIL");
    assert.ok(report.errors.some(error => error.includes("Manifest must contain at least one artifact")));
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
});
