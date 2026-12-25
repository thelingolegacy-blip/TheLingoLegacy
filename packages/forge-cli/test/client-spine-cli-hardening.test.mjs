import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const SOURCE_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");
const CLI_SOURCE = path.join(SOURCE_ROOT, "packages/forge-cli/bin/forge.mjs");
const LIB_SOURCE = path.join(SOURCE_ROOT, "packages/forge-cli/lib");

function fixture() {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "lingo-forge-cli-hardening-"));
  const bin = path.join(root, "packages/forge-cli/bin");
  const lib = path.join(root, "packages/forge-cli/lib");
  fs.mkdirSync(bin, { recursive: true });
  fs.mkdirSync(lib, { recursive: true });
  fs.copyFileSync(CLI_SOURCE, path.join(bin, "forge.mjs"));
  fs.cpSync(LIB_SOURCE, lib, { recursive: true });
  fs.mkdirSync(path.join(root, ".forge/governance"), { recursive: true });
  fs.writeFileSync(path.join(root, ".forge/governance/evidence-schema.json"), JSON.stringify({ type: "object" }));
  fs.mkdirSync(path.join(root, ".forge/artifacts"), { recursive: true });
  for (const dept of ["core", "web", "mobile", "games", "ai", "backend", "cicd", "governance"]) {
    fs.mkdirSync(path.join(root, ".forge/artifacts", dept), { recursive: true });
  }
  return root;
}

function run(root, artifactsDir = ".forge/artifacts") {
  return spawnSync(process.execPath, [
    path.join(root, "packages/forge-cli/bin/forge.mjs"),
    "verify",
    "--artifacts-dir",
    artifactsDir
  ], { cwd: root, encoding: "utf8" });
}

test("verify rejects artifact directories outside the repository", () => {
  const root = fixture();
  const outside = fs.mkdtempSync(path.join(os.tmpdir(), "lingo-forge-outside-"));
  try {
    const result = run(root, outside);
    assert.notEqual(result.status, 0);
    assert.match(result.stderr + result.stdout, /BLOCKED|repository root/i);
    assert.deepEqual(fs.readdirSync(outside), []);
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
    fs.rmSync(outside, { recursive: true, force: true });
  }
});

test("verify rejects symlinked department paths", () => {
  const root = fixture();
  const outside = fs.mkdtempSync(path.join(os.tmpdir(), "lingo-forge-symlink-target-"));
  try {
    fs.rmSync(path.join(root, ".forge/artifacts/core"), { recursive: true, force: true });
    fs.symlinkSync(outside, path.join(root, ".forge/artifacts/core"), "dir");
    const result = run(root);
    assert.notEqual(result.status, 0);
    const reports = fs.readdirSync(path.join(root, ".forge/artifacts"))
      .filter(name => name.startsWith("forge-verification-report-"));
    assert.equal(reports.length, 1);
    const report = JSON.parse(fs.readFileSync(path.join(root, ".forge/artifacts", reports[0]), "utf8"));
    assert.ok(report.invalid_evidence.some(item => /symlink|unsafe path/i.test(item)));
    assert.deepEqual(fs.readdirSync(outside), []);
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
    fs.rmSync(outside, { recursive: true, force: true });
  }
});

test("verification reports use unique immutable filenames", () => {
  const root = fixture();
  try {
    const first = run(root);
    const second = run(root);
    assert.notEqual(first.status, 0);
    assert.notEqual(second.status, 0);
    const reports = fs.readdirSync(path.join(root, ".forge/artifacts"))
      .filter(name => name.startsWith("forge-verification-report-"));
    assert.equal(reports.length, 2);
    const contents = reports.map(name => fs.readFileSync(path.join(root, ".forge/artifacts", name), "utf8"));
    assert.notEqual(contents[0], contents[1]);
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
});
