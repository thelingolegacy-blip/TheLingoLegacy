#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";
import { prepareRenderPreflight } from "../lib/media-render.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");
const DEPARTMENTS = ["core", "web", "mobile", "games", "ai", "backend", "cicd", "governance"];
const REQUIRED = {
  core: ["repo-inventory.json", "build-graph.json", "evidence-bundle.json"],
  web: ["playwright-report.json", "preview-health.json", "evidence-bundle.json"],
  mobile: ["flutter-test.json", "firebase-config-check.json", "evidence-bundle.json"],
  games: ["game-build-manifest.json", "headless-test-results.xml", "evidence-bundle.json"],
  ai: ["eval-scorecard.json", "agent-trace-audit.json", "evidence-bundle.json"],
  backend: ["openapi-diff.json", "migration-dryrun.json", "api-test-report.json", "evidence-bundle.json"],
  cicd: ["ci-startup-diagnostic.json", "sbom.cdx.json", "provenance.intoto.jsonl", "evidence-bundle.json"],
  governance: ["opa-policy-verdict.json", "g02-clearance-certificate.json", "evidence-bundle.json"]
};

function parseArgs(argv) {
  const [command = "status", ...rest] = argv;
  const options = {};
  for (let i = 0; i < rest.length; i++) {
    if (rest[i].startsWith("--")) options[rest[i].slice(2)] = rest[i + 1] && !rest[i + 1].startsWith("--") ? rest[++i] : true;
  }
  return { command, options };
}

function readJson(file) {
  return JSON.parse(fs.readFileSync(file, "utf8"));
}

function sha256(file) {
  return crypto.createHash("sha256").update(fs.readFileSync(file)).digest("hex");
}

function writeJson(file, value) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, JSON.stringify(value, null, 2) + "\n", { flag: "w" });
}

function validateSchema(value, schema, location = "$") {
  const errors = [];
  const type = schema.type;
  const actual = Array.isArray(value) ? "array" : value === null ? "null" : typeof value;
  if (type && type !== actual) return [`${location}: expected ${type}, received ${actual}`];
  if (schema.const !== undefined && value !== schema.const) errors.push(`${location}: must equal ${schema.const}`);
  if (schema.enum && !schema.enum.includes(value)) errors.push(`${location}: value is not in enum`);
  if (typeof value === "string") {
    if (schema.minLength && value.length < schema.minLength) errors.push(`${location}: string is too short`);
    if (schema.pattern && !(new RegExp(schema.pattern).test(value))) errors.push(`${location}: string does not match required pattern`);
    if (schema.format === "date-time" && Number.isNaN(Date.parse(value))) errors.push(`${location}: invalid date-time`);
  }
  if (typeof value === "number" && schema.minimum !== undefined && value < schema.minimum) errors.push(`${location}: number is below minimum`);
  if (Array.isArray(value) && schema.items) value.forEach((item, i) => errors.push(...validateSchema(item, schema.items, `${location}[${i}]`)));
  if (value && typeof value === "object" && !Array.isArray(value)) {
    for (const key of schema.required || []) if (!(key in value)) errors.push(`${location}: missing required property ${key}`);
    for (const [key, child] of Object.entries(value)) {
      if (schema.properties?.[key]) errors.push(...validateSchema(child, schema.properties[key], `${location}.${key}`));
      else if (schema.additionalProperties === false) errors.push(`${location}: unexpected property ${key}`);
    }
  }
  return errors;
}

function renderPreflight(requestPath) {
  if (!requestPath || typeof requestPath !== "string") {
    console.error("Usage: forge render:preflight --request PATH");
    process.exitCode = 2;
    return;
  }
  const absolute = path.resolve(ROOT, requestPath);
  if (!absolute.startsWith(ROOT + path.sep)) {
    console.error("Render request must be inside the repository workspace.");
    process.exitCode = 2;
    return;
  }
  let request;
  let assetManifest = null;
  let assetManifestSha256 = null;
  try {
    const workspaceRoot = fs.realpathSync(ROOT);
    const realRequestPath = fs.realpathSync(absolute);
    if (!realRequestPath.startsWith(workspaceRoot + path.sep)) {
      console.error("Render request resolves outside the repository workspace.");
      process.exitCode = 2;
      return;
    }
    request = readJson(realRequestPath);
    if (typeof request.asset_manifest_id === "string" && /^[A-Za-z0-9][A-Za-z0-9._:-]{2,127}$/.test(request.asset_manifest_id)) {
      const manifestPath = path.resolve(ROOT, ".forge/assets", `${request.asset_manifest_id}.json`);
      const realManifestPath = fs.realpathSync(manifestPath);
      if (!realManifestPath.startsWith(path.join(workspaceRoot, ".forge", "assets") + path.sep)) {
        throw new Error("Asset manifest resolves outside the Forge asset directory");
      }
      const manifestBytes = fs.readFileSync(realManifestPath);
      assetManifestSha256 = crypto.createHash("sha256").update(manifestBytes).digest("hex");
      assetManifest = JSON.parse(manifestBytes.toString("utf8"));
    }
  } catch (error) {
    if (!request) {
      console.error(`Unable to read render request: ${String(error)}`);
      process.exitCode = 2;
      return;
    }
    assetManifest = null;
    assetManifestSha256 = null;
  }
  const result = prepareRenderPreflight(request, { assetManifest, assetManifestSha256 });
  console.log(JSON.stringify(result, null, 2));
  if (!result.ok) process.exitCode = 1;
}

function status() {
  console.log("LINGO Forge | PROTECTED_BUILD_AND_RECOVERY | G02=HOLD | production=BLOCKED");
  console.log("Execution departments: " + DEPARTMENTS.join(", "));
  console.log("A hosted bootstrap baseline is not G02 runner acceptance evidence.");
}

function verify(artifactsDir, gate) {
  const absolute = path.resolve(ROOT, artifactsDir);
  const checks = [];
  const missing = [];
  const invalid = [];
  const add = (id, ok, detail) => checks.push({ id, status: ok ? "PASS" : "BLOCKED", detail });
  const schemaPath = path.join(ROOT, ".forge/governance/evidence-schema.json");
  let schema;
  try {
    schema = readJson(schemaPath);
    add("schema:load", true, "Evidence JSON Schema loaded");
  } catch (error) {
    add("schema:load", false, String(error));
    schema = null;
  }

  for (const dept of DEPARTMENTS) {
    const deptDir = path.join(absolute, dept);
    for (const filename of REQUIRED[dept]) {
      const full = path.join(deptDir, filename);
      const exists = fs.existsSync(full) && fs.statSync(full).isFile() && fs.statSync(full).size > 0;
      if (!exists) missing.push(`${dept}/${filename}`);
      add(`evidence:${dept}/${filename}`, exists, exists ? `sha256=${sha256(full)}` : "required file missing or empty");
      if (exists && filename.endsWith(".json")) {
        try {
          const data = readJson(full);
          if (filename === "evidence-bundle.json" && schema) {
            const errors = validateSchema(data, schema);
            if (errors.length) invalid.push(...errors.map(e => `${dept}/${filename}: ${e}`));
            if (data.department !== dept) invalid.push(`${dept}/${filename}: department identity mismatch`);
            if (process.env.GITHUB_REPOSITORY && data.repository !== process.env.GITHUB_REPOSITORY) invalid.push(`${dept}/${filename}: repository identity mismatch`);
            if (process.env.GITHUB_SHA && data.commit_sha !== process.env.GITHUB_SHA) invalid.push(`${dept}/${filename}: commit SHA does not match workflow candidate`);
            if (data.status !== "PASS") invalid.push(`${dept}/${filename}: evidence status is not PASS`);
            for (const artifact of data.artifacts || []) {
              if (path.basename(artifact.name) !== artifact.name) {
                invalid.push(`${dept}/${filename}: artifact name must be a plain filename: ${artifact.name}`);
                continue;
              }
              const artifactPath = path.join(deptDir, artifact.name);
              if (!fs.existsSync(artifactPath) || !fs.statSync(artifactPath).isFile()) {
                invalid.push(`${dept}/${filename}: referenced artifact missing: ${artifact.name}`);
              } else if (sha256(artifactPath) !== artifact.sha256) {
                invalid.push(`${dept}/${filename}: checksum mismatch: ${artifact.name}`);
              }
            }
          }
        } catch (error) {
          invalid.push(`${dept}/${filename}: invalid JSON (${String(error)})`);
        }
      }
    }
  }

  const checklistPath = path.join(ROOT, ".forge/recovery/g02-hold-checklist.yml");
  const rawChecklist = fs.existsSync(checklistPath) ? fs.readFileSync(checklistPath, "utf8") : "";
  const predicateLines = rawChecklist.split(/\r?\n/).filter(line => /^\s*- \{id: G02-P\d+.*verified: (true|false)\}\s*$/.test(line));
  const verifiedCount = predicateLines.filter(line => /verified: true/.test(line)).length;
  add("g02:checklist", predicateLines.length === 12 && verifiedCount === 12, `${verifiedCount}/12 checklist predicates marked verified; markings alone are not independent verification`);

  const blockedChecks = checks.filter(c => c.status !== "PASS").length;
  const decision = blockedChecks === 0 && missing.length === 0 && invalid.length === 0
    ? "PRECHECK_PASS_G02_HOLD"
    : "BLOCKED";

  const report = {
    schema_version: "1.0.0",
    generated_at: new Date().toISOString(),
    repository: process.env.GITHUB_REPOSITORY || "local",
    commit_sha: process.env.GITHUB_SHA || "UNKNOWN",
    mode: "PROTECTED_BUILD_AND_RECOVERY",
    requested_gate: gate,
    active_hold: "G02",
    production_deployments: "BLOCKED",
    decision,
    checks,
    missing_evidence: missing,
    invalid_evidence: invalid,
    note: "PRECHECK_PASS_G02_HOLD means local evidence structure checks passed only. It does not establish signed provenance, runner eligibility, artifact-source authenticity, independent acceptance, G02 clearance, or release authority."
  };

  const output = path.join(absolute, "forge-verification-report.json");
  writeJson(output, report);
  console.log(`Forge verification report: ${path.relative(ROOT, output)}`);
  console.log(`Decision: ${decision} | ${blockedChecks} blocked check(s) | ${missing.length} missing artifact(s) | ${invalid.length} invalid evidence item(s)`);
  if (decision === "BLOCKED") {
    console.error(`Gate ${gate} precheck is blocked. G02 remains HOLD; the CLI cannot grant clearance or authorize a release.`);
    process.exitCode = 1;
  } else {
    console.log("Local precheck passed. G02 remains HOLD pending independent acceptance and human release authorization.");
  }
}

const { command, options } = parseArgs(process.argv.slice(2));
if (command === "status") status();
else if (command === "verify") verify(options["artifacts-dir"] || ".forge/artifacts", options.gate || "G02");
else if (command === "render:preflight") renderPreflight(options.request);
else {
  console.error("Usage: forge <status|verify|render:preflight> [--gate G02] [--artifacts-dir PATH] [--request PATH]");
  process.exitCode = 2;
}
