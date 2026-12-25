#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const BOUNDARY_PATH = ".forge/site-boundaries.json";
const CANONICAL_MANIFEST = ".forge/manifest.yaml";
const GATE_POLICY = ".forge/governance/gates.yaml";
const EVIDENCE_SCHEMA = ".forge/governance/evidence-schema.json";
const G02_POLICY = ".forge/governance/policy.rego";
const BUNDLE_PATH = ".forge/artifacts/evidence-bundle.json";

function fail(message) { throw new Error(message); }
function readText(root, relativePath) {
  const fullPath = path.resolve(root, relativePath);
  if (!fullPath.startsWith(root + path.sep)) fail(`Path escapes repository root: ${relativePath}`);
  if (!fs.existsSync(fullPath) || !fs.statSync(fullPath).isFile()) fail(`Required file missing: ${relativePath}`);
  return fs.readFileSync(fullPath, "utf8");
}
function readJson(root, relativePath) {
  try { return JSON.parse(readText(root, relativePath)); }
  catch (error) { fail(`Invalid JSON in ${relativePath}: ${error.message}`); }
}
// Canonical JSON is the ordinary JSON.stringify representation plus insignificant
// JSON whitespace. Reject duplicate keys (which JSON.parse alone silently drops)
// and alternate lexical encodings in these protected configuration documents.
function readCanonicalJson(root, relativePath) {
  const source = readText(root, relativePath);
  let parsed;
  try { parsed = JSON.parse(source); }
  catch (error) { fail(`Invalid JSON in ${relativePath}: ${error.message}`); }
  let compact = "";
  let inString = false;
  let escaped = false;
  for (const char of source) {
    if (inString) {
      compact += char;
      if (escaped) escaped = false;
      else if (char.charCodeAt(0) === 0x5c) escaped = true;
      else if (char === '"') inString = false;
    } else if (char === '"') {
      compact += char;
      inString = true;
    } else if (!/[ \t\r\n]/.test(char)) {
      compact += char;
    }
  }
  if (compact !== JSON.stringify(parsed)) fail(`Noncanonical or duplicate JSON keys in ${relativePath}`);
  return parsed;
}
function sameStringSet(actual, expected) {
  return Array.isArray(actual) && actual.length === expected.length &&
    actual.every(value => typeof value === "string") && new Set(actual).size === actual.length &&
    expected.every(value => actual.includes(value));
}
const REQUIRED_DEPARTMENT_EVIDENCE = {
  core: ["repo-inventory.json", "build-graph.json", "evidence-bundle.json"],
  web: ["playwright-report.json", "preview-health.json", "evidence-bundle.json"],
  mobile: ["flutter-test.json", "firebase-config-check.json", "evidence-bundle.json"],
  games: ["game-build-manifest.json", "headless-test-results.xml", "evidence-bundle.json"],
  ai: ["eval-scorecard.json", "agent-trace-audit.json", "evidence-bundle.json"],
  backend: ["openapi-diff.json", "migration-dryrun.json", "api-test-report.json", "evidence-bundle.json"],
  cicd: ["ci-startup-diagnostic.json", "sbom.cdx.json", "provenance.intoto.jsonl", "evidence-bundle.json"],
  governance: ["opa-policy-verdict.json", "g02-clearance-certificate.json", "evidence-bundle.json"]
};
const DEPARTMENT_IDS = Object.keys(REQUIRED_DEPARTMENT_EVIDENCE);
const REQUIRED_RUNNER_LABELS = ["self-hosted", "linux", "x64", "lingo-g02"];

function validateBoundaryGovernance(boundary) {
  const expected = {
    canonical_manifest: CANONICAL_MANIFEST,
    canonical_gate_policy: GATE_POLICY,
    canonical_evidence_schema: EVIDENCE_SCHEMA,
    canonical_g02_policy: G02_POLICY,
    g02_status: "HOLD",
    g03_status: "LOCKED",
    g04_status: "LOCKED",
    g05_status: "LOCKED",
    production_deployments: "BLOCKED"
  };
  const actual = boundary.governance;
  if (!actual || !sameStringSet(Object.keys(actual), Object.keys(expected)) ||
      !Object.entries(expected).every(([key, value]) => actual[key] === value)) {
    fail("Site-boundary governance must mirror canonical paths, G02 HOLD, G03–G05 LOCKED and production BLOCKED.");
  }
}

function sha256(bytes) { return crypto.createHash("sha256").update(bytes).digest("hex"); }

// The protected configurations intentionally use a small canonical YAML subset.
// This is NOT a permissive YAML parser. It supports only the current two-space
// block maps/sequences, plain scalars, and inline maps/arrays. Unreviewed YAML
// syntax (quotes, block scalars, aliases, tags, documents, etc.) is an error,
// and every mapping key must be unique. Never interpret arbitrary text as a gate.
function parseCanonicalPolicyYaml(source, filename) {
  const invalid = (line, reason) => fail(`Invalid canonical YAML in ${filename} at line ${line}: ${reason}`);
  const keyPattern = /^([A-Za-z_][A-Za-z0-9_-]*):(?: +(.*))?$/;
  const tokens = [];
  for (const [index, raw] of source.split(/\r?\n/).entries()) {
    if (!raw.trim() || /^ *#/.test(raw)) continue;
    const text = raw.replace(/ +#.*$/, "").trimEnd();
    if (/[^\x20-\x7e]/.test(text)) invalid(index + 1, "only plain ASCII content and space indentation are supported");
    const indent = text.match(/^ */)[0].length;
    if (indent % 2) invalid(index + 1, "indentation must use two-space levels");
    tokens.push({ indent, text: text.slice(indent), line: index + 1 });
  }
  const newMap = () => Object.create(null);
  const insert = (obj, key, value, line) => {
    if (Object.hasOwn(obj, key)) invalid(line, `duplicate mapping key ${key}`);
    obj[key] = value;
  };
  function flowParts(text, line) {
    if (!text.trim()) return [];
    const result = [];
    const stack = [];
    let start = 0;
    for (let i = 0; i < text.length; i++) {
      const c = text[i];
      if (c === "[" || c === "{") stack.push(c === "[" ? "]" : "}");
      else if (c === "]" || c === "}") {
        if (stack.pop() !== c) invalid(line, "unbalanced flow collection");
      } else if (c === "," && !stack.length) {
        result.push(text.slice(start, i).trim());
        start = i + 1;
      }
    }
    if (stack.length) invalid(line, "unbalanced flow collection");
    result.push(text.slice(start).trim());
    if (result.some(part => !part)) invalid(line, "empty flow item");
    return result;
  }
  function inline(text, line) {
    if (text.startsWith("[") && text.endsWith("]")) {
      return flowParts(text.slice(1, -1), line).map(part => inline(part, line));
    }
    if (text.startsWith("{") && text.endsWith("}")) {
      const obj = newMap();
      for (const part of flowParts(text.slice(1, -1), line)) {
        const match = part.match(keyPattern);
        if (!match?.[2]) invalid(line, "flow maps require plain keys and explicit values");
        insert(obj, match[1], inline(match[2], line), line);
      }
      return obj;
    }
    // Reject all special YAML indicator characters rather than attempting to
    // implement quoting, multiline, implicit indirection, or document semantics.
    if (!/^[A-Za-z0-9_][A-Za-z0-9_ .;()/-]*$/.test(text)) invalid(line, "unsupported plain scalar or YAML syntax");
    if (text === "true") return true;
    if (text === "false") return false;
    if (/^\d+$/.test(text)) {
      if (!/^(?:0|[1-9]\d*)$/.test(text) || !Number.isSafeInteger(Number(text))) invalid(line, "noncanonical integer");
      return Number(text);
    }
    if (/^(?:null|true|false|yes|no|on|off|y|n)$/i.test(text)) invalid(line, "ambiguous implicit scalar");
    return text;
  }
  let cursor = 0;
  function entry(obj, text, line, indent) {
    const match = text.match(keyPattern);
    if (!match) invalid(line, "expected a plain mapping key");
    const [, key, scalar] = match;
    if (Object.hasOwn(obj, key)) invalid(line, `duplicate mapping key ${key}`);
    if (scalar !== undefined && scalar !== "") {
      insert(obj, key, inline(scalar, line), line);
    } else {
      if (tokens[cursor]?.indent !== indent + 2) invalid(line, "expected a nonempty nested value");
      insert(obj, key, block(indent + 2), line);
    }
  }
  function block(indent) {
    const first = tokens[cursor];
    if (!first || first.indent !== indent) invalid(first?.line ?? 1, "unexpected indentation");
    if (first.text.startsWith("- ")) {
      const list = [];
      while (tokens[cursor]?.indent === indent) {
        const token = tokens[cursor++];
        if (!token.text.startsWith("- ")) invalid(token.line, "cannot mix block mappings and sequences");
        const value = token.text.slice(2);
        if (keyPattern.test(value)) {
          const obj = newMap();
          entry(obj, value, token.line, indent + 2);
          while (tokens[cursor]?.indent === indent + 2) {
            const next = tokens[cursor++];
            entry(obj, next.text, next.line, next.indent);
          }
          list.push(obj);
        } else {
          list.push(inline(value, token.line));
        }
      }
      return list;
    }
    const obj = newMap();
    while (tokens[cursor]?.indent === indent) {
      const token = tokens[cursor++];
      entry(obj, token.text, token.line, token.indent);
    }
    return obj;
  }
  const result = block(0);
  if (cursor !== tokens.length || Array.isArray(result)) {
    invalid(tokens[cursor]?.line ?? 1, "expected one complete top-level mapping");
  }
  return result;
}

function validateCanonicalGateStructure(canonical, policy) {
  const gateIds = ["G01", "G02", "G03", "G04", "G05"];
  const gateStatuses = { G01: "BASELINE_REVIEW_REQUIRED", G02: "HOLD", G03: "LOCKED", G04: "LOCKED", G05: "LOCKED" };
  const exactGateIds = (ids) => Array.isArray(ids) &&
    ids.length === gateIds.length && gateIds.every((id, i) => ids[i] === id);
  if (canonical.apiVersion !== "forge.lingolegacy.io/v1alpha1" || canonical.kind !== "ForgeControlPlane" || canonical.metadata?.active_hold !== "G02") {
    fail("Canonical Forge manifest must preserve metadata.active_hold G02.");
  }
  const governance = canonical.governance;
  if (canonical.metadata?.mode !== "PROTECTED_BUILD_AND_RECOVERY" ||
      governance?.production_deployments !== "BLOCKED" ||
      governance?.require_inspectable_evidence !== true ||
      canonical.runner_policy?.hosted_baseline_is_g02_evidence !== false ||
      !exactGateIds(governance?.gate_sequence)) {
    fail("Canonical Forge manifest must preserve protected build, evidence and production holds.");
  }
  if (canonical.runner_policy?.g02_expected_name !== "lingo-legacy-g02" ||
      !sameStringSet(canonical.runner_policy?.g02_required_labels, REQUIRED_RUNNER_LABELS)) {
    fail("Canonical Forge manifest must retain exact G02 runner name and required labels.");
  }
  const departments = canonical.departments;
  if (!departments || !sameStringSet(Object.keys(departments), DEPARTMENT_IDS) ||
      !DEPARTMENT_IDS.every(id => sameStringSet(departments[id]?.required_evidence, REQUIRED_DEPARTMENT_EVIDENCE[id]))) {
    fail("Canonical Forge manifest must retain all eight evidence-producing departments and their required artifacts.");
  }
  if (canonical.organizational_departments?.registry !== "docs/LINGO-FORGE/DEPARTMENTS.md" ||
      canonical.organizational_departments?.count !== 15) {
    fail("Canonical Forge manifest must preserve the 15-department organizational registry.");
  }
  if (!governance.gates || !exactGateIds(Object.keys(governance.gates)) ||
      !gateIds.every(id => governance.gates[id]?.status === gateStatuses[id])) {
    fail("Canonical Forge manifest must preserve G02 HOLD and downstream gate locks.");
  }
  if (policy.apiVersion !== "forge.lingolegacy.io/v1alpha1" || policy.kind !== "GatePolicy" || policy.mode !== "PROTECTED_BUILD_AND_RECOVERY" ||
      policy.default_decision !== "BLOCK" || !Array.isArray(policy.gates)) {
    fail("Canonical G02 policy must remain HOLD in protected mode.");
  }
  const policyIds = policy.gates.map(gate => gate?.id);
  if (!exactGateIds(policyIds) ||
      !policy.gates.every(gate => gate?.status === gateStatuses[gate.id])) {
    fail("Canonical G02 policy must remain HOLD with exactly one gate entry per required gate and downstream locks.");
  }
  const requiredByGate = {
    G01: ["exact_source_sha", "dependency_inventory", "lockfile_review", "branch_policy_review"],
    G02: [
      "three_consecutive_clean_bootstrap_runs", "exact_commit_and_run_correlation",
      "canonical_g02_runner_assignment", "numeric_job_id_and_instantiated_steps",
      "successful_g02_sentinel", "retrievable_job_logs", "downloadable_artifact_and_sha256",
      "signed_provenance_independently_verified", "all_eight_department_evidence_bundles",
      "zero_unresolved_critical_or_high_findings", "independent_reviewer_acceptance"
    ],
    G03: ["G02_ACCEPTED", "integration_matrix", "independent_qa_acceptance"],
    G04: ["threat_model", "access_review", "vulnerability_report", "privacy_review"],
    G05: ["G03_ACCEPTED", "G04_ACCEPTED", "release_packet", "rollback_proof", "explicit_human_authorization"]
  };
  for (const gate of policy.gates) {
    if (!sameStringSet(gate.requires, requiredByGate[gate.id])) {
      fail(`Canonical ${gate.id} policy must preserve exact evidence and release prerequisites.`);
    }
  }
  if (!sameStringSet(policy.gates[1].forbidden_transitions, ["G02_TO_G03_WITHOUT_HUMAN_ACCEPTANCE"])) {
    fail("Canonical G02 policy must forbid transition without human acceptance.");
  }
  if (policy.production?.deploy_allowed !== false ||
      policy.production?.require_environment_approval !== true ||
      policy.production?.require_explicit_human_authorization !== true) {
    fail("Canonical gate policy must keep production blocked and require independent approvals.");
  }
}

export function validateManifest(root = ROOT) {
  const manifest = readCanonicalJson(root, BOUNDARY_PATH);
  if (manifest.schema_version !== "1.0.0") fail("Unsupported site-boundary schema_version.");
  if (manifest.site_boundary_mode !== "TWO_SITE_LOCK") fail("site_boundary_mode must be TWO_SITE_LOCK.");
  validateBoundaryGovernance(manifest);
  if (manifest.status !== "PROPOSED_NOT_ACTIVE" && manifest.status !== "ACTIVE") fail("Boundary status must be PROPOSED_NOT_ACTIVE or ACTIVE.");
  if (!Array.isArray(manifest.active_surfaces) || manifest.active_surfaces.length !== 2) fail("Exactly two active_surfaces entries are required.");
  const [core, kotton] = manifest.active_surfaces;
  if (core?.id !== "lingo-core" || core.domain !== "thelingolegacy.com") fail("Surface A must be lingo-core at thelingolegacy.com.");
  if (kotton?.id !== "kottons-code" || kotton.domain !== "kottonscode.thelingolegacy.com") fail("Surface B must be kottons-code at kottonscode.thelingolegacy.com.");
  if (core.current_worker_config !== "wrangler.jsonc") fail("Surface A must reference the repository's current wrangler.jsonc pending reviewed migration.");
  if (kotton.proposed_worker_config !== "kottons-code/wrangler.toml") fail("Surface B proposed config path is inconsistent.");
  if (manifest.status === "PROPOSED_NOT_ACTIVE" && kotton.deployment_status !== "NOT_CONFIGURED") fail("A proposed, inactive boundary cannot claim the child deployment is configured.");
  if (manifest.status === "ACTIVE" && kotton.deployment_status !== "VERIFIED_ACTIVE") fail("An ACTIVE boundary requires VERIFIED_ACTIVE child deployment evidence.");
  if (!Array.isArray(kotton.data_bindings?.d1) || !Array.isArray(kotton.data_bindings?.durable_objects) || !Array.isArray(kotton.data_bindings?.shared_write_bindings)) fail("Kotton's Code must declare empty D1, Durable Object, and shared-write binding arrays.");
  if (kotton.data_bindings.d1.length || kotton.data_bindings.durable_objects.length || kotton.data_bindings.shared_write_bindings.length) fail("Kotton's Code must not have shared D1, Durable Object, or shared-write bindings.");
  if (manifest.route_invariants?.child_surface_may_bind_apex_wildcard !== false) fail("Child surface apex wildcard binding must be explicitly forbidden.");
  if (manifest.route_invariants?.child_surface_allowed_hostname !== kotton.domain) fail("Child route hostname must match the Kotton's Code domain.");
  const requiredPaths = [CANONICAL_MANIFEST, GATE_POLICY, EVIDENCE_SCHEMA, G02_POLICY, core.current_worker_config];
  for (const item of requiredPaths) readText(root, item);
  validateCanonicalGateStructure(
    parseCanonicalPolicyYaml(readText(root, CANONICAL_MANIFEST), CANONICAL_MANIFEST),
    parseCanonicalPolicyYaml(readText(root, GATE_POLICY), GATE_POLICY)
  );
  const evidenceSchema = readCanonicalJson(root, EVIDENCE_SCHEMA);
  const canonical = readText(root, CANONICAL_MANIFEST);
  if (!/active_hold:\s*G02/.test(canonical)) fail("Canonical Forge manifest must preserve active_hold G02.");
  const gatePolicy = readText(root, GATE_POLICY);
  if (!/id:\s*G02[\s\S]*?status:\s*HOLD/.test(gatePolicy)) fail("Canonical G02 policy must remain HOLD.");
  const evidenceSchema = readJson(root, EVIDENCE_SCHEMA);
  if (evidenceSchema.properties?.commit_sha?.pattern !== "^[0-9a-f]{40}$") fail("Canonical evidence schema must require a full lowercase commit SHA.");
  if (!sameStringSet(evidenceSchema.properties?.department?.enum, DEPARTMENT_IDS)) fail("Canonical evidence schema must retain all eight department IDs.");
  const g02Policy = readText(root, G02_POLICY);
  for (const marker of ["canonical_runner_valid", "provenance_valid", "independent_acceptance", "G02_CLEARANCE_ONLY"]) {
    if (!g02Policy.includes(marker)) fail(`Canonical G02 policy missing invariant: ${marker}`);
  }
  const primaryConfig = readJson(root, core.current_worker_config);
  const primaryRoutes = Array.isArray(primaryConfig.routes) ? primaryConfig.routes : [];
  if (!primaryRoutes.some(route => route.pattern === "thelingolegacy.com/*" && route.zone_name === "thelingolegacy.com")) {
    fail("Current primary Wrangler config no longer declares the expected apex route; reconcile the boundary register.");
  }
  const kottonConfigPath = path.resolve(root, kotton.proposed_worker_config);
  if (fs.existsSync(kottonConfigPath)) {
    const childText = fs.readFileSync(kottonConfigPath, "utf8");
    const patterns = [...childText.matchAll(/pattern\s*=\s*["']([^"']+)["']/g)].map(match => match[1]);
    if (patterns.some(pattern => pattern === "thelingolegacy.com/*" || pattern === "*.thelingolegacy.com/*")) fail("Kotton child config contains a forbidden apex or parent-domain wildcard.");
    if (!patterns.includes(kotton.domain + "/*")) fail("Kotton child config must bind its assigned hostname.");
    if (patterns.some(pattern => pattern !== kotton.domain + "/*")) fail("Kotton child config contains an unapproved route.");
  } else if (manifest.status === "ACTIVE") {
    fail("An ACTIVE boundary requires the child Wrangler config to exist.");
  }
  return {
    status: manifest.status,
    site_boundary_mode: manifest.site_boundary_mode,
    surfaces: manifest.active_surfaces.map(surface => ({ id: surface.id, domain: surface.domain, deployment_status: surface.deployment_status })),
    canonical_gates_preserved: true,
    validation_scope: "STATIC_CANONICAL_CONTRACT_ONLY",
    g02_cleared: false,
    production_authorized: false
  };
}

export function validateEvidenceBundle(root = ROOT, now = Date.now()) {
  const bundle = readJson(root, BUNDLE_PATH);
  if (bundle.gate !== "G02") fail("Evidence bundle must identify gate G02.");
  if (bundle.site_boundary_mode !== "TWO_SITE_LOCK") fail("Evidence bundle site_boundary_mode must be TWO_SITE_LOCK.");
  if (!["local-verified", "ci-runner", "lingoforge-runner"].includes(bundle.runner_mode)) fail("Unsupported or missing runner_mode.");
  if (bundle.runner_mode === "local-verified" && bundle.status !== "LOCAL_DIAGNOSTIC_PASS") fail("local-verified evidence must use LOCAL_DIAGNOSTIC_PASS; it must never label G02 as PASS.");
  if (bundle.runner_mode !== "local-verified" && bundle.status !== "PASS") fail("Non-local G02 evidence must report PASS before provenance review.");
  if (!Array.isArray(bundle.artifacts) || bundle.artifacts.length === 0) fail("Evidence bundle has no artifacts.");
  const generatedAt = Date.parse(bundle.generated_at || "");
  const ageMs = now - generatedAt;
  const maxAgeHours = Number(process.env.G02_MAX_BUNDLE_AGE_HOURS || 72);
  if (!Number.isFinite(maxAgeHours) || maxAgeHours <= 0) fail("G02_MAX_BUNDLE_AGE_HOURS must be a positive number.");
  if (!Number.isFinite(generatedAt) || ageMs < 0 || ageMs > maxAgeHours * 3600000) fail("Evidence bundle timestamp is invalid, future-dated, or stale.");
  const expectedDigest = sha256(Buffer.from(JSON.stringify(bundle.artifacts), "utf8"));
  if (bundle.bundle_sha256 !== expectedDigest) fail("bundle_sha256 integrity check failed.");
  for (const artifact of bundle.artifacts) {
    if (!artifact || typeof artifact.path !== "string" || !/^[0-9a-f]{64}$/.test(artifact.sha256 || "")) fail("Artifact entry is malformed.");
    const relative = artifact.path;
    if (path.isAbsolute(relative) || relative.split(/[\\/]/).includes("..")) fail(`Unsafe artifact path: ${relative}`);
    const artifactPath = path.resolve(root, relative);
    if (!artifactPath.startsWith(path.resolve(root) + path.sep)) fail("Artifact path escapes repository root: " + relative);
    const rootReal = fs.realpathSync(root);
    const artifactReal = fs.realpathSync(artifactPath);
    if (!artifactReal.startsWith(rootReal + path.sep)) fail("Artifact symlink escapes repository root: " + relative);
    const bytes = fs.readFileSync(artifactReal);
    if (sha256(bytes) !== artifact.sha256) fail(`SHA-256 mismatch for artifact: ${relative}`);
    if (artifact.bytes !== undefined && artifact.bytes !== bytes.length) fail(`Byte-count mismatch for artifact: ${relative}`);
  }
  const localOnly = bundle.runner_mode === "local-verified";
  return {
    integrity: "PASS",
    runner_mode: bundle.runner_mode,
    artifact_count: bundle.artifacts.length,
    bundle_sha256: bundle.bundle_sha256,
    gate_admission: localOnly ? "NOT_ACCEPTED_LOCAL_DIAGNOSTIC_ONLY" : "NOT_ACCEPTED_REQUIRES_INDEPENDENT_PROVENANCE_REVIEW",
    g02_cleared: false
  };
}

function usage() {
  console.error("Usage: node scripts/validate-lingoforge-ci.mjs --manifest-only | --strict-artifacts");
  process.exitCode = 2;
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {

const isMain = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  try {
    const mode = process.argv[2];
    if (mode === "--manifest-only") {
      const result = validateManifest();
      console.log("[BOUNDARY][PASS] " + JSON.stringify(result));
    } else if (mode === "--strict-artifacts") {
      const result = validateManifest();
      const evidence = validateEvidenceBundle();
      console.log("[ARTIFACTS][INTEGRITY-PASS] " + JSON.stringify({ boundary: result, evidence }));
      console.log("[G02][HOLD] Integrity verification is not runner admission, signature verification, or independent acceptance.");
    } else {
      usage();
    }
  } catch (error) {
    console.error("[VALIDATION][FAIL] " + error.message);
    process.exitCode = 1;
  }
}
