import test from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  assertApprovalMatches,
  canTransitionRenderState,
  hashRenderRequest,
  prepareRenderPreflight,
  transitionRenderJob,
  validateRenderRequest
} from "../lib/media-render.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");
const manifestPath = path.join(ROOT, ".forge/assets/kotton-assets-oct26-verified-v1.json");
const manifestBytes = readFileSync(manifestPath);
const assetManifest = JSON.parse(manifestBytes.toString("utf8"));
const assetManifestSha256 = createHash("sha256").update(manifestBytes).digest("hex");

const request = {
  request_id: "render-req-001",
  project_id: "kottonscode-private",
  asset_manifest_id: "kotton-assets-oct26-verified-v1",
  asset_manifest_sha256: assetManifestSha256,
  prompt: "KOTTONSCODE — EIGHT LITTLE STORIES. ONE BIG LOVE. Private family introduction.",
  provider: "higgsfield",
  model: "auto",
  duration_seconds: 15,
  aspect_ratio: "16:9",
  environment: "development",
  private: true,
  idempotency_key: "kotton-trailer-2026-01"
};

test("validates the approved private KottonsCode render fixture", () => {
  assert.deepEqual(validateRenderRequest(request, { assetManifest, assetManifestSha256 }), []);
  const result = prepareRenderPreflight(request, { assetManifest, assetManifestSha256, now: "2026-12-13T12:00:00.000Z" });
  assert.equal(result.ok, true);
  assert.equal(result.status, "validated");
  assert.equal(result.approval_required, true);
  assert.equal(result.provider_quote_status, "not_requested");
  assert.equal(result.provider_submission_status, "not_submitted");
  assert.equal(result.active_hold, "G02");
  assert.equal(result.asset_count, 4);
  assert.equal(result.asset_delivery_status, "not_yet_configured");
});

test("requires a verified asset manifest digest and rejects unknown fields", () => {
  assert.ok(validateRenderRequest({ ...request, asset_manifest_sha256: undefined }, { assetManifest, assetManifestSha256 }).some(x => x.includes("asset_manifest_sha256")));
  assert.ok(validateRenderRequest({ ...request, surprise: true }, { assetManifest, assetManifestSha256 }).some(x => x.includes("not an allowed")));
});

test("rejects production and public rendering", () => {
  assert.ok(validateRenderRequest({ ...request, environment: "production" }, { assetManifest, assetManifestSha256 }).some(x => x.includes("production")));
  assert.ok(validateRenderRequest({ ...request, private: false }, { assetManifest, assetManifestSha256 }).some(x => x.includes("private")));
});

test("binds approval to exact request hash and exact quote", () => {
  const quote = {
    quote_id: "quote-001", amount: 0, currency: "credits",
    provider: "higgsfield", model: "auto",
    expires_at: "2999-01-01T00:00:00.000Z"
  };
  const approval = {
    request_sha256: hashRenderRequest(request), quote_id: "quote-001",
    amount: 0, currency: "credits", provider: "higgsfield", model: "auto",
    approved: true, actor_id: "owner-001", approved_at: "2026-12-13T12:00:00.000Z"
  };
  const now = Date.parse("2026-12-13T12:01:00.000Z");
  assert.equal(assertApprovalMatches({ approval, quote, request, now }).ok, true);
  assert.equal(assertApprovalMatches({ approval: { ...approval, request_sha256: "0".repeat(64) }, quote, request }).ok, false);
  assert.equal(assertApprovalMatches({ approval: { ...approval, amount: 9 }, quote, request, now }).ok, false);
  assert.equal(assertApprovalMatches({ approval, quote: { ...quote, expires_at: "not-a-date" }, request, now }).ok, false);
  assert.equal(assertApprovalMatches({ approval: { ...approval, approved_at: "2999-01-01T00:00:00.000Z" }, quote, request, now }).ok, false);
});

test("enforces guarded lifecycle transitions", () => {
  assert.equal(canTransitionRenderState("draft", "validated"), true);
  assert.equal(canTransitionRenderState("completed", "accepted"), false);
  const initial = { render_job_id: "job-001", status: "awaiting_approval", events: [] };
  assert.throws(() => transitionRenderJob(initial, "queued"), /approval/);
  const queued = transitionRenderJob(initial, "queued", { approval_verified: true });
  assert.equal(queued.status, "queued");
  assert.throws(() => transitionRenderJob({ ...queued, status: "review_pending" }, "accepted"), /reviewer/);
});

test("Forge CLI validates the KottonsCode fixture while preserving the no-submit boundary", () => {
  const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");
  const cli = path.join(root, "packages/forge-cli/bin/forge.mjs");
  const fixture = ".forge/examples/kottonscode-render-request.json";
  const result = spawnSync(process.execPath, [cli, "render:preflight", "--request", fixture], {
    cwd: root,
    encoding: "utf8"
  });
  assert.equal(result.status, 0, result.stderr);
  const output = JSON.parse(result.stdout);
  assert.equal(output.action, "media.render");
  assert.equal(output.status, "validated");
  assert.equal(output.asset_count, 4);
  assert.equal(output.asset_delivery_status, "not_yet_configured");
  assert.equal(output.provider_submission_status, "not_submitted");
  assert.equal(output.active_hold, "G02");
});
