/**
 * LINGO TV + AITV Community Hub staging API candidate.
 * Fail-closed: no production routes, payment activation, public media URLs,
 * or auto-publication. Requires verified identity/moderation service bindings.
 */
import { handleMediaIntake } from '../media-intake/service.mjs';

const MAX_UPLOAD_BYTES = 25 * 1024 * 1024;
const ALLOWED_VIDEO_TYPES = new Set(['video/mp4', 'video/webm']);

function response(body, status = 200, headers = {}) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', 'x-content-type-options': 'nosniff', 'referrer-policy': 'no-referrer', 'x-frame-options': 'DENY', ...headers },
  });
}
function fail(code, status, message) { return response({ ok: false, code, error: message }, status); }
function jsonRequest(request) {
  return request.headers.get('content-type')?.split(';')[0].trim().toLowerCase() === 'application/json';
}
export async function readBoundedBytes(request, maxBytes) {
  if (!request.body) return null;
  const reader = request.body.getReader();
  const chunks = [];
  let total = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    total += value.byteLength;
    if (total > maxBytes) {
      await reader.cancel();
      return null;
    }
    chunks.push(value);
  }
  const bytes = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) { bytes.set(chunk, offset); offset += chunk.byteLength; }
  return bytes;
}
async function readJson(request, maxBytes = 16_384) {
  if (!jsonRequest(request)) return { error: fail('UNSUPPORTED_MEDIA_TYPE', 415, 'Use application/json.') };
  const length = Number(request.headers.get('content-length') || 0);
  if (length > maxBytes) return { error: fail('BODY_TOO_LARGE', 413, 'Request body exceeds the allowed size.') };
  let raw;
  try { raw = await readBoundedBytes(request, maxBytes); }
  catch { return { error: fail('INVALID_BODY', 400, 'Request body could not be read.') }; }
  if (!raw) return { error: fail('BODY_TOO_LARGE', 413, 'Request body exceeds the allowed size.') };
  try {
    const value = JSON.parse(new TextDecoder().decode(raw));
    if (!value || Array.isArray(value) || typeof value !== 'object') throw new Error('object required');
    return { value };
  } catch { return { error: fail('INVALID_JSON', 400, 'A JSON object is required.') }; }
}
function isMp4(bytes) {
  return bytes.length >= 12 && String.fromCharCode(...bytes.slice(4, 8)) === 'ftyp';
}
function isWebm(bytes) {
  return bytes.length >= 4 && bytes[0] === 0x1a && bytes[1] === 0x45 && bytes[2] === 0xdf && bytes[3] === 0xa3;
}
export function detectVideoType(bytes) {
  if (!(bytes instanceof Uint8Array)) return null;
  if (isMp4(bytes)) return 'video/mp4';
  if (isWebm(bytes)) return 'video/webm';
  return null;
}
export function isStagingEnabled(env) {
  return env.DEPLOYMENT_ENV === 'staging' && env.TV_NETWORK_ENABLED === 'true' && env.EMERGENCY_LOCK === 'false';
}
export function normalizeTitle(value) {
  return String(value ?? '').normalize('NFKC').trim().replace(/[\u0000-\u001f\u007f]/g, '').slice(0, 120);
}
async function resolveActor(request, env, requiredScope) {
  if (!env.IDENTITY_GATE || typeof env.IDENTITY_GATE.fetch !== 'function') return { error: fail('IDENTITY_UNAVAILABLE', 503, 'Identity verification is not configured.') };
  const auth = request.headers.get('authorization');
  if (!auth) return { error: fail('AUTH_REQUIRED', 401, 'Sign-in is required.') };
  let result;
  try {
    result = await env.IDENTITY_GATE.fetch('https://identity.internal/v1/resolve', {
      method: 'POST',
      headers: { authorization: auth, 'content-type': 'application/json' },
      body: JSON.stringify({ audience: 'lingo-tv-staging', requiredScope }),
    });
  } catch { return { error: fail('IDENTITY_UNAVAILABLE', 503, 'Identity verification failed closed.') }; }
  if (!result.ok) return { error: fail('AUTH_DENIED', 401, 'Identity could not be verified.') };
  let actor;
  try { actor = await result.json(); } catch { return { error: fail('AUTH_DENIED', 401, 'Identity response was invalid.') }; }
  if (!actor || typeof actor.principalId !== 'string' || !/^[A-Za-z0-9:_-]{1,128}$/.test(actor.principalId) || actor.status !== 'active' ||
      !Array.isArray(actor.scopes) || !actor.scopes.includes(requiredScope)) {
    return { error: fail('AUTH_DENIED', 403, 'The verified identity lacks the required permission.') };
  }
  return { actor };
}
async function upload(request, env) {
  const auth = await resolveActor(request, env, 'tv:upload');
  if (auth.error) return auth.error;
  if (!env.DB || !env.MEDIA_BUCKET) return fail('STORAGE_UNAVAILABLE', 503, 'Staging database and quarantine storage are required.');
  const declaredType = request.headers.get('content-type')?.split(';')[0].trim().toLowerCase();
  if (!ALLOWED_VIDEO_TYPES.has(declaredType)) return fail('UNSUPPORTED_MEDIA_TYPE', 415, 'Only MP4 and WebM video uploads are accepted.');
  const declaredLength = Number(request.headers.get('content-length') || 0);
  if (declaredLength > MAX_UPLOAD_BYTES) return fail('UPLOAD_TOO_LARGE', 413, 'Maximum upload size is 25 MiB.');
  let bytes;
  try { bytes = await readBoundedBytes(request, MAX_UPLOAD_BYTES); }
  catch { return fail('INVALID_UPLOAD', 400, 'Upload stream could not be read.'); }
  if (!bytes || !bytes.length) return fail('UPLOAD_TOO_LARGE', 413, 'Upload is empty or exceeds 25 MiB.');
  const detectedType = detectVideoType(bytes);
  if (detectedType !== declaredType) return fail('MEDIA_TYPE_MISMATCH', 415, 'File signature does not match the declared video type.');
  const digest = await crypto.subtle.digest('SHA-256', bytes);
  const sha256 = [...new Uint8Array(digest)].map((x) => x.toString(16).padStart(2, '0')).join('');
  const assetId = crypto.randomUUID();
  const objectKey = `quarantine/${auth.actor.principalId}/${assetId}`;
  await env.MEDIA_BUCKET.put(objectKey, bytes, {
    httpMetadata: { contentType: detectedType, cacheControl: 'private, no-store' },
    customMetadata: { assetId, ownerPrincipalId: auth.actor.principalId, sha256, moderationStatus: 'QUARANTINED' },
  });
  const correlationId = crypto.randomUUID();
  try {
    await env.DB.batch([
      env.DB.prepare(`INSERT INTO media_assets
        (asset_id, owner_principal_id, r2_object_key, sha256, media_type, byte_length, moderation_status, c2pa_status, rights_status)
        VALUES (?, ?, ?, ?, ?, ?, 'QUARANTINED', 'UNVERIFIED', 'UNVERIFIED')`)
        .bind(assetId, auth.actor.principalId, objectKey, sha256, detectedType, bytes.length),
      env.DB.prepare(`INSERT INTO lingo_tv_audit_events
        (event_id, actor_principal_id, event_type, resource_type, resource_id, decision, correlation_id, details_json)
        VALUES (?, ?, 'MEDIA_UPLOADED', 'media_asset', ?, 'PENDING', ?, ?)`)
        .bind(crypto.randomUUID(), auth.actor.principalId, assetId, correlationId, JSON.stringify({ bytes: bytes.length, mediaType: detectedType, sha256 })),
    ]);
  } catch (error) {
    await env.MEDIA_BUCKET.delete(objectKey).catch(() => {});
    throw error;
  }
  return response({ ok: true, asset_id: assetId, status: 'QUARANTINED', c2pa_status: 'UNVERIFIED', next_step: 'MODERATION_AND_RIGHTS_REVIEW_REQUIRED' }, 201);
}
async function submit(request, env) {
  const auth = await resolveActor(request, env, 'tv:submit');
  if (auth.error) return auth.error;
  const parsed = await readJson(request);
  if (parsed.error) return parsed.error;
  const { asset_id: assetId, channel_id: channelId } = parsed.value;
  const title = normalizeTitle(parsed.value.title);
  const description = String(parsed.value.description ?? '').trim().slice(0, 2000);
  if (typeof assetId !== 'string' || typeof channelId !== 'string' || !title) return fail('INVALID_SUBMISSION', 400, 'asset_id, channel_id, and title are required.');
  const asset = await env.DB.prepare('SELECT asset_id, owner_principal_id, moderation_status FROM media_assets WHERE asset_id = ?').bind(assetId).first();
  if (!asset || asset.owner_principal_id !== auth.actor.principalId) return fail('ASSET_NOT_FOUND', 404, 'The asset was not found for this account.');
  if (!['QUARANTINED','PENDING_REVIEW','APPROVED'].includes(asset.moderation_status)) return fail('ASSET_NOT_ELIGIBLE', 409, 'Only quarantined or reviewed uploads can enter submission.');
  const reviewCase = await env.DB.prepare('SELECT case_id FROM media_moderation_cases WHERE asset_id = ?').bind(assetId).first();
  if (!reviewCase) return fail('MEDIA_REVIEW_CASE_REQUIRED', 409, 'Upload through LINGO MEDIA INTAKE before submitting this asset.');
  const channel = await env.DB.prepare('SELECT channel_id FROM tv_channels WHERE channel_id = ? AND lifecycle_status IN (\'PLANNED\',\'READY\')').bind(channelId).first();
  if (!channel) return fail('CHANNEL_UNAVAILABLE', 404, 'The requested channel is not available for submissions.');
  const submissionId = crypto.randomUUID();
  const postId = crypto.randomUUID();
  const initialStatus = asset.moderation_status === 'APPROVED' ? 'APPROVED' : 'PENDING_REVIEW';
  const correlationId = crypto.randomUUID();
  const submissionResults = await env.DB.batch([
    env.DB.prepare(`UPDATE media_assets SET moderation_status = CASE WHEN moderation_status = 'QUARANTINED' THEN 'PENDING_REVIEW' ELSE moderation_status END
      WHERE asset_id = ? AND owner_principal_id = ? AND moderation_status IN ('QUARANTINED','PENDING_REVIEW','APPROVED')`)
      .bind(assetId, auth.actor.principalId),
    env.DB.prepare(`INSERT INTO tv_submissions (submission_id, asset_id, channel_id, creator_principal_id, title, description, submission_status)
      SELECT ?, ?, ?, ?, ?, ?, ? WHERE EXISTS (
        SELECT 1 FROM media_assets WHERE asset_id = ? AND owner_principal_id = ? AND moderation_status IN ('PENDING_REVIEW','APPROVED')
      )`).bind(submissionId, assetId, channelId, auth.actor.principalId, title, description, initialStatus, assetId, auth.actor.principalId),
    env.DB.prepare(`INSERT INTO community_hub_posts (post_id, submission_id, creator_principal_id, moderation_status)
      SELECT ?, ?, ?, ? WHERE EXISTS (SELECT 1 FROM tv_submissions WHERE submission_id = ?)`)
      .bind(postId, submissionId, auth.actor.principalId, initialStatus, submissionId),
    env.DB.prepare(`UPDATE media_moderation_cases SET submission_id = ? WHERE asset_id = ?`).bind(submissionId, assetId),
    env.DB.prepare(`INSERT INTO lingo_tv_audit_events
      (event_id, actor_principal_id, event_type, resource_type, resource_id, decision, correlation_id, details_json)
      SELECT ?, ?, 'SUBMISSION_CREATED', 'tv_submission', ?, 'PENDING', ?, ? WHERE EXISTS (SELECT 1 FROM tv_submissions WHERE submission_id = ?)`)
      .bind(crypto.randomUUID(), auth.actor.principalId, submissionId, correlationId, JSON.stringify({ postId, channelId }), submissionId),
  ]);
  if ((submissionResults?.[1]?.meta?.changes ?? 0) !== 1) return fail('ASSET_ALREADY_SUBMITTED', 409, 'The asset was already submitted or is no longer eligible.');
  return response({ ok: true, submission_id: submissionId, post_id: postId, status: initialStatus }, 201);
}
async function feed(env) {
  const { results } = await env.DB.prepare(`SELECT h.post_id, h.upvotes, h.featured_rank, s.title, s.channel_id,
      s.creator_principal_id, a.asset_id, a.media_type
    FROM community_hub_posts h
    JOIN tv_submissions s ON s.submission_id = h.submission_id
    JOIN media_assets a ON a.asset_id = s.asset_id
    WHERE h.moderation_status = 'APPROVED'
      AND s.submission_status IN ('APPROVED','ACTIVE')
      AND a.moderation_status = 'APPROVED'
      AND a.rights_status = 'APPROVED'
    ORDER BY h.featured_rank DESC, h.upvotes DESC, h.updated_at DESC
    LIMIT 25`).all();
  return response({ ok: true, trending: results ?? [] });
}
async function nextSegment(request, env) {
  const channelId = new URL(request.url).searchParams.get('channel') || 'ch-indie-rotation';
  if (!/^[a-z0-9-]{3,64}$/.test(channelId)) return fail('INVALID_CHANNEL', 400, 'Invalid channel identifier.');
  if (!env.BROADCAST_COORDINATOR) return fail('SCHEDULER_UNAVAILABLE', 503, 'Broadcast scheduler is not configured.');
  const geoZip = String(request.headers.get('CF-Postal-Code') || '').replace(/[^0-9]/g, '').slice(0, 10) || null;
  const id = env.BROADCAST_COORDINATOR.idFromName(channelId);
  return env.BROADCAST_COORDINATOR.get(id).fetch('https://broadcast.internal/claim', {
    method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ channelId, geoZip }),
  });
}
async function acknowledgeDelivery(request, env) {
  const auth = await resolveActor(request, env, 'tv:delivery:write');
  if (auth.error) return auth.error;
  const parsed = await readJson(request, 4096);
  if (parsed.error) return parsed.error;
  const claimId = parsed.value.claim_id;
  if (typeof claimId !== 'string' || !/^[0-9a-f-]{36}$/i.test(claimId)) return fail('INVALID_CLAIM', 400, 'A valid claim_id is required.');
  const claim = await env.DB.prepare("SELECT claim_id, channel_id, submission_id, ad_id, status, expires_at FROM broadcast_claims WHERE claim_id = ?").bind(claimId).first();
  if (!claim) return fail('CLAIM_NOT_FOUND', 404, 'Broadcast claim was not found.');
  if (claim.status !== 'LEASED' || claim.expires_at < Math.floor(Date.now() / 1000)) return fail('CLAIM_EXPIRED', 409, 'Broadcast claim is no longer eligible for delivery acknowledgement.');
  const deliveryId = crypto.randomUUID();
  const correlationId = crypto.randomUUID();
  let batchResults;
  try {
    batchResults = await env.DB.batch([
      env.DB.prepare("UPDATE broadcast_claims SET status = 'DELIVERED' WHERE claim_id = ? AND status = 'LEASED' AND expires_at >= unixepoch()").bind(claimId),
      env.DB.prepare("UPDATE rotation_queue SET plays_remaining = CASE WHEN plays_remaining > 0 THEN plays_remaining - 1 ELSE 0 END, last_played_at = unixepoch() WHERE submission_id = (SELECT submission_id FROM broadcast_claims WHERE claim_id = ? AND status = 'DELIVERED')").bind(claimId),
      env.DB.prepare("UPDATE sponsored_ads SET impressions_delivered = impressions_delivered + 1 WHERE ad_id = (SELECT ad_id FROM broadcast_claims WHERE claim_id = ? AND status = 'DELIVERED') AND impressions_delivered < impressions_purchased").bind(claimId),
      env.DB.prepare("INSERT INTO delivery_events (delivery_id, claim_id, channel_id, submission_id, ad_id) SELECT ?, claim_id, channel_id, submission_id, ad_id FROM broadcast_claims WHERE claim_id = ? AND status = 'DELIVERED'").bind(deliveryId, claimId),
      env.DB.prepare(`INSERT INTO lingo_tv_audit_events
        (event_id, actor_principal_id, event_type, resource_type, resource_id, decision, correlation_id, details_json)
        VALUES (?, ?, 'BROADCAST_DELIVERED', 'broadcast_claim', ?, 'ALLOW', ?, ?)`)
        .bind(crypto.randomUUID(), auth.actor.principalId, claimId, correlationId, JSON.stringify({ channelId: claim.channel_id, submissionId: claim.submission_id, adId: claim.ad_id })),
    ]);
  } catch {
    return fail('DELIVERY_ALREADY_RECORDED', 409, 'Delivery was already recorded or the claim expired.');
  }
  if ((batchResults?.[0]?.meta?.changes ?? 0) !== 1) return fail('CLAIM_EXPIRED', 409, 'Broadcast claim expired before delivery could be recorded.');
  const doId = env.BROADCAST_COORDINATOR?.idFromName(claim.channel_id);
  if (doId) await env.BROADCAST_COORDINATOR.get(doId).fetch('https://broadcast.internal/release', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ claimId, channelId: claim.channel_id }) }).catch(() => {});
  return response({ ok: true, delivery_id: deliveryId, claim_id: claimId, status: 'DELIVERED' });
}

async function handle(request, env) {
  if (new URL(request.url).pathname.startsWith('/api/media-intake/')) {
    const intakeResponse = await handleMediaIntake(request, env);
    if (intakeResponse) return intakeResponse;
  }
  if (!isStagingEnabled(env)) return fail('TV_NETWORK_LOCKED', 423, 'LINGO TV staging API is disabled or locked.');
  if (!env.DB) return fail('DATABASE_UNAVAILABLE', 503, 'Staging D1 is not configured.');
  const path = new URL(request.url).pathname;
  if (request.method === 'GET' && path === '/api/tv/channels') {
    const { results } = await env.DB.prepare('SELECT channel_id, slug, title, genre, lifecycle_status FROM tv_channels ORDER BY title').all();
    return response({ ok: true, channels: results ?? [] });
  }
  if (request.method === 'GET' && path === '/api/tv/next-segment') return nextSegment(request, env);
  if (request.method === 'POST' && path === '/api/tv/delivery') return acknowledgeDelivery(request, env);
  if (request.method === 'POST' && path === '/api/tv/uploads') return fail('MEDIA_INTAKE_REQUIRED', 410, 'Use the authenticated LINGO MEDIA INTAKE upload-session flow.');
  if (request.method === 'POST' && path === '/api/tv/submissions') return submit(request, env);
  if (request.method === 'GET' && path === '/api/hub/feed') return feed(env);
  if (request.method === 'POST' && path === '/api/hub/boost') return fail('BOOST_LEDGER_NOT_CONFIGURED', 503, 'Boosting is disabled until the authoritative LINGO virtual-credit ledger is connected.');
  if (request.method === 'POST' && path === '/api/webhooks/stripe') return fail('PAYMENTS_DISABLED', 410, 'Paid rotation and sponsored advertising are not enabled.');
  return fail('NOT_FOUND', 404, 'Route not found.');
}
export class BroadcastCoordinator {
  constructor(state, env) { this.state = state; this.env = env; }
  async fetch(request) {
    const path = new URL(request.url).pathname;
    if (request.method === 'POST' && path === '/release') {
      const body = await readJson(request, 2048);
      if (body.error) return body.error;
      const claimId = body.value.claimId;
      const channelId = body.value.channelId;
      if (typeof claimId !== 'string' || typeof channelId !== 'string') return fail('INVALID_RELEASE', 400, 'claimId and channelId are required.');
      return this.state.blockConcurrencyWhile(async () => {
        const leaseKey = 'lease:' + channelId;
        const lease = await this.state.storage.get(leaseKey);
        if (lease?.claimId === claimId) await this.state.storage.delete(leaseKey);
        return response({ ok: true });
      });
    }
    if (request.method !== 'POST' || path !== '/claim') return fail('NOT_FOUND', 404, 'Route not found.');
    if (!isStagingEnabled(this.env)) return fail('TV_NETWORK_LOCKED', 423, 'Broadcast scheduler is locked.');
    if (!this.env.DB) return fail('DATABASE_UNAVAILABLE', 503, 'Staging D1 is not configured.');
    const body = await readJson(request, 2048);
    if (body.error) return body.error;
    const channelId = body.value.channelId;
    if (typeof channelId !== 'string' || !/^[a-z0-9-]{3,64}$/.test(channelId)) return fail('INVALID_CHANNEL', 400, 'Invalid channel identifier.');
    return this.state.blockConcurrencyWhile(async () => {
      const leaseKey = `lease:${channelId}`;
      const current = await this.state.storage.get(leaseKey);
      const now = Date.now();
      if (current && current.expiresAt > now) return fail('CHANNEL_BUSY', 409, 'A segment is already reserved for this channel.');
      await this.env.DB.prepare("UPDATE broadcast_claims SET status = 'EXPIRED' WHERE channel_id = ? AND status = 'LEASED' AND expires_at < unixepoch()")
        .bind(channelId).run();
      const candidate = await this.env.DB.prepare(`SELECT q.submission_id, q.channel_id, s.title, a.asset_id, a.media_type
        FROM rotation_queue q
        JOIN tv_submissions s ON s.submission_id = q.submission_id
        JOIN media_assets a ON a.asset_id = s.asset_id
        JOIN tv_channels c ON c.channel_id = q.channel_id
        WHERE q.channel_id = ? AND c.lifecycle_status = 'ACTIVE' AND q.status = 'ACTIVE' AND q.plays_remaining > 0
          AND s.submission_status = 'ACTIVE' AND a.moderation_status = 'APPROVED' AND a.rights_status = 'APPROVED'
        ORDER BY q.rotation_weight DESC, COALESCE(q.last_played_at, 0) ASC, q.submission_id ASC LIMIT 1`).bind(channelId).first();
      if (!candidate) return fail('NO_APPROVED_CONTENT', 404, 'No approved broadcast content is currently available.');
      const claimId = crypto.randomUUID();
      const expiresAt = now + 90_000;
      await this.env.DB.prepare(`INSERT INTO broadcast_claims (claim_id, channel_id, submission_id, ad_id, status, expires_at)
        VALUES (?, ?, ?, NULL, 'LEASED', ?)`).bind(claimId, channelId, candidate.submission_id, Math.floor(expiresAt / 1000)).run();
      await this.state.storage.put(leaseKey, { claimId, expiresAt });
      return response({ ok: true, claim_id: claimId, channel_id: channelId, asset_id: candidate.asset_id,
        title: candidate.title, media_type: candidate.media_type, playback_url: null,
        sponsored_break: null, playback_status: 'MEDIA_DELIVERY_ADAPTER_REQUIRED', expires_at: new Date(expiresAt).toISOString() });
    });
  }
}
export default {
  async fetch(request, env) {
    try { return await handle(request, env); }
    catch { return fail('INTERNAL_ERROR', 500, 'The staging API could not complete the request.'); }
  },
};
