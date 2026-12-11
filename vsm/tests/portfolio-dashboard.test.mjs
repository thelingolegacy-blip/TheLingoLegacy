import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs/promises";
import path from "node:path";

const evidencePath = new URL("../dashboard/portfolio-evidence.json", import.meta.url);
const evidence = JSON.parse(await fs.readFile(evidencePath, "utf8"));

test("master completion evidence snapshot has required top-level sections", () => {
  for (const key of ["snapshot_id", "status_legend", "release_posture", "canonical_repositories", "platform_status", "product_portfolio", "latest_actions_samples", "active_control_issues", "open_pr_samples", "evidence_gaps", "completion_rule"]) {
    assert.ok(Object.hasOwn(evidence, key), `missing ${key}`);
  }
});

test("repository evidence has unique names and valid status classifications", () => {
  const names = evidence.canonical_repositories.map(repo => repo.name);
  assert.equal(new Set(names).size, names.length);
  for (const repo of evidence.canonical_repositories) {
    assert.ok(repo.url.startsWith("https://github.com/"));
    assert.ok(["VERIFIED", "PARTIAL", "BLOCKED", "NOT_READY", "PLANNED", "UNKNOWN"].includes(repo.status));
    assert.ok(Array.isArray(repo.evidence));
    assert.ok(Array.isArray(repo.facts));
  }
});

test("sampled startup failures are never represented as executed passes", () => {
  assert.equal(evidence.latest_actions_samples.length, 3);
  const coreRun = evidence.latest_actions_samples.find(run => run.repo === "TheLingoLegacy");
  assert.equal(coreRun.run_id, 48707960207);
  assert.equal(coreRun.commit, "7cedf9f7a9453c0a19a7e98feedc3330dd0a94aa");
  for (const run of evidence.latest_actions_samples) {
    assert.equal(run.conclusion, "startup_failure");
    assert.equal(run.jobs, 0);
    assert.equal(run.artifacts, 0);
    assert.ok(run.url.startsWith("https://github.com/"));
  }
});

test("follow-up PR validation runs preserve pre-job failure semantics", () => {
  assert.equal(evidence.followup_pr_validation_runs.length, 2);
  for (const run of evidence.followup_pr_validation_runs) {
    assert.equal(run.pr, 775);
    assert.ok([48707960207, 48707958787].includes(run.run_id));
    assert.equal(run.commit, "7cedf9f7a9453c0a19a7e98feedc3330dd0a94aa");
    assert.equal(run.conclusion, "startup_failure");
    assert.equal(run.jobs, 0);
    assert.equal(run.artifacts, 0);
    assert.ok(run.url.startsWith("https://github.com/"));
  }
});

test("production and G02 remain fail-closed in the evidence snapshot", () => {
  assert.equal(evidence.release_posture.production, "PROTECTED HOLD");
  assert.equal(evidence.release_posture.g02, "FAIL / UNVERIFIED");
  assert.equal(evidence.release_posture.production_mutation, "NOT AUTHORIZED");
});
