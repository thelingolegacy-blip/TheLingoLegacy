import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import crypto from "node:crypto";
import { validateManifest, validateEvidenceBundle } from "../validate-lingoforge-ci.mjs";

// Use the real, reviewed canonical document shape, not a text-only fixture.
const canonicalManifest = fs.readFileSync(new URL("../../.forge/manifest.yaml", import.meta.url), "utf8");
const canonicalPolicy = fs.readFileSync(new URL("../../.forge/governance/gates.yaml", import.meta.url), "utf8");
const canonicalBoundary = JSON.parse(fs.readFileSync(new URL("../../.forge/site-boundaries.json", import.meta.url), "utf8"));
const canonicalEvidenceSchema = fs.readFileSync(new URL("../../.forge/governance/evidence-schema.json", import.meta.url), "utf8");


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
    route_invariants: { child_surface_may_bind_apex_wildcard: false, child_surface_allowed_hostname: "kottonscode.thelingolegacy.com" },
    governance: { ...canonicalBoundary.governance }
  }, null, 2));
  write(".forge/manifest.yaml", canonicalManifest);
  write(".forge/governance/gates.yaml", canonicalPolicy);
  write(".forge/governance/evidence-schema.json", canonicalEvidenceSchema);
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
    assert.equal(result.validation_scope, "STATIC_CANONICAL_CONTRACT_ONLY");
    assert.equal(result.g02_cleared, false);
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

test("rejects a changed or ambiguously duplicated manifest hold", () => {
  const f = fixture();
  try {
    f.write(".forge/manifest.yaml", canonicalManifest.replace("active_hold: G02", "active_hold: G03"));
    assert.throws(() => validateManifest(f.root), /must preserve metadata\.active_hold G02/);
    f.write(".forge/manifest.yaml", canonicalManifest.replace("active_hold: G02", "active_hold: G02\n  active_hold: G03"));
    assert.throws(() => validateManifest(f.root), /duplicate mapping key active_hold/);
  } finally { f.cleanup(); }
});

test("rejects a G02 policy that is not HOLD even if a later gate is HOLD", () => {
  const f = fixture();
  try {
    const changed = canonicalPolicy.replace("status: HOLD", "status: PASS").replace("status: LOCKED", "status: HOLD");
    f.write(".forge/governance/gates.yaml", changed);
    assert.throws(() => validateManifest(f.root), /G02 policy must remain HOLD/);
    f.write(".forge/governance/gates.yaml", canonicalPolicy.replace("status: HOLD", "status: HOLD\n    status: PASS"));
    assert.throws(() => validateManifest(f.root), /duplicate mapping key status/);
  } finally { f.cleanup(); }
});

test("rejects valid-YAML quoted changed manifest key with decoy in literal scalar (review finding)", () => {
  const f = fixture();
  try {
    const bypass = canonicalManifest.replace("active_hold: G02", '"active_hold": G03') +
      "\nexample: |\n  active_hold: G02\n";
    f.write(".forge/manifest.yaml", bypass);
    assert.throws(() => validateManifest(f.root), /Invalid canonical YAML/);
  } finally { f.cleanup(); }
});

test("rejects valid-YAML quoted G02 identifier with decoy in literal scalar (review finding)", () => {
  const f = fixture();
  try {
    const bypass = canonicalPolicy.replace("id: G02", 'id: "G02"').replace("status: HOLD", "status: PASS") +
      "\nexample: |\n  - id: G02\n    status: HOLD\n";
    f.write(".forge/governance/gates.yaml", bypass);
    assert.throws(() => validateManifest(f.root), /Invalid canonical YAML/);
  } finally { f.cleanup(); }
});

test("rejects real hold changes despite valid decoy mappings in other branches", () => {
  const f = fixture();
  try {
    const decoyManifest = canonicalManifest.replace("active_hold: G02", "active_hold: G03") +
      "\nexample:\n  active_hold: G02\n";
    f.write(".forge/manifest.yaml", decoyManifest);
    assert.throws(() => validateManifest(f.root), /must preserve metadata\.active_hold G02/);
    f.write(".forge/manifest.yaml", canonicalManifest);
    const decoyPolicy = canonicalPolicy.replace("status: HOLD", "status: PASS") +
      "\nexample:\n  - id: G02\n    status: HOLD\n";
    f.write(".forge/governance/gates.yaml", decoyPolicy);
    assert.throws(() => validateManifest(f.root), /G02 policy must remain HOLD/);
  } finally { f.cleanup(); }
});

test("fails closed for unsupported canonical YAML features rather than searching text", () => {
  const f = fixture();
  try {
    for (const extra of [
      "\nexample: |\n  active_hold: G02\n",
      "\nexample: >\n  active_hold: G02\n",
      "\nexample: &example value\n",
      "\nexample: *example\n",
      "\nexample: !!str G02\n",
      "\n---\nextra: value\n",
      "\nexample:\n\tactive_hold: G02\n",
      "\nexample:\n active_hold: G02\n"
    ]) {
      f.write(".forge/manifest.yaml", canonicalManifest + extra);
      assert.throws(() => validateManifest(f.root), /Invalid canonical YAML/, extra);
    }
  } finally { f.cleanup(); }
});

test("rejects duplicate keys and duplicate gate IDs across map and sequence formats", () => {
  const f = fixture();
  try {
    f.write(".forge/manifest.yaml", canonicalManifest.replace("status: HOLD}", "status: HOLD, status: PASS}"));
    assert.throws(() => validateManifest(f.root), /duplicate mapping key status/);
    f.write(".forge/manifest.yaml", canonicalManifest + "\nmetadata:\n  active_hold: G02\n");
    assert.throws(() => validateManifest(f.root), /duplicate mapping key metadata/);
    f.write(".forge/manifest.yaml", canonicalManifest.replace("active_hold: G02", 'active_hold: G02\n  "active_hold": G03'));
    assert.throws(() => validateManifest(f.root), /Invalid canonical YAML/);
    f.write(".forge/manifest.yaml", canonicalManifest);
    f.write(".forge/governance/gates.yaml", canonicalPolicy.replace("id: G03", "id: G02"));
    assert.throws(() => validateManifest(f.root), /exactly one gate entry/);
  } finally { f.cleanup(); }
});

test("checks actual manifest and policy production fences and downstream locks", () => {
  const f = fixture();
  try {
    for (const [before, after] of [
      ["production_deployments: BLOCKED", "production_deployments: ALLOWED"],
      ["require_inspectable_evidence: true", "require_inspectable_evidence: false"],
      ["hosted_baseline_is_g02_evidence: false", "hosted_baseline_is_g02_evidence: true"],
      ["status: LOCKED", "status: PASS"]
    ]) {
      f.write(".forge/manifest.yaml", canonicalManifest.replace(before, after));
      assert.throws(() => validateManifest(f.root), /preserve protected build|preserve G02 HOLD/, before);
    }
    f.write(".forge/manifest.yaml", canonicalManifest);
    for (const [before, after] of [
      ["default_decision: BLOCK", "default_decision: ALLOW"],
      ["status: LOCKED", "status: PASS"],
      ["deploy_allowed: false", "deploy_allowed: true"],
      ["require_environment_approval: true", "require_environment_approval: false"],
      ["require_explicit_human_authorization: true", "require_explicit_human_authorization: false"]
    ]) {
      f.write(".forge/governance/gates.yaml", canonicalPolicy.replace(before, after));
      assert.throws(() => validateManifest(f.root), /G02 policy must remain HOLD|keep production blocked/, before);
    }
  } finally { f.cleanup(); }
});

test("blocks removal of independent evidence or human-release prerequisites", () => {
  const f = fixture();
  try {
    for (const [before, after] of [
      ["signed_provenance_independently_verified", "provenance_unchecked"],
      ["independent_reviewer_acceptance", "self_approval"],
      ["G02_TO_G03_WITHOUT_HUMAN_ACCEPTANCE", "UNRELATED_TRANSITION"],
      ["explicit_human_authorization]", "automatic_authorization]"]
    ]) {
      f.write(".forge/governance/gates.yaml", canonicalPolicy.replace(before, after));
      assert.throws(() => validateManifest(f.root), /preserve exact evidence and release prerequisites|forbid transition without human acceptance/, before);
    }
  } finally { f.cleanup(); }
});

test("rejects a changed canonical G02 runner name (peer finding)", () => {
  const f = fixture();
  try {
    f.write(".forge/manifest.yaml", canonicalManifest.replace("g02_expected_name: lingo-legacy-g02", "g02_expected_name: other-runner"));
    assert.throws(() => validateManifest(f.root), /exact G02 runner name and required labels/);
  } finally { f.cleanup(); }
});

test("rejects reduced, substituted, duplicate or extra G02 labels (peer finding)", () => {
  const f = fixture();
  try {
    for (const replacement of [
      "[self-hosted, linux, x64]",
      "[self-hosted, linux, x64, other-runner]",
      "[self-hosted, linux, x64, x64]",
      "[self-hosted, linux, x64, lingo-g02, extra]"
    ]) {
      f.write(".forge/manifest.yaml", canonicalManifest.replace("[self-hosted, linux, x64, lingo-g02]", replacement));
      assert.throws(() => validateManifest(f.root), /exact G02 runner name and required labels/, replacement);
    }
  } finally { f.cleanup(); }
});

test("rejects removal of G02_ACCEPTED from G03 prerequisites (peer finding)", () => {
  const f = fixture();
  try {
    f.write(".forge/governance/gates.yaml", canonicalPolicy.replace("G02_ACCEPTED, ", ""));
    assert.throws(() => validateManifest(f.root), /G03 policy must preserve exact evidence and release prerequisites/);
  } finally { f.cleanup(); }
});

test("rejects removal of privacy_review from G04 prerequisites (peer finding)", () => {
  const f = fixture();
  try {
    f.write(".forge/governance/gates.yaml", canonicalPolicy.replace(", privacy_review]", "]"));
    assert.throws(() => validateManifest(f.root), /G04 policy must preserve exact evidence and release prerequisites/);
  } finally { f.cleanup(); }
});

test("rejects deletion of governance evidence department and its required artifact (peer finding)", () => {
  const f = fixture();
  try {
    const deleted = canonicalManifest.split("\n").filter(line => !line.startsWith("  governance: {")).join("\n");
    f.write(".forge/manifest.yaml", deleted);
    assert.throws(() => validateManifest(f.root), /all eight evidence-producing departments and their required artifacts/);
    f.write(".forge/manifest.yaml", canonicalManifest.replace("g02-clearance-certificate.json, ", ""));
    assert.throws(() => validateManifest(f.root), /all eight evidence-producing departments and their required artifacts/);
    f.write(".forge/manifest.yaml", canonicalManifest.replace("count: 15", "count: 8"));
    assert.throws(() => validateManifest(f.root), /15-department organizational registry/);
    f.write(".forge/manifest.yaml", canonicalManifest);
    const schema = JSON.parse(canonicalEvidenceSchema);
    schema.properties.department.enum = schema.properties.department.enum.filter(id => id !== "governance");
    f.write(".forge/governance/evidence-schema.json", JSON.stringify(schema));
    assert.throws(() => validateManifest(f.root), /all eight department IDs/);
  } finally { f.cleanup(); }
});

test("rejects site-boundary JSON G02 PASS and mismatched canonical governance references (peer finding)", () => {
  const f = fixture();
  try {
    for (const [key, value] of [
      ["g02_status", "PASS"], ["g03_status", "PASS"], ["g04_status", "PASS"], ["g05_status", "PASS"],
      ["production_deployments", "ALLOWED"], ["canonical_gate_policy", ".forge/unreviewed-policy.yaml"]
    ]) {
      const changed = { ...canonicalBoundary, governance: { ...canonicalBoundary.governance, [key]: value } };
      f.write(".forge/site-boundaries.json", JSON.stringify(changed, null, 2));
      assert.throws(() => validateManifest(f.root), /Site-boundary governance must mirror canonical paths/, key);
    }
    const changed = { ...canonicalBoundary };
    delete changed.governance;
    f.write(".forge/site-boundaries.json", JSON.stringify(changed, null, 2));
    assert.throws(() => validateManifest(f.root), /Site-boundary governance must mirror canonical paths/);
  } finally { f.cleanup(); }
});

test("rejects duplicate JSON governance keys even when JSON.parse would hide the earlier PASS", () => {
  const f = fixture();
  try {
    const duplicated = JSON.stringify(canonicalBoundary, null, 2)
      .replace('"g02_status": "HOLD"', '"g02_status": "PASS",\n    "g02_status": "HOLD"');
    assert.equal(JSON.parse(duplicated).governance.g02_status, "HOLD");
    f.write(".forge/site-boundaries.json", duplicated);
    assert.throws(() => validateManifest(f.root), /Noncanonical or duplicate JSON keys/);
  } finally { f.cleanup(); }
});

test("rejects removal of G01 lockfile review prerequisite and changes to G05 authorization", () => {
  const f = fixture();
  try {
    f.write(".forge/governance/gates.yaml", canonicalPolicy.replace("lockfile_review, ", ""));
    assert.throws(() => validateManifest(f.root), /G01 policy must preserve exact evidence and release prerequisites/);
    f.write(".forge/governance/gates.yaml", canonicalPolicy.replace("explicit_human_authorization]", "automatic_authorization]"));
    assert.throws(() => validateManifest(f.root), /G05 policy must preserve exact evidence and release prerequisites/);
  } finally { f.cleanup(); }
});

test("canonical line comments do not alter actual gate semantics", () => {
  const f = fixture();
  try {
    f.write(".forge/manifest.yaml", canonicalManifest.replace("active_hold: G02", "active_hold: G02  # protected") +
      "\n# active_hold: G03\n");
    f.write(".forge/governance/gates.yaml", canonicalPolicy.replace("status: HOLD", "status: HOLD # protected") +
      "\n# - id: G02\n#   status: PASS\n");
    const result = validateManifest(f.root);
    assert.equal(result.canonical_gates_preserved, true);
    assert.equal(result.production_authorized, false);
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
