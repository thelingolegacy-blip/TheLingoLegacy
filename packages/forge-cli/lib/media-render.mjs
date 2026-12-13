/**
 * LINGOforge media.render policy primitives.
 *
 * This module is intentionally provider-free: it validates a render request and
 * produces a deterministic approval envelope. It never contacts a provider,
 * spends credits, or changes release gates.
 */
import { createHash } from "node:crypto";

export const RENDER_STATES = Object.freeze([
  "draft", "validated", "quoted", "awaiting_approval", "queued", "running",
  "completed", "review_pending", "accepted", "exportable", "rejected",
  "failed", "canceled", "expired"
]);

const ALLOWED_TRANSITIONS = Object.freeze({
  draft: ["validated", "rejected"],
  validated: ["quoted", "rejected"],
  quoted: ["awaiting_approval", "rejected", "expired"],
  awaiting_approval: ["queued", "rejected", "expired"],
  queued: ["running", "failed", "canceled"],
  running: ["completed", "failed", "canceled"],
  completed: ["review_pending"],
  review_pending: ["accepted", "rejected"],
  accepted: ["exportable"],
  exportable: [],
  rejected: [],
  failed: [],
  canceled: [],
  expired: []
});

const ID = /^[A-Za-z0-9][A-Za-z0-9._:-]{2,127}$/;
const SHA256 = /^[a-f0-9]{64}$/i;
const REQUEST_FIELDS = new Set([
  "request_id", "project_id", "asset_manifest_id", "asset_manifest_sha256", "prompt",
  "provider", "model", "duration_seconds", "aspect_ratio", "environment",
  "approval_id", "private", "idempotency_key"
]);

function isRecord(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

export function validateRenderRequest(request, { assetManifest, assetManifestSha256 } = {}) {
  const errors = [];
  if (!isRecord(request)) return ["request must be an object"];

  for (const key of Object.keys(request)) if (!REQUEST_FIELDS.has(key)) errors.push(`${key} is not an allowed render request field`);
  for (const field of ["request_id", "project_id", "asset_manifest_id", "asset_manifest_sha256", "prompt", "provider", "model", "idempotency_key"]) {
    if (typeof request[field] !== "string" || !request[field].trim()) errors.push(`${field} is required`);
  }
  for (const field of ["request_id", "project_id", "asset_manifest_id", "idempotency_key"]) {
    if (typeof request[field] === "string" && !ID.test(request[field])) errors.push(`${field} has an invalid identifier format`);
  }
  if (typeof request.prompt === "string" && request.prompt.length > 12000) errors.push("prompt exceeds 12000 characters");
  if (typeof request.provider === "string" && request.provider.toLowerCase() !== request.provider) errors.push("provider must be lowercase");
  if (typeof request.model === "string" && request.model.toLowerCase() !== request.model) errors.push("model must be lowercase or auto");
  if (!Number.isInteger(request.duration_seconds) || request.duration_seconds < 1 || request.duration_seconds > 120) {
    errors.push("duration_seconds must be an integer from 1 to 120");
  }
  if (!["16:9", "9:16", "1:1", "4:3", "3:4"].includes(request.aspect_ratio)) errors.push("aspect_ratio is unsupported");
  if (!["development", "staging"].includes(request.environment)) errors.push("environment must be development or staging");
  if (request.environment === "production") errors.push("production rendering is prohibited by the active Forge hold");
  if (request.approval_id !== undefined && request.approval_id !== null) {
    if (typeof request.approval_id !== "string" || !ID.test(request.approval_id)) errors.push("approval_id has an invalid identifier format");
  }
  if (typeof request.asset_manifest_sha256 === "string" && !SHA256.test(request.asset_manifest_sha256)) {
    errors.push("asset_manifest_sha256 must be a SHA-256 hex digest");
  }
  if (request.private !== true) errors.push("private must be true for this development workflow");
  if (!isRecord(assetManifest)) {
    errors.push("verified asset manifest is missing or unreadable");
  } else {
    if (assetManifest.schema_version !== "1.0.0") errors.push("asset manifest schema_version is unsupported");
    if (assetManifest.manifest_id !== request.asset_manifest_id) errors.push("asset manifest identity does not match the request");
    if (assetManifest.project_id !== request.project_id) errors.push("asset manifest project does not match the request");
    if (assetManifest.source_policy?.allow_only_user_uploaded_originals !== true ||
        assetManifest.source_policy?.allow_model_generated_source_media !== false ||
        assetManifest.source_policy?.source_bytes_hashed !== true) {
      errors.push("asset manifest source policy is not approved");
    }
    if (!Array.isArray(assetManifest.assets) || assetManifest.assets.length < 1) {
      errors.push("asset manifest must contain at least one verified source asset");
    } else {
      const ids = new Set();
      for (const asset of assetManifest.assets) {
        if (!isRecord(asset) || typeof asset.asset_id !== "string" || !ID.test(asset.asset_id)) {
          errors.push("asset manifest contains an invalid asset identifier");
          continue;
        }
        if (ids.has(asset.asset_id)) errors.push(`asset manifest contains duplicate asset identifier: ${asset.asset_id}`);
        ids.add(asset.asset_id);
        if (asset.source_kind !== "user_uploaded_original" || asset.model_generated !== false) {
          errors.push(`asset ${asset.asset_id} is not an allowed original source asset`);
        }
        if (typeof asset.source_file_name !== "string" || !asset.source_file_name.trim()) errors.push(`asset ${asset.asset_id} has no source filename`);
        if (!SHA256.test(asset.source_bytes_sha256 || "")) errors.push(`asset ${asset.asset_id} has no valid source-byte SHA-256`);
        if (!Number.isInteger(asset.size_bytes) || asset.size_bytes < 1) errors.push(`asset ${asset.asset_id} has an invalid byte size`);
        if (typeof asset.mime_type !== "string" || !/^(image\\/(jpeg|png|webp)|video\\/mp4)$/.test(asset.mime_type)) errors.push(`asset ${asset.asset_id} has an unsupported media type`);
      }
    }
    if (assetManifest.verification?.source_bytes_hashed_after_library_materialization !== true) errors.push("asset manifest lacks source-byte hashing evidence");
    if (assetManifest.verification?.asset_count !== assetManifest.assets?.length) errors.push("asset manifest count does not match its verification record");
  }
  if (assetManifestSha256 !== request.asset_manifest_sha256) errors.push("asset manifest file SHA-256 does not match the request");
  return errors;
}

export function hashRenderRequest(request) {
  return createHash("sha256").update(JSON.stringify(request)).digest("hex");
}

/**
 * Returns a reviewable preflight record. A preflight is not a provider quote
 * and cannot authorize submission.
 */
export function prepareRenderPreflight(request, { assetManifest, assetManifestSha256, now = new Date().toISOString() } = {}) {
  const errors = validateRenderRequest(request, { assetManifest, assetManifestSha256 });
  if (errors.length) return { ok: false, status: "blocked", errors };

  const requestHash = hashRenderRequest(request);
  return {
    ok: true,
    status: "validated",
    action: "media.render",
    request_id: request.request_id,
    request_sha256: requestHash,
    environment: request.environment,
    provider: request.provider,
    model: request.model,
    duration_seconds: request.duration_seconds,
    aspect_ratio: request.aspect_ratio,
    private: true,
    asset_count: assetManifest.assets.length,
    asset_manifest_sha256: assetManifestSha256,
    asset_delivery_status: assetManifest.verification.renderer_delivery || "not_configured",
    approval_required: true,
    provider_quote_status: "not_requested",
    provider_submission_status: "not_submitted",
    production_deployment: "blocked",
    active_hold: "G02",
    created_at: now,
    next_step: assetManifest.verification.renderer_delivery === "not_yet_configured" ? "Transfer each verified original into approved private application storage, verify its byte checksum there, then request a provider quote through the authenticated server-side adapter." : "Obtain a current provider quote, bind approval to this exact request hash and quote, then submit through the authenticated server-side adapter."
  };
}

export function assertApprovalMatches({ approval, quote, request, now = Date.now() }) {
  if (!isRecord(approval) || !isRecord(quote) || !isRecord(request)) return { ok: false, reason: "approval, quote, and request are required" };
  const requestHash = hashRenderRequest(request);
  if (approval.request_sha256 !== requestHash) return { ok: false, reason: "approval does not match the immutable render request" };
  if (approval.quote_id !== quote.quote_id) return { ok: false, reason: "approval does not reference the current quote" };
  if (approval.amount !== quote.amount || approval.currency !== quote.currency) return { ok: false, reason: "approved amount does not match the current quote" };
  if (approval.provider !== quote.provider || approval.model !== quote.model) return { ok: false, reason: "approved provider/model does not match the quote" };
  if (approval.approved !== true || typeof approval.actor_id !== "string" || !approval.actor_id.trim()) return { ok: false, reason: "explicit approval and actor identity are required" };
  const approvedAt = typeof approval.approved_at === "string" ? Date.parse(approval.approved_at) : NaN;
  if (!Number.isFinite(approvedAt) || approvedAt > now) return { ok: false, reason: "approval timestamp is invalid or in the future" };
  const expiresAt = typeof quote.expires_at === "string" ? Date.parse(quote.expires_at) : NaN;
  if (!Number.isFinite(expiresAt) || expiresAt <= now) return { ok: false, reason: "quote is expired or has an invalid expiry" };
  if (typeof quote.quote_id !== "string" || !ID.test(quote.quote_id)) return { ok: false, reason: "quote identifier is invalid" };
  if (typeof quote.amount !== "number" || !Number.isFinite(quote.amount) || quote.amount < 0) return { ok: false, reason: "quote amount is invalid" };
  if (typeof quote.currency !== "string" || !quote.currency.trim()) return { ok: false, reason: "quote currency is invalid" };
  return { ok: true, request_sha256: requestHash };
}

export function canTransitionRenderState(from, to) {
  return RENDER_STATES.includes(from) && (ALLOWED_TRANSITIONS[from] || []).includes(to);
}

export function transitionRenderJob(job, nextState, evidence = {}) {
  if (!isRecord(job) || !RENDER_STATES.includes(job.status)) throw new TypeError("job has an invalid current state");
  if (!canTransitionRenderState(job.status, nextState)) throw new Error(`invalid render transition: ${job.status} -> ${nextState}`);
  if (nextState === "queued" && evidence.approval_verified !== true) throw new Error("queued state requires verified approval");
  if (nextState === "accepted" && (!evidence.reviewer_id || !evidence.reviewed_at)) throw new Error("acceptance requires reviewer identity and timestamp");
  return {
    ...job,
    status: nextState,
    updated_at: evidence.updated_at || new Date().toISOString(),
    events: [...(Array.isArray(job.events) ? job.events : []), { from: job.status, to: nextState, ...evidence }]
  };
}
