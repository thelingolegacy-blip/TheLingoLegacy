import { isRestrictedPublicPath } from './cloudflare/security/restricted-public-paths.mjs';

const PHONE_RE = /^\+[1-9]\d{7,14}$/;
const BEACON_ZONES = new Set(['full-entity-simulcast','outer-crown-all','nyc-crown-zone','delaware-crown-zone','new-jersey-crown-zone']);
const RATE_WINDOW_MS = 60 * 60 * 1000;
const RATE_LIMIT = 5;
const MAX_BEACON_BODY_BYTES = 2048;
// Bound per-isolate memory use. This is defense in depth, not a substitute for
// a shared Cloudflare rate-limit rule across Worker isolates.
const RATE_BUCKET_MAX = 10000;
const rateBuckets = new Map();
const RUNTIME_VERSION = '5.0.0-studio-platform';
const RELEASE_GATES = Object.freeze({
  G00_SOURCE_AUTHORITY: 'PASS', G01_REPOSITORY: 'PASS', G02_RUNNER: 'FAIL / UNVERIFIED',
  G03_CI_EXECUTION: 'BLOCKED', G04_CERTIFICATION: 'BLOCKED', G05_RELEASE_CANDIDATE: 'BLOCKED',
  G06_DEPLOYMENT: 'BLOCKED', G07_LIVE_VALIDATION: 'BLOCKED', G08_SYNCHRONIZATION: 'BLOCKED',
  G09_ACTIVATION: 'BLOCKED', G10_POST_ACTIVATION: 'BLOCKED', G11_ACCEPTANCE: 'BLOCKED'
});
const SAFE_HTTP_METHODS = new Set(['GET', 'HEAD', 'OPTIONS']);
const MUTATION_ROUTE_PREFIXES = Object.freeze([
  '/api/beacon-text-alerts',
  '/api/create-checkout-session',
  '/api/hub/votes',
  '/api/hub/submissions',
  '/api/hub/moderation',
  '/api/realtime/ticket',
  '/api/media/upload',
  '/api/media/ingest',
  '/api/v1/commerce',
  '/api/payments',
  '/api/simulcast',
]);

function normalizeSecurityPathname(pathname) {
  if (typeof pathname !== 'string' || !pathname.startsWith('/')) return null;
  let decoded;
  try {
    decoded = decodeURIComponent(pathname);
  } catch {
    return null;
  }
  if (decoded.includes('%') || decoded.includes('\\') ||
      /[\u0000-\u001f\u007f]/.test(decoded)) return null;
  const segments = decoded.split('/');
  if (segments.some((segment) => segment === '.' || segment === '..')) return null;
  return `/${segments.filter(Boolean).join('/')}`.toLowerCase();
}

function pathMatchesPrefix(pathname, prefix) {
  return pathname === prefix || pathname.startsWith(`${prefix}/`);
}

function isProtectedHoldPath(pathname) {
  const normalized = normalizeSecurityPathname(pathname);
  if (normalized === null) return true;
  return ['/drop', '/full-entity-simulcast'].some((prefix) =>
    pathMatchesPrefix(normalized, prefix)
  );
}

function isAlwaysLockedPath(pathname) {
  const normalized = normalizeSecurityPathname(pathname);
  if (normalized === null) return true;
  return ['/api/payments', '/api/simulcast'].some((prefix) =>
    pathMatchesPrefix(normalized, prefix)
  );
}

function isMutationRequest(request, url) {
  // OPTIONS is a side-effect-free CORS preflight; the Worker answers it before route dispatch.
  if (request.method.toUpperCase() === 'OPTIONS') return false;
  const pathname = normalizeSecurityPathname(url.pathname);
  if (pathname === null) return true;
  if (MUTATION_ROUTE_PREFIXES.some((prefix) => pathMatchesPrefix(pathname, prefix))) {
    return true;
  }
  if (request.headers.has('x-http-method-override') ||
      request.headers.has('x-method-override') ||
      request.headers.has('x-http-method') ||
      request.headers.has('x-method') ||
      url.searchParams.has('_method')) {
    return true;
  }
  return !SAFE_HTTP_METHODS.has(request.method.toUpperCase());
}

function currentReleaseGates(env) {
  const gates = { ...RELEASE_GATES };
  if (env.G02_ACCEPTED === 'true') gates.G02_RUNNER = 'PASS';
  if (env.G03_ACCEPTED === 'true') gates.G03_CI_EXECUTION = 'PASS';
  if (env.G04_ACCEPTED === 'true') gates.G04_CERTIFICATION = 'PASS';
  if (env.G05_RELEASE_ACCEPTED === 'true' &&
      gates.G02_RUNNER === 'PASS' &&
      gates.G03_CI_EXECUTION === 'PASS' &&
      gates.G04_CERTIFICATION === 'PASS') {
    gates.G05_RELEASE_CANDIDATE = 'PASS';
  }
  return gates;
}

function isG05MutationAuthorized(env) {
  const gates = currentReleaseGates(env);
  return env.PROTECTED_HOLD === 'false' &&
    env.HUMAN_AUTHORIZE === 'true' &&
    gates.G02_RUNNER === 'PASS' &&
    gates.G03_CI_EXECUTION === 'PASS' &&
    gates.G04_CERTIFICATION === 'PASS' &&
    gates.G05_RELEASE_CANDIDATE === 'PASS';
}

function releaseLockedResponse(request, env) {
  return json({
    ok: false,
    code: 'RELEASE_LOCKED',
    error: 'This operation is unavailable while release authorization is withheld.',
  }, 423, request, env);
}

const PLATFORM_MODULES = Object.freeze([
  'flagship','loyalty-lane-world','designs-promotions','loyalty-lane-apparel','laundry-cycle',
  'lingoslots','thats-my-lingo','rewards','missions','xp-engine','universal-legacy-wallet',
  'lingo-id','asklingo','commerce','legacy-club','media','studio','docs','blog','contact','governance'
]);

const SECURITY_HEADERS = {
  'x-content-type-options': 'nosniff',
  'x-frame-options': 'DENY',
  'referrer-policy': 'strict-origin-when-cross-origin',
  'permissions-policy': 'camera=(), microphone=(), geolocation=(), payment=()',
  'strict-transport-security': 'max-age=63072000; includeSubDomains; preload',
  'content-security-policy': "default-src 'self'; base-uri 'self'; object-src 'none'; frame-ancestors 'none'; form-action 'self' mailto:; img-src 'self' data: https:; font-src 'self' data:; style-src 'self' 'unsafe-inline'; script-src 'self' 'unsafe-inline'; connect-src 'self'; upgrade-insecure-requests",
  'cross-origin-opener-policy': 'same-origin',
  'x-dns-prefetch-control': 'off',
};

function canonicalOrigin(env) {
  const domain = String(env.CANONICAL_DOMAIN || 'thelingolegacy.com').trim().toLowerCase();
  return `https://${domain}`;
}

function allowedOrigins(env) {
  const domain = String(env.CANONICAL_DOMAIN || 'thelingolegacy.com').trim().toLowerCase();
  return new Set([`https://${domain}`, `https://www.${domain}`]);
}

function corsHeaders(request, env) {
  const origin = request.headers.get('Origin');
  const headers = {};
  if (origin && allowedOrigins(env).has(origin.toLowerCase())) {
    headers['access-control-allow-origin'] = origin;
    headers['access-control-allow-methods'] = 'GET,POST,OPTIONS';
    headers['access-control-allow-headers'] = 'Content-Type, Authorization, Idempotency-Key';
    headers['access-control-max-age'] = '86400';
    headers['vary'] = 'Origin';
  }
  return headers;
}

function withSecurityHeaders(response, request, env) {
  const headers = new Headers(response.headers);
  for (const [name, value] of Object.entries(SECURITY_HEADERS)) headers.set(name, value);
  for (const [name, value] of Object.entries(corsHeaders(request, env))) headers.set(name, value);
  headers.set('x-lingo-runtime', RUNTIME_VERSION);
  headers.set('x-lingo-dynamic', 'true');
  return new Response(response.body, { status: response.status, statusText: response.statusText, headers });
}

function json(body, status = 200, request, env) {
  return withSecurityHeaders(new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' } }), request, env);
}

function requestOrigin(request) { return new URL(request.url).origin; }

async function parseJson(request) {
  const contentType = String(request.headers.get('content-type') || '').split(';', 1)[0].trim().toLowerCase();
  if (contentType !== 'application/json') {
    return { ok: false, status: 415, error: 'Content-Type must be application/json.' };
  }
  const contentLength = request.headers.get('content-length');
  if (contentLength !== null) {
    if (!/^\\d+$/.test(contentLength)) {
      return { ok: false, status: 400, error: 'Invalid Content-Length.' };
    }
    if (Number(contentLength) > MAX_BEACON_BODY_BYTES) {
      return { ok: false, status: 413, error: 'Request body is too large.' };
    }
  }
  if (!request.body) return { ok: false, status: 400, error: 'A JSON request body is required.' };

  const reader = request.body.getReader();
  const chunks = [];
  let totalBytes = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      totalBytes += value.byteLength;
      if (totalBytes > MAX_BEACON_BODY_BYTES) {
        await reader.cancel();
        return { ok: false, status: 413, error: 'Request body is too large.' };
      }
      chunks.push(value);
    }
  } catch {
    return { ok: false, status: 400, error: 'Request body could not be read.' };
  }

  const bytes = new Uint8Array(totalBytes);
  let offset = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.byteLength;
  }
  let value;
  try {
    value = JSON.parse(new TextDecoder().decode(bytes));
  } catch {
    return { ok: false, status: 400, error: 'Request body must contain valid JSON.' };
  }
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    return { ok: false, status: 400, error: 'JSON request body must be an object.' };
  }
  return { ok: true, value };
}
async function createCheckout(request, env) {
  // Payment processing is deliberately unavailable during the no-billing launch phase.
  // Keep the endpoint fail-closed so stale clients cannot create a checkout session.
  return json({
    ok: false,
    code: 'BILLING_DISABLED',
    error: 'Checkout is disabled. No payments or purchases are accepted in this launch phase.',
  }, 410, request, env);
}

function normalizePhone(value = '') { return String(value).replace(/[\s().-]/g, '').trim(); }
function normalizeSource(value = '') { return String(value || 'beacon-alert-form').replace(/[^a-z0-9 _.-]/gi, '').slice(0, 80) || 'beacon-alert-form'; }
function clientKey(request) {
  // Cloudflare supplies this edge-derived address. Do not trust X-Forwarded-For:
  // clients can spoof it to rotate rate-limit keys. Key by IP, not IP+phone, so
  // callers cannot evade the per-isolate cap by changing phone numbers.
  return String(request.headers.get('cf-connecting-ip') || '').trim().slice(0, 64) || 'unknown';
}
function isRateLimited(key) {
  const now = Date.now();
  const bucket = rateBuckets.get(key);
  if (bucket && now - bucket.startedAt <= RATE_WINDOW_MS) {
    bucket.count += 1;
    return bucket.count > RATE_LIMIT;
  }

  // Expired keys are pruned only when needed. Never let attacker-controlled
  // unique keys grow this in-memory map without bound.
  if (rateBuckets.size >= RATE_BUCKET_MAX) {
    for (const [existingKey, existingBucket] of rateBuckets) {
      if (now - existingBucket.startedAt > RATE_WINDOW_MS) rateBuckets.delete(existingKey);
      if (rateBuckets.size < RATE_BUCKET_MAX) break;
    }
  }
  // Fail closed if the bounded local bucket is saturated.
  if (rateBuckets.size >= RATE_BUCKET_MAX) return true;
  rateBuckets.set(key, { startedAt: now, count: 1 });
  return false;
}
function alertMessage(zone, source) { const zoneLabel = zone.split('-').map((part) => part.charAt(0).toUpperCase() + part.slice(1)).join(' '); return `Lingo Legacy Beacon Alerts active for ${zoneLabel}. Source: ${source || 'web'}. Reply STOP to opt out.`; }

async function sendBeacon(payload, env) {
  // Outbound paid providers remain off unless separately approved after a cost plan.
  if (env.PAID_SERVICES_ENABLED !== 'true') return null;
  const webhookUrl = env.BEACON_ALERTS_WEBHOOK_URL;
  if (webhookUrl) { const headers = { 'Content-Type': 'application/json' }; if (env.BEACON_ALERTS_WEBHOOK_SECRET) headers.Authorization = `Bearer ${env.BEACON_ALERTS_WEBHOOK_SECRET}`; const response = await fetch(webhookUrl, { method: 'POST', headers, body: JSON.stringify(payload) }); if (!response.ok) throw new Error(`Webhook returned ${response.status}`); return { provider: 'webhook' }; }
  const sid = env.TWILIO_ACCOUNT_SID; const token = env.TWILIO_AUTH_TOKEN; const from = env.TWILIO_FROM_NUMBER;
  if (!sid || !token || !from) return null;
  const body = new URLSearchParams({ To: payload.phone, From: from, Body: payload.message });
  const response = await fetch(`https://api.twilio.com/2010-04-01/Accounts/${sid}/Messages.json`, { method: 'POST', headers: { Authorization: `Basic ${btoa(`${sid}:${token}`)}`, 'Content-Type': 'application/x-www-form-urlencoded' }, body });
  if (!response.ok) throw new Error(`Twilio returned ${response.status}`);
  return { provider: 'twilio' };
}

async function beaconAlerts(request, env) {
  if (request.method !== 'POST') return json({ ok: false, error: 'Method not allowed' }, 405, request, env);
  const parsed = await parseJson(request);
  if (!parsed.ok) return json({ ok: false, error: parsed.error }, parsed.status, request, env);
  const body = parsed.value;
  const phone = normalizePhone(body.phone);
  const zone = String(body.zone || '').trim();
  const source = normalizeSource(body.source);
  const consent = body.consent === true || body.consent === 'true' || body.consent === 'on';
  if (!PHONE_RE.test(phone)) return json({ ok: false, error: 'Enter a phone number in E.164 format.' }, 400, request, env);
  if (!BEACON_ZONES.has(zone)) return json({ ok: false, error: 'Unknown beacon alert zone.' }, 400, request, env);
  if (!consent) return json({ ok: false, error: 'Consent is required before starting text alerts.' }, 400, request, env);
  if (isRateLimited(clientKey(request))) return json({ ok: false, error: 'Too many beacon alert requests. Try again later.' }, 429, request, env);
  const payload = { phone, zone, source, message: alertMessage(zone, source), consent: true, createdAt: new Date().toISOString() };
  const result = await sendBeacon(payload, env);
  if (!result) return json({ ok: true, staged: true, message: 'Beacon alert validated but no delivery provider is configured.' }, 202, request, env);
  return json({ ok: true, provider: result.provider, message: 'Beacon text alerts started.' }, 200, request, env);
}

function runtimeManifest(request, env) {
  const url = new URL(request.url);
  return {
    ok: true,
    runtime: 'cloudflare-worker',
    version: RUNTIME_VERSION,
    hostname: url.hostname,
    canonical_domain: String(env.CANONICAL_DOMAIN || ''),
    timestamp: new Date().toISOString(),
    dynamic: true,
    api: true,
    edge_rendering: true,
    assets: 'worker-controlled',
    observability: true,
    integrations: {
      stripe: false,
      beacon_webhook: env.PAID_SERVICES_ENABLED === 'true' && Boolean(env.BEACON_ALERTS_WEBHOOK_URL),
      twilio: env.PAID_SERVICES_ENABLED === 'true' && Boolean(env.TWILIO_ACCOUNT_SID && env.TWILIO_AUTH_TOKEN && env.TWILIO_FROM_NUMBER),
      d1: Boolean(env.DB),
      kv: Boolean(env.STUDIO_KV),
      r2: Boolean(env.ASSET_BUCKET),
      firebase: Boolean(env.FIREBASE_PROJECT_ID),
    },
    safety: { real_money_gameplay: false, cash_out: false, harmful_bypass: false },
    billing: { mode: 'DISABLED', checkout: false, subscriptions: false, paid_game_credits: false, cash_out: false },
    realtime: { websocket: Boolean(env.REALTIME_ENABLED), status: env.REALTIME_ENABLED ? 'ENABLED' : 'READY' },
  };
}

function platformStatus(request, env) {
  const manifest = runtimeManifest(request, env);
  return {
    ...manifest,
    status: 'SERVING / RELEASE-LOCKED',
    platform_modules: PLATFORM_MODULES,
    control_planes: ['security','devops','data','safety','ai','commerce','games','rewards','studio','applications'],
    deployment_authority: 'github-cloudflare',
    retired_providers: ['vercel'],
    domain_authority: 'cloudflare',
    release_policy: 'fail-closed',
    production_mutation: isG05MutationAuthorized(env) ? 'G05_ACCEPTED / G06_DEPLOYMENT_LOCKED' : 'FROZEN',
    lkg: isG05MutationAuthorized(env) ? 'REVIEW' : 'PROTECTED',
    gates: currentReleaseGates(env),
    authorization: { production_promotion: false, activation: false, real_money_gameplay: false, cash_out: false, billing: false },
    acceptance_predicate: 'P1..P9 all true required for G02 PASS',
    dynamic_contract: 'active',
  };
}

async function renderDynamicHtml(request, env, response) {
  const contentType = response.headers.get('content-type') || '';
  if (!contentType.includes('text/html') || request.method !== 'GET') return response;
  const html = await response.text();
  const runtime = JSON.stringify({ version: RUNTIME_VERSION, canonical: String(env.CANONICAL_DOMAIN || 'thelingolegacy.com') }).replace(/</g, '\\u003c');
  const injection = `<meta name="lingo-runtime" content="${RUNTIME_VERSION}"><meta name="lingo-dynamic" content="true"><link rel="stylesheet" href="/assets/lingo-design-tokens.css"><link rel="stylesheet" href="/assets/studio-ui-runtime.css"><script defer src="/assets/studio-ui-runtime.js"></script><script>window.__LINGO_RUNTIME__=${runtime};</script>`;
  const rendered = html.includes('</head>') ? html.replace('</head>', `${injection}</head>`) : `${injection}${html}`;
  const headers = new Headers(response.headers);
  headers.set('content-type', 'text/html; charset=utf-8');
  headers.set('cache-control', 'no-store, must-revalidate');
  return new Response(rendered, { status: response.status, statusText: response.statusText, headers });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    try {
      if (isProtectedHoldPath(url.pathname) && env.PROTECTED_HOLD !== 'false') {
        return json({ ok: false, code: 'PROTECTED_HOLD', error: 'This path is unavailable during PROTECTED HOLD.' }, 403, request, env);
      }
      if (isAlwaysLockedPath(url.pathname)) return releaseLockedResponse(request, env);
      if (isMutationRequest(request, url) && !isG05MutationAuthorized(env)) {
        return releaseLockedResponse(request, env);
      }
      if (isRestrictedPublicPath(request.url)) return json({ ok: false, error: 'Not found.' }, 404, request, env);
      if (request.method === 'OPTIONS') return withSecurityHeaders(new Response(null, { status: 204 }), request, env);
      if (url.hostname === `www.${String(env.CANONICAL_DOMAIN || 'thelingolegacy.com').trim().toLowerCase()}`) {
        const canonical = new URL(request.url);
        canonical.hostname = String(env.CANONICAL_DOMAIN || 'thelingolegacy.com').trim().toLowerCase();
        return withSecurityHeaders(Response.redirect(canonical.toString(), 301), request, env);
      }
      if (url.pathname === '/healthz') return withSecurityHeaders(new Response('ok\n', { status: 200, headers: { 'content-type': 'text/plain; charset=utf-8', 'cache-control': 'no-store' } }), request, env);
      if (url.pathname === '/api/v1/runtime' || url.pathname === '/api/v1/platform/manifest') return json(runtimeManifest(request, env), 200, request, env);
      if (url.pathname === '/api/v1/platform/status') return json(platformStatus(request, env), 200, request, env);
      if (url.pathname === '/api/v1/platform/gates') return json({ ok: true, gates: currentReleaseGates(env), fail_closed: true, mutation_freeze: !isG05MutationAuthorized(env), lkg: isG05MutationAuthorized(env) ? 'REVIEW' : 'PROTECTED', generated_at: new Date().toISOString() }, 200, request, env);
      if (url.pathname === '/api/v1/platform/modules') return json({ ok: true, modules: PLATFORM_MODULES, generated_at: new Date().toISOString() }, 200, request, env);
      if (url.pathname === '/api/v1/site/context') return json({ ok: true, runtime: RUNTIME_VERSION, domain: env.CANONICAL_DOMAIN || 'thelingolegacy.com', generated_at: new Date().toISOString(), navigation_mode: 'dynamic', feature_flags: { premium_studio: false, live_ops: false, ask_lingo: false, analytics: false, staging_preview: true } }, 200, request, env);
      if (url.pathname === '/api/create-checkout-session') return await createCheckout(request, env);
      if (url.pathname === '/api/beacon-text-alerts') return await beaconAlerts(request, env);
      if (url.pathname.startsWith('/api/')) return json({ ok: false, error: 'API route not found.' }, 404, request, env);
      const assetResponse = await env.ASSETS.fetch(request);
      return withSecurityHeaders(await renderDynamicHtml(request, env, assetResponse), request, env);
    } catch { return json({ ok: false, error: 'Request could not be completed right now.' }, 500, request, env); }
  },
};