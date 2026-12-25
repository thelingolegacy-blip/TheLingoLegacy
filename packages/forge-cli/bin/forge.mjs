#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";
import { generateEvidenceBundle, verifyEvidenceBundle } from "../lib/client-spine-evidence.mjs";
import { verifyClientSpinePipeline } from "../lib/client-spine-pipeline.mjs";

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

function resolveInsideRoot(relative, expectedType) {
  if (typeof relative !== "string" || !relative || path.isAbsolute(relative) ||
      relative.includes("\0") || relative.split(/[\\\\/]/).some(part => !part || part === "." || part === "..")) {
    throw new Error("A safe repository-relative path is required");
  }
  const absolute = path.resolve(ROOT, relative);
  const rel = path.relative(ROOT, absolute);
  if (!rel || rel.startsWith("..") || path.isAbsolute(rel)) {
    throw new Error("Path escapes the canonical repository root");
  }
  let current = ROOT;
  for (const segment of rel.split(path.sep)) {
    current = path.join(current, segment);
    const stat = fs.lstatSync(current);
    if (stat.isSymbolicLink()) throw new Error("Symlinked verification paths are not permitted");
  }
  const stat = fs.statSync(absolute);
  if (expectedType === "file" && !stat.isFile()) throw new Error("Verification input must be a regular file");
  if (expectedType === "directory" && !stat.isDirectory()) throw new Error("Artifact root must be a directory");
  return absolute;
}

function writeJsonExclusive(file, value) {
  fs.writeFileSync(file, JSON.stringify(value, null, 2) + "\n", { flag: "wx", mode: 0o600 });
}

function validateSchema(value, schema, location = "$") {
  const errors = [];
  const type = schema.type;
  const actual = Array.isArray(value) ? "array" : value === null ? "null" : typeof value;
  if (type && (type === "integer" ? !Number.isInteger(value) : type !== actual)) return [`${location}: expected ${type}, received ${actual}`];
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

function status() {
  console.log("LINGO Forge | PROTECTED_BUILD_AND_RECOVERY | G02=HOLD | production=BLOCKED");
  console.log("Execution departments: " + DEPARTMENTS.join(", "));
  console.log("A hosted bootstrap baseline is not G02 runner acceptance evidence.");
}

function verify(artifactsDir, gate) {
  let absolute;
  try {
    absolute = resolveInsideRoot(artifactsDir, "directory");
  } catch (error) {
    console.error(JSON.stringify({
      schema_version: "1.0.0",
      mode: "PROTECTED_BUILD_AND_RECOVERY",
      decision: "BLOCKED",
      reason: error.message,
      production_deployments: "BLOCKED",
      mutations: []
    }, null, 2));
    process.exitCode = 1;
    return;
  }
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
      const relative = path.relative(ROOT, path.join(deptDir, filename));
      let full = null;
      let exists = false;
      try {
        full = resolveInsideRoot(relative, "file");
        exists = fs.statSync(full).size > 0;
      } catch (error) {
        if (error.code === "ENOENT") {
          missing.push(`${dept}/${filename}`);
        } else {
          invalid.push(`${dept}/${filename}: unsafe or invalid path (${error.message})`);
        }
      }
      if (full && !exists) missing.push(`${dept}/${filename}`);
      add(`evidence:${dept}/${filename}`, exists, exists ? `sha256=${sha256(full)}` : "required file missing, empty, or unsafe");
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
            const listed = new Set();
            for (const artifact of Array.isArray(data.artifacts) ? data.artifacts : []) {
              if (!artifact || typeof artifact.name !== "string") {
                invalid.push(`${dept}/${filename}: invalid artifact entry`);
                continue;
              }
              if (listed.has(artifact.name)) invalid.push(`${dept}/${filename}: duplicate artifact: ${artifact.name}`);
              listed.add(artifact.name);
              if (path.basename(artifact.name) !== artifact.name) {
                invalid.push(`${dept}/${filename}: artifact name must be a plain filename: ${artifact.name}`);
                continue;
              }
              const artifactRelative = path.relative(ROOT, path.join(deptDir, artifact.name));
              try {
                const artifactPath = resolveInsideRoot(artifactRelative, "file");
                if (fs.statSync(artifactPath).size !== artifact.size_bytes) invalid.push(`${dept}/${filename}: byte count mismatch: ${artifact.name}`);
                if (sha256(artifactPath) !== artifact.sha256) {
                  invalid.push(`${dept}/${filename}: checksum mismatch: ${artifact.name}`);
                }
              } catch (error) {
                invalid.push(`${dept}/${filename}: referenced artifact missing or unsafe (${artifact.name}): ${error.message}`);
              }
            }
            for (const required of REQUIRED[dept].filter(name => name !== "evidence-bundle.json")) {
              if (!listed.has(required)) invalid.push(`${dept}/${filename}: required artifact not listed: ${required}`);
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

  const runStamp = new Date().toISOString().replace(/[:.]/g, "-");
  const output = path.join(absolute, `forge-verification-report-${runStamp}-${crypto.randomUUID()}.json`);
  writeJsonExclusive(output, report);
  console.log(`Forge verification report: ${path.relative(ROOT, output)}`);
  console.log(`Decision: ${decision} | ${blockedChecks} blocked check(s) | ${missing.length} missing artifact(s) | ${invalid.length} invalid evidence item(s)`);
  if (decision === "BLOCKED") {
    console.error(`Gate ${gate} precheck is blocked. G02 remains HOLD; the CLI cannot grant clearance or authorize a release.`);
    process.exitCode = 1;
  } else {
    console.log("Local precheck passed. G02 remains HOLD pending independent acceptance and human release authorization.");
  }
}

function pipelineVerify(options) {
  try {
    const report = verifyClientSpinePipeline({
      root: ROOT,
      manifestPath: options["manifest-path"] || ".forge/manifest.yaml",
      evidenceManifestPath: options["evidence-manifest"]
    });
    console.log(JSON.stringify(report, null, 2));
    if (report.exit_code !== 0) process.exitCode = report.exit_code;
  } catch (error) {
    console.error(JSON.stringify({ overall_status: "FAILED", exit_code: 1, error: error.message, mutations: [], provider_operations: [] }));
    process.exitCode = 1;
  }
}

function evidenceGenerate(options) {
  try {
    const files = String(options.files || "").split(",").map(value => value.trim()).filter(Boolean);
    const manifest = generateEvidenceBundle({
      root: ROOT,
      files,
      candidateId: options["candidate-id"],
      repository: options.repository,
      commitSha: options["commit-sha"],
      output: options.output || `.forge/evidence/candidates/${options["candidate-id"]}/evidence-bundle.json`
    });
    console.log(JSON.stringify({ status: "GENERATED_UNSIGNED", manifest }, null, 2));
  } catch (error) {
    console.error(JSON.stringify({ status: "FAILED", error: error.message }));
    process.exitCode = 1;
  }
}

function evidenceVerify(options) {
  try {
    const report = verifyEvidenceBundle({
      root: ROOT,
      manifestPath: options.manifest || ""
    });
    console.log(JSON.stringify(report, null, 2));
    if (report.status !== "PASS_INTEGRITY_ONLY") process.exitCode = 1;
  } catch (error) {
    console.error(JSON.stringify({ status: "FAILED", error: error.message }));
    process.exitCode = 1;
  }
}

const { command, options } = parseArgs(process.argv.slice(2));
if (command === "status") status();
else if (command === "verify") verify(options["artifacts-dir"] || ".forge/artifacts", options.gate || "G02");
else if (command === "evidence-generate") evidenceGenerate(options);
else if (command === "evidence-verify") evidenceVerify(options);
else if (command === "pipeline-verify") pipelineVerify(options);
else {
  console.error("Usage: forge <status|verify|evidence-generate|evidence-verify|pipeline-verify> [options]");
  process.exitCode = 2;
}
