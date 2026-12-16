import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { generateEvidenceBundle, verifyEvidenceBundle } from "../lib/client-spine-evidence.mjs";

const COMMIT = "a".repeat(40);

function fixture() {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "lingo-client-spine-"));
  fs.mkdirSync(path.join(root, "dist"), { recursive: true });
  fs.writeFileSync(path.join(root, "dist", "app.bin"), Buffer.from([0, 1, 2, 3]));
  return root;
}

test("generates unsigned checksum manifest and verifies exact bytes", () => {
  const root = fixture();
  try {
    const manifest = generateEvidenceBundle({
      root, files: ["dist/app.bin"], candidateId: "candidate-v2.1",
      repository: "thelingolegacy-blip/TheLingoLegacy", commitSha: COMMIT,
      output: ".forge/evidence/candidate-v2.1/bundle.json"
    });
    assert.equal(manifest.status, "UNSIGNED_CHECKSUM_MANIFEST");
    assert.equal(manifest.signature, null);
    const report = verifyEvidenceBundle({
      root, manifestPath: ".forge/evidence/candidate-v2.1/bundle.json"
    });
    assert.equal(report.status, "PASS_INTEGRITY_ONLY");
    assert.equal(report.provenance_verified, false);
    assert.equal(report.signature_verified, false);
    assert.equal(report.artifacts[0].digest_matches, true);
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
});

test("verification detects modified artifact without rewriting manifest", () => {
  const root = fixture();
  try {
    const manifest = generateEvidenceBundle({
      root, files: ["dist/app.bin"], candidateId: "candidate-v2.1",
      repository: "thelingolegacy-blip/TheLingoLegacy", commitSha: COMMIT
    });
    const manifestFile = path.join(root, ".forge/evidence/candidates/evidence-bundle.json");
    const before = fs.readFileSync(manifestFile, "utf8");
    fs.writeFileSync(path.join(root, "dist/app.bin"), "tampered");
    const report = verifyEvidenceBundle({ root, manifestPath: ".forge/evidence/candidates/evidence-bundle.json" });
    assert.equal(report.status, "FAIL");
    assert.ok(report.errors.some(error => error.includes("SHA-256 mismatch")));
    assert.equal(fs.readFileSync(manifestFile, "utf8"), before);
    assert.equal(manifest.status, "UNSIGNED_CHECKSUM_MANIFEST");
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
});

test("rejects traversal, absolute paths and duplicate artifacts", () => {
  const root = fixture();
  try {
    const base = {
      root, candidateId: "candidate-v2.1", repository: "thelingolegacy-blip/TheLingoLegacy",
      commitSha: COMMIT, output: ".forge/evidence/test.json"
    };
    assert.throws(() => generateEvidenceBundle({ ...base, files: ["../outside.txt"] }), /unsafe path segment/);
    assert.throws(() => generateEvidenceBundle({ ...base, files: [path.join(root, "dist/app.bin")] }), /repository-relative/);
    assert.throws(() => generateEvidenceBundle({ ...base, files: ["dist/app.bin", "dist/app.bin"] }), /Duplicate artifact path/);
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
});

test("rejects symlinked artifact paths", () => {
  const root = fixture();
  const outside = path.join(root, "..", "outside-client-spine.txt");
  fs.writeFileSync(outside, "outside");
  try {
    fs.symlinkSync(outside, path.join(root, "dist", "linked.bin"));
    assert.throws(() => generateEvidenceBundle({
      root, files: ["dist/linked.bin"], candidateId: "candidate-v2.1",
      repository: "thelingolegacy-blip/TheLingoLegacy", commitSha: COMMIT
    }), /Symlinks are not permitted/);
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
    fs.rmSync(outside, { force: true });
  }
});

test("refuses to overwrite a prior evidence manifest", () => {
  const root = fixture();
  const args = {
    root, files: ["dist/app.bin"], candidateId: "candidate-v2.1",
    repository: "thelingolegacy-blip/TheLingoLegacy", commitSha: COMMIT,
    output: ".forge/evidence/immutable.json"
  };
  try {
    generateEvidenceBundle(args);
    assert.throws(() => generateEvidenceBundle(args), /EEXIST/);
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
});

test("rejects malformed candidate and commit identity", () => {
  const root = fixture();
  try {
    const args = { root, files: ["dist/app.bin"], repository: "thelingolegacy-blip/TheLingoLegacy" };
    assert.throws(() => generateEvidenceBundle({ ...args, candidateId: "../candidate", commitSha: COMMIT }), /candidateId/);
    assert.throws(() => generateEvidenceBundle({ ...args, candidateId: "candidate-v2.1", commitSha: "deadbeef" }), /commitSha/);
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
});

test("rejects symlinked output parents before creating directories outside root", () => {
  const root = fixture();
  const outside = fs.mkdtempSync(path.join(os.tmpdir(), "lingo-client-spine-outside-"));
  try {
    fs.symlinkSync(outside, path.join(root, ".forge"), "dir");
    assert.throws(() => generateEvidenceBundle({
      root, files: ["dist/app.bin"], candidateId: "candidate-v2.1",
      repository: "thelingolegacy-blip/TheLingoLegacy", commitSha: COMMIT,
      output: ".forge/evidence/escape.json"
    }), /Symlinked output directory/);
    assert.deepEqual(fs.readdirSync(outside), []);
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
    fs.rmSync(outside, { recursive: true, force: true });
  }
});

test("rejects malformed digest and incorrect byte size", () => {
  const root = fixture();
  try {
    generateEvidenceBundle({
      root, files: ["dist/app.bin"], candidateId: "candidate-v2.1",
      repository: "thelingolegacy-blip/TheLingoLegacy", commitSha: COMMIT
    });
    const manifestPath = path.join(root, ".forge/evidence/candidates/evidence-bundle.json");
    const manifest = JSON.parse(fs.readFileSync(manifestPath, "utf8"));
    manifest.artifacts[0].sha256 = "not-a-sha256";
    fs.writeFileSync(manifestPath, JSON.stringify(manifest));
    let report = verifyEvidenceBundle({ root, manifestPath: ".forge/evidence/candidates/evidence-bundle.json" });
    assert.equal(report.status, "FAIL");
    assert.ok(report.errors.some(error => error.includes("Invalid SHA-256 digest")));
    manifest.artifacts[0].sha256 = "0".repeat(64);
    manifest.artifacts[0].size_bytes = 999;
    fs.writeFileSync(manifestPath, JSON.stringify(manifest));
    report = verifyEvidenceBundle({ root, manifestPath: ".forge/evidence/candidates/evidence-bundle.json" });
    assert.ok(report.errors.some(error => error.includes("SHA-256 mismatch")));
    assert.ok(report.errors.some(error => error.includes("Byte-size mismatch")));
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
});

test("fails when a referenced artifact is missing", () => {
  const root = fixture();
  try {
    generateEvidenceBundle({
      root, files: ["dist/app.bin"], candidateId: "candidate-v2.1",
      repository: "thelingolegacy-blip/TheLingoLegacy", commitSha: COMMIT
    });
    fs.rmSync(path.join(root, "dist", "app.bin"));
    const report = verifyEvidenceBundle({ root, manifestPath: ".forge/evidence/candidates/evidence-bundle.json" });
    assert.equal(report.status, "FAIL");
    assert.ok(report.errors.some(error => error.includes("ENOENT")));
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
});

test("rejects evidence manifest self-reference", () => {
  const root = fixture();
  try {
    generateEvidenceBundle({
      root, files: ["dist/app.bin"], candidateId: "candidate-v2.1",
      repository: "thelingolegacy-blip/TheLingoLegacy", commitSha: COMMIT
    });
    const manifestPath = path.join(root, ".forge/evidence/candidates/evidence-bundle.json");
    const manifest = JSON.parse(fs.readFileSync(manifestPath, "utf8"));
    manifest.artifacts.push({ path: ".forge/evidence/candidates/evidence-bundle.json", sha256: "0".repeat(64), size_bytes: 1 });
    fs.writeFileSync(manifestPath, JSON.stringify(manifest));
    const report = verifyEvidenceBundle({ root, manifestPath: ".forge/evidence/candidates/evidence-bundle.json" });
    assert.equal(report.status, "FAIL");
    assert.ok(report.errors.some(error => error.includes("cannot reference itself")));
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
});

test("rejects unknown manifest and artifact fields", () => {
  const root = fixture();
  try {
    generateEvidenceBundle({
      root, files: ["dist/app.bin"], candidateId: "candidate-v2.1",
      repository: "thelingolegacy-blip/TheLingoLegacy", commitSha: COMMIT
    });
    const manifestPath = path.join(root, ".forge/evidence/candidates/evidence-bundle.json");
    const manifest = JSON.parse(fs.readFileSync(manifestPath, "utf8"));
    manifest.unreviewed_flag = true;
    manifest.artifacts[0].extra = "not allowed";
    fs.writeFileSync(manifestPath, JSON.stringify(manifest));
    const report = verifyEvidenceBundle({ root, manifestPath: ".forge/evidence/candidates/evidence-bundle.json" });
    assert.equal(report.status, "FAIL");
    assert.ok(report.errors.some(error => error.includes("Unexpected manifest property")));
    assert.ok(report.errors.some(error => error.includes("Unexpected artifact property")));
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
});
