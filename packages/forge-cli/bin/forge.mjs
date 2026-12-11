#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");
const DEPARTMENTS = ["core", "web", "mobile", "games", "ai", "backend", "cicd", "governance"];
const REQUIRED = {
  core: ["repo-inventory.json", "build-graph.json"],
  web: ["playwright-report.json", "preview-health.json"],
  mobile: ["flutter-test.json", "firebase-config-check.json"],
  games: ["game-build-manifest.json", "headless-test-results.xml"],
  ai: ["eval-scorecard.json", "agent-trace-audit.json"],
  backend: ["openapi-diff.json", "migration-dryrun.json", "api-test-report.json"],
  cicd: ["ci-startup-diagnostic.json", "sbom.cdx.json", "provenance.intoto.jsonl"],
  governance: ["opa-policy-verdict.json", "g02-clearance-certificate.json"]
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

function status() {
  console.log("LINGO Forge | PROTECTED_BUILD_AND_RECOVERY | G02=HOLD | production=BLOCKED");
  console.log("Execution departments: " + DEPARTMENTS.join(", "));
  console.log("A hosted bootstrap baseline is not G02 runner acceptance evidence.");
}

function verify(artifactsDir, gate) {
  const absolute = path.resolve(ROOT, artifactsDir);
  const checks = [];
  const missing = [];
  const add = (id, ok, detail) => checks.push({ id, status: ok ? "PASS" : "BLOCKED", detail });

  for (const dept of DEPARTMENTS) {
    for (const filename of REQUIRED[dept]) {
      const full = path.join(absolute, dept, filename);
      const exists = fs.existsSync(full) && fs.statSync(full).isFile() && fs.statSync(full).size > 0;
      if (!exists) missing.push(`${dept}/${filename}`);
      add(`evidence:${dept}/${filename}`, exists, exists ? `sha256=${sha256(full)}` : "required file missing or empty");
    }
  }

  let checklist;
  const checklistPath = path.join(ROOT, ".forge/recovery/g02-hold-checklist.yml");
  const rawChecklist = fs.existsSync(checklistPath) ? fs.readFileSync(checklistPath, "utf8") : "";
  const predicates = (rawChecklist.match(/verified: true/g) || []).length;
  const totalPredicates = (rawChecklist.match(/verified: false|verified: true/g) || []).length;
  add("g02:checklist", totalPredicates === 12 && predicates === 12, `${predicates}/${totalPredicates} predicates marked verified; this text check is not independent verification`);

  const report = {
    schema_version: "1.0.0",
    generated_at: new Date().toISOString(),
    repository: process.env.GITHUB_REPOSITORY || "local",
    commit_sha: process.env.GITHUB_SHA || "UNKNOWN",
    mode: "PROTECTED_BUILD_AND_RECOVERY",
    requested_gate: gate,
    active_hold: "G02",
    production_deployments: "BLOCKED",
    decision: "BLOCKED",
    checks,
    missing_evidence: missing,
    note: "Presence and SHA-256 calculation do not establish artifact validity, provenance, runner eligibility, or independent acceptance."
  };

  const output = path.join(absolute, "forge-verification-report.json");
  writeJson(output, report);
  console.log(`Forge verification report: ${path.relative(ROOT, output)}`);
  console.log(`Decision: BLOCKED | ${checks.filter(c => c.status !== "PASS").length} blocked check(s) | ${missing.length} missing artifact(s)`);
  if (gate === "G02") {
    console.error("G02 remains HOLD. The CLI cannot grant clearance or authorize a release.");
    process.exitCode = 1;
  }
}

const { command, options } = parseArgs(process.argv.slice(2));
if (command === "status") status();
else if (command === "verify") verify(options["artifacts-dir"] || ".forge/artifacts", options.gate || "G02");
else {
  console.error("Usage: forge <status|verify> [--gate G02] [--artifacts-dir PATH]");
  process.exitCode = 2;
}
