import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import crypto from "node:crypto";
import { validateManifest, validateEvidenceBundle } from "../validate-lingoforge-ci.mjs";

function fixture() {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "lingo-two-site-"));
  const write = (name, content) => {
    const target = path.join(root, name);
    fs.mkdirSync(path.dirname(target), { recursive: true });
    fs.writeFileSync(target, content);
  };
  write(".forge/site-boundaries.json", JSON.stringify({
    schema_version: "1.0.0",
    site_boundary_mode: "TWO_SITE_LOCK",
    status: "PROPOSED_NOT_ACTIVE",
    active_surfaces: [
      { id: "lingo-core", domain: "thelingolegacy.com", current_worker_config: "wrangler.jsonc" },
      { id: "kottons-code", domain: "kottonscode.thelingolegacy.com", proposed_worker_config: "kottons-code/wrangler.toml", deployment_status: "NOT_CONFIGURED", data_bindings: { d1: [], durable_objects: [], shared_write_bindings: [] } }
    ],
    route_invariants: { child_surface_may_bind_apex_wildcard: false, child_surface_allowed_hostname: "kottonscode.thelingolegacy.com" }
  }, null, 2));
  write(".forge/manifest.yaml", "active_hold: G02\n");
  write(".forge/governance/gates.yaml", "gates:\n  - id: G02\n    status: HOLD\n");
  write(".forge/governance/evidence-schema.json", JSON.stringify({ properties: { commit_sha: { pattern: "^[0-9a-f]{40}$" } } }));
  write(".forge/governance/policy.rego", "canonical_runner_valid provenance_valid independent_acceptance G02_CLEARANCE_ONLY");
  write("wrangler.jsonc", JSON.stringify({ routes: [{ pattern: "thelingolegacy.com/*", zone_name: "thelingolegacy.com" }] }));
  return { root, write, cleanup: () => fs.rmSync(root, { recursive: true, force: true }) };
}

test("accepts a proposed two-surface manifest while retaining the canonical G02 hold", () => {
  const f = fixture();
  try {
    const result = validateManifest(f.root);
    assert.equal(result.site_boundary_mode, "TWO_SITE_LOCK");
    assert.equal(result.status, "PROPOSED_NOT_ACTIVE");
    assert.equal(result.production_authorized, false);
  } finally { f.cleanup(); }
});

test("rejects a Kotton's Code apex wildcard collision", () => {
  const f = fixture();
  try {
    f.write("kottons-code/wrangler.toml", 'routes = [{ pattern = "thelingolegacy.com/*" }]');
    assert.throws(() => validateManifest(f.root), /forbidden apex or parent-domain wildcard/);
  } finally { f.cleanup(); }
});

test("rejects shared D1 or Durable Object write bindings", () => {
  const f = fixture();
  try {
    const file = path.join(f.root, ".forge/site-boundaries.json");
    const data = JSON.parse(fs.readFileSync(file, "utf8"));
    data.active_surfaces[1].data_bindings.d1.push("DB");
    fs.writeFileSync(file, JSON.stringify(data));
    assert.throws(() => validateManifest(f.root), /must not have shared D1/);
  } finally { f.cleanup(); }
});

test("verifies a local-verified bundle's hashes but never grants G02 clearance", () => {
  const f = fixture();
  try {
    const artifact = Buffer.from("local test report\n");
    f.write(".forge/artifacts/report.json", artifact);
    const artifacts = [{ name: "report.json", path: ".forge/artifacts/report.json", sha256: crypto.createHash("sha256").update(artifact).digest("hex"), bytes: artifact.length }];
    const bundle = {
      gate: "G02", status: "LOCAL_DIAGNOSTIC_PASS", site_boundary_mode: "TWO_SITE_LOCK", runner_mode: "local-verified",
      generated_at: new Date().toISOString(), artifacts,
      bundle_sha256: crypto.createHash("sha256").update(JSON.stringify(artifacts)).digest("hex")
    };
    f.write(".forge/artifacts/evidence-bundle.json", JSON.stringify(bundle));
    const result = validateEvidenceBundle(f.root);
    assert.equal(result.integrity, "PASS");
    assert.equal(result.gate_admission, "NOT_ACCEPTED_LOCAL_DIAGNOSTIC_ONLY");
    assert.equal(result.g02_cleared, false);
  } finally { f.cleanup(); }
});

test("rejects tampered artifact bytes", () => {
  const f = fixture();
  try {
    f.write(".forge/artifacts/report.json", "changed");
    const artifacts = [{ name: "report.json", path: ".forge/artifacts/report.json", sha256: "0".repeat(64), bytes: 7 }];
    const bundle = {
      gate: "G02", status: "LOCAL_DIAGNOSTIC_PASS", site_boundary_mode: "TWO_SITE_LOCK", runner_mode: "local-verified",
      generated_at: new Date().toISOString(), artifacts,
      bundle_sha256: crypto.createHash("sha256").update(JSON.stringify(artifacts)).digest("hex")
    };
    f.write(".forge/artifacts/evidence-bundle.json", JSON.stringify(bundle));
    assert.throws(() => validateEvidenceBundle(f.root), /SHA-256 mismatch/);
  } finally { f.cleanup(); }
});

test("rejects a changed or ambiguous manifest hold", () => {
  const f = fixture();
  try {
    f.write(".forge/manifest.yaml", "active_hold: G03\n");
    assert.throws(() => validateManifest(f.root), /must preserve active_hold G02/);
    f.write(".forge/manifest.yaml", "active_hold: G02\nactive_hold: G03\n");
    assert.throws(() => validateManifest(f.root), /must preserve active_hold G02/);
  } finally { f.cleanup(); }
});

test("rejects a G02 policy that is not HOLD even if a later gate is HOLD", () => {
  const f = fixture();
  try {
    f.write(".forge/governance/gates.yaml", "gates:\n  - id: G02\n    status: PASS\n  - id: G03\n    status: HOLD\n");
    assert.throws(() => validateManifest(f.root), /G02 policy must remain HOLD/);
    f.write(".forge/governance/gates.yaml", "gates:\n  - id: G02\n    status: HOLD\n    status: PASS\n");
    assert.throws(() => validateManifest(f.root), /G02 policy must remain HOLD/);
  } finally { f.cleanup(); }
});

test("rejects local diagnostic evidence falsely claiming G02 PASS", () => {
  const f = fixture();
  try {
    f.write(".forge/artifacts/evidence-bundle.json", JSON.stringify({
      gate: "G02", status: "PASS", site_boundary_mode: "TWO_SITE_LOCK", runner_mode: "local-verified"
    }));
    assert.throws(() => validateEvidenceBundle(f.root), /must never label G02 as PASS/);
  } finally { f.cleanup(); }
});
