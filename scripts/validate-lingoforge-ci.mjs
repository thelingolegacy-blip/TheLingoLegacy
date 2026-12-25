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
function sha256(bytes) { return crypto.createHash("sha256").update(bytes).digest("hex"); }

export function validateManifest(root = ROOT) {
  const manifest = readJson(root, BOUNDARY_PATH);
  if (manifest.schema_version !== "1.0.0") fail("Unsupported site-boundary schema_version.");
  if (manifest.site_boundary_mode !== "TWO_SITE_LOCK") fail("site_boundary_mode must be TWO_SITE_LOCK.");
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
  const canonical = readText(root, CANONICAL_MANIFEST);
  const activeHolds = [...canonical.matchAll(/^[ \t]*active_hold:[ \t]*([^\r\n]*)$/gm)];
  if (activeHolds.length !== 1 || !/^G02(?:[ \t]+#.*)?$/.test(activeHolds[0][1].trim())) fail("Canonical Forge manifest must preserve active_hold G02.");
  const gatePolicy = readText(root, GATE_POLICY);
  // Inspect only the G02 list item, never borrow HOLD from a later gate.
  const gateLines = gatePolicy.split(/\r?\n/);
  const gateHeaders = gateLines.flatMap((line, index) => {
    const match = line.match(/^( *)-[ \t]+id:[ \t]*G02[ \t]*(?:#.*)?$/);
    return match ? [{ index, indent: match[1].length }] : [];
  });
  if (gateHeaders.length !== 1) fail("Canonical G02 policy must remain HOLD.");
  const { index, indent } = gateHeaders[0];
  const statuses = [];
  for (const line of gateLines.slice(index + 1)) {
    if (!line.trim() || line.trimStart().startsWith("#")) continue;
    if (line.match(/^ */)[0].length <= indent) break;
    const status = line.match(new RegExp("^ {" + (indent + 2) + "}status:[ \\t]*(.*)$"));
    if (status) statuses.push(status[1].trim());
  }
  if (statuses.length !== 1 || !/^HOLD(?:[ \t]+#.*)?$/.test(statuses[0])) fail("Canonical G02 policy must remain HOLD.");
  const evidenceSchema = readJson(root, EVIDENCE_SCHEMA);
  if (evidenceSchema.properties?.commit_sha?.pattern !== "^[0-9a-f]{40}$") fail("Canonical evidence schema must require a full lowercase commit SHA.");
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
