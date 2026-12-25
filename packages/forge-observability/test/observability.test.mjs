import test from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, readFile, writeFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createCorrelationContext, emitTelemetry } from "../src/telemetry.mjs";
import { classifyExecution } from "../src/sentinel.mjs";
import { buildArtifactManifest } from "../src/artifact-manifest.mjs";

test("correlation context propagates parent correlation and trace IDs", () => {
  const ctx = createCorrelationContext({ correlation_id: "corr-1", trace_id: "trace-1", run_id: "42" });
  assert.equal(ctx.correlation_id, "corr-1");
  assert.equal(ctx.trace_id, "trace-1");
  assert.equal(ctx.run_id, "42");
  assert.ok(ctx.span_id);
});

test("telemetry writes JSONL and redacts secret fields", async () => {
  const dir = await mkdtemp(join(tmpdir(), "forge-telemetry-"));
  try {
    const path = join(dir, "events.jsonl");
    await emitTelemetry(path, { event_type: "step.completed", api_token: "do-not-leak", detail: "ok" }, { correlation_id: "corr-2" });
    const record = JSON.parse((await readFile(path, "utf8")).trim());
    assert.equal(record.api_token, "[REDACTED]");
    assert.equal(record.correlation_id, "corr-2");
    assert.equal(record.event_type, "step.completed");
  } finally { await rm(dir, { recursive: true, force: true }); }
});

test("Sentinel separates runner admission failure from executable test failure", () => {
  assert.equal(classifyExecution({ runStatus: "completed", runConclusion: "startup_failure", jobs: [] }).state, "RUNNER_ADMISSION_FAILURE");
  assert.equal(classifyExecution({ runConclusion: "failure", jobs: [{ steps: [{ name: "unit tests", conclusion: "failure" }] }] }).state, "EXECUTION_FAILURE");
  assert.equal(classifyExecution({ runConclusion: "success", jobs: [{ steps: [{ name: "unit tests", conclusion: "success" }] }] }).gate, "HOLD");
});

test("ambiguous failed runs without jobs are not mislabeled as runner admission failures", () => {
  const result = classifyExecution({ runStatus: "completed", runConclusion: "failure", jobs: [] });
  assert.equal(result.state, "INSUFFICIENT_EVIDENCE");
  assert.equal(result.gate, "HOLD");
});

test("explicit startup_failure is classified as runner admission failure", () => {
  const result = classifyExecution({ runStatus: "completed", runConclusion: "startup_failure", jobs: [] });
  assert.equal(result.state, "RUNNER_ADMISSION_FAILURE");
  assert.equal(result.gate, "HOLD");
});

test("artifact manifest rejects duplicate basenames from different directories", async () => {
  const dir = await mkdtemp(join(tmpdir(), "forge-artifact-collision-"));
  try {
    const first = join(dir, "one");
    const second = join(dir, "two");
    await import("node:fs/promises").then(({ mkdir }) => Promise.all([mkdir(first), mkdir(second)]));
    await writeFile(join(first, "report.json"), "{}");
    await writeFile(join(second, "report.json"), "{ }");
    await assert.rejects(
      buildArtifactManifest([join(first, "report.json"), join(second, "report.json")]),
      /Duplicate artifact basename/
    );
  } finally { await rm(dir, { recursive: true, force: true }); }
});

test("artifact manifest records byte size and SHA-256", async () => {
  const dir = await mkdtemp(join(tmpdir(), "forge-artifacts-"));
  try {
    const file = join(dir, "report.txt");
    await writeFile(file, "evidence");
    const manifest = await buildArtifactManifest([file], { commitSha: "abc123", correlationId: "corr-3" });
    assert.equal(manifest.commit_sha, "abc123");
    assert.equal(manifest.correlation_id, "corr-3");
    assert.equal(manifest.artifact_count, 1);
    assert.equal(manifest.artifacts[0].size_bytes, 8);
    assert.match(manifest.artifacts[0].sha256, /^[a-f0-9]{64}$/);
  } finally { await rm(dir, { recursive: true, force: true }); }
});
