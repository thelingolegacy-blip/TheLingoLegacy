const JSON_HEADERS = Object.freeze({
  'content-type': 'application/json; charset=utf-8',
  'cache-control': 'no-store',
  'x-content-type-options': 'nosniff',
});
const MAX_BODY_BYTES = 8 * 1024;
const SAFE_METHODS = new Set(['GET', 'HEAD', 'OPTIONS']);
const MUTATION_ROUTES = Object.freeze([
  '/api/hub/votes',
  '/api/hub/submissions',
  '/api/hub/moderation',
  '/api/realtime/ticket',
  '/api/media/ingest',
  '/api/media/upload',
]);

function json(body, status, requestId, cors = {}) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...JSON_HEADERS, 'x-request-id': requestId, ...cors },
  });
}

function normalizePath(pathname) {
  if (typeof pathname !== 'string' || !pathname.startsWith('/')) return null;
  let decoded;
  try {
    decoded = decodeURIComponent(pathname);
  } catch {
    return null;
  }
  if (decoded.includes('%') || decoded.includes('\\')
    || /[\u0000-\u001f\u007f]/.test(decoded)) return null;
  const segments = decoded.split('/');
  if (segments.some((segment) => segment === '.' || segment === '..')) return null;
  return `/${segments.filter(Boolean).join('/')}`.toLowerCase();
}

function matchesRoute(path, route) {
  return path === route || path.startsWith(`${route}/`);
}

function isMutation(request, path) {
  if (request.method.toUpperCase() === 'OPTIONS') return false;
  if (path === null) return true;
  if (MUTATION_ROUTES.some((route) => matchesRoute(path, route))) return true;
  if ([
    'x-http-method-override',
    'x-method-override',
    'x-http-method',
    'x-method',
  ].some((name) => request.headers.has(name))) return true;
  if (new URL(request.url).searchParams.has('_method')) return true;
  return !SAFE_METHODS.has(request.method.toUpperCase());
}

function corsFor(request, allowedOrigins) {
  const origin = request.headers.get('origin');
  if (!origin) return { ok: true, headers: {} };
  if (!allowedOrigins.has(origin)) return { ok: false, headers: {} };
  return {
    ok: true,
    headers: {
      'access-control-allow-origin': origin,
      'access-control-allow-methods': 'GET,POST,OPTIONS',
      'access-control-allow-headers': 'Content-Type, Authorization, Idempotency-Key',
      'access-control-max-age': '600',
      vary: 'Origin',
    },
  };
}

async function readJson(request) {
  const contentType = (request.headers.get('content-type') || '')
    .split(';', 1)[0].trim().toLowerCase();
  if (contentType !== 'application/json') {
    return { ok: false, status: 415, code: 'UNSUPPORTED_MEDIA_TYPE' };
  }
  const contentLength = request.headers.get('content-length');
  if (contentLength !== null) {
    if (!/^\d+$/.test(contentLength)) {
      return { ok: false, status: 400, code: 'INVALID_CONTENT_LENGTH' };
    }
    if (Number(contentLength) > MAX_BODY_BYTES) {
      return { ok: false, status: 413, code: 'BODY_TOO_LARGE' };
    }
  }
  if (!request.body) return { ok: false, status: 400, code: 'BODY_REQUIRED' };

  const reader = request.body.getReader();
  const chunks = [];
  let total = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      total += value.byteLength;
      if (total > MAX_BODY_BYTES) {
        await reader.cancel();
        return { ok: false, status: 413, code: 'BODY_TOO_LARGE' };
      }
      chunks.push(value);
    }
  } catch {
    return { ok: false, status: 400, code: 'BODY_UNREADABLE' };
  }
  const bytes = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.byteLength;
  }
  let value;
  try {
    value = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(bytes));
  } catch {
    return { ok: false, status: 400, code: 'INVALID_JSON' };
  }
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    return { ok: false, status: 400, code: 'INVALID_JSON_OBJECT' };
  }
  return { ok: true, value };
}

/**
 * Creates an isolated TV/Hub request handler.
 *
 * The injected adapters are intentionally mandatory: identity verification,
 * account-state/revocation checks, SAAAE authorization, rate limiting, and
 * transactional persistence cannot silently degrade to client-side checks.
 */
export function createTvCommunityHubHandler({
  firebaseProjectId,
  verifyIdentity,
  isAccountActive,
  authorize,
  isMutationAuthorized,
  rateLimit,
  repository,
  issueRealtimeTicket,
  allowedOrigins = [],
  requestId = () => crypto.randomUUID(),
}) {
  const originSet = new Set(allowedOrigins);
  return {
    async fetch(request) {
      const id = requestId();
      const url = new URL(request.url);
      const path = normalizePath(url.pathname);
      const cors = corsFor(request, originSet);
      if (!cors.ok) return json({ ok: false, code: 'ORIGIN_DENIED' }, 403, id);

      if (request.method.toUpperCase() === 'OPTIONS') {
        return new Response(null, {
          status: 204,
          headers: {
            ...cors.headers,
            'cache-control': 'no-store',
            'x-request-id': id,
          },
        });
      }

      if (path === null) return json({ ok: false, code: 'INVALID_PATH' }, 400, id, cors.headers);
      const mutation = isMutation(request, path);
      if (mutation) {
        let authorized = false;
        try { authorized = await isMutationAuthorized(); } catch { authorized = false; }
        if (!authorized) {
          return json({
            ok: false,
            code: 'RELEASE_LOCKED',
            error: 'This operation is unavailable while release authorization is withheld.',
          }, 423, id, cors.headers);
        }
      }

      const identityReady = Boolean(
        firebaseProjectId
        && typeof verifyIdentity === 'function'
        && typeof isAccountActive === 'function'
        && typeof authorize === 'function'
        && typeof rateLimit === 'function'
      );
      if (!identityReady) {
        return json({ ok: false, code: 'SERVICE_NOT_CONFIGURED' }, 503, id, cors.headers);
      }

      const isTvRead = path === '/api/tv/next-segment' && request.method === 'GET';
      const isHubRead = path === '/api/hub/feed' && request.method === 'GET';
      const isVote = path === '/api/hub/votes' && request.method === 'POST';
      const isTicket = path === '/api/realtime/ticket' && request.method === 'POST';
      if (!isTvRead && !isHubRead && !isVote && !isTicket) {
        return json({ ok: false, code: 'NOT_FOUND' }, 404, id, cors.headers);
      }

      if (isTvRead && typeof repository?.getNextSegment !== 'function') {
        return json({ ok: false, code: 'SERVICE_NOT_CONFIGURED' }, 503, id, cors.headers);
      }
      if (isHubRead && typeof repository?.getCommunityFeed !== 'function') {
        return json({ ok: false, code: 'SERVICE_NOT_CONFIGURED' }, 503, id, cors.headers);
      }
      if (isVote && typeof repository?.createVoteTransactional !== 'function') {
        return json({ ok: false, code: 'SERVICE_NOT_CONFIGURED' }, 503, id, cors.headers);
      }
      if (isTicket && typeof issueRealtimeTicket !== 'function') {
        return json({ ok: false, code: 'SERVICE_NOT_CONFIGURED' }, 503, id, cors.headers);
      }

      const channelId = isTvRead ? (url.searchParams.get('channel_id') || '') : '';
      if (isTvRead && !/^[a-zA-Z0-9_-]{1,80}$/.test(channelId)) {
        return json({ ok: false, code: 'INVALID_CHANNEL_ID' }, 400, id, cors.headers);
      }

      const authorization = request.headers.get('authorization') || '';
      const match = /^Bearer ([A-Za-z0-9._~-]{1,12000})$/.exec(authorization);
      if (!match) return json({ ok: false, code: 'UNAUTHENTICATED' }, 401, id, cors.headers);

      let identity;
      try { identity = await verifyIdentity(match[1], firebaseProjectId); } catch { identity = null; }
      if (!identity?.ok || typeof identity.uid !== 'string' || !identity.uid) {
        return json({ ok: false, code: 'INVALID_IDENTITY' }, 401, id, cors.headers);
      }
      if (identity.claims?.role !== 'authenticated') {
        return json({ ok: false, code: 'SUPABASE_ROLE_CLAIM_REQUIRED' }, 403, id, cors.headers);
      }

      let active = false;
      try { active = await isAccountActive(identity.uid); } catch { active = false; }
      if (!active) return json({ ok: false, code: 'ACCOUNT_UNAVAILABLE' }, 403, id, cors.headers);

      const permission = isTvRead ? 'tv:watch'
        : isHubRead ? 'hub:read'
          : isVote ? 'hub:vote' : 'realtime:connect';

      let rateAllowed = false;
      try {
        rateAllowed = await rateLimit({
          uid: identity.uid,
          ip: request.headers.get('cf-connecting-ip') || '',
          action: permission,
        });
      } catch {
        return json({ ok: false, code: 'RATE_LIMIT_UNAVAILABLE' }, 503, id, cors.headers);
      }
      if (!rateAllowed) return json({ ok: false, code: 'RATE_LIMITED' }, 429, id, cors.headers);

      let allowed = false;
      try {
        allowed = await authorize({
          uid: identity.uid,
          permission,
          resourceId: isTvRead ? channelId : undefined,
        });
      } catch { allowed = false; }
      if (!allowed) return json({ ok: false, code: 'FORBIDDEN' }, 403, id, cors.headers);

      if (isTvRead) {
        try {
          const segment = await repository.getNextSegment({ channelId, uid: identity.uid, accessToken: match[1] });
          if (!segment) return json({ ok: false, code: 'SEGMENT_NOT_FOUND' }, 404, id, cors.headers);
          return json({ segment }, 200, id, cors.headers);
        } catch {
          return json({ ok: false, code: 'DATA_UNAVAILABLE' }, 503, id, cors.headers);
        }
      }

      if (isHubRead) {
        try {
          const feed = await repository.getCommunityFeed({ uid: identity.uid, accessToken: match[1], limit: 25 });
          return json(feed, 200, id, cors.headers);
        } catch {
          return json({ ok: false, code: 'DATA_UNAVAILABLE' }, 503, id, cors.headers);
        }
      }

      if (isVote) {
        const idempotencyKey = request.headers.get('idempotency-key') || '';
        if (!/^[a-f0-9]{32}$/.test(idempotencyKey)) {
          return json({ ok: false, code: 'INVALID_IDEMPOTENCY_KEY' }, 400, id, cors.headers);
        }
        const parsed = await readJson(request);
        if (!parsed.ok) return json({ ok: false, code: parsed.code }, parsed.status, id, cors.headers);
        const submissionId = parsed.value.submission_id;
        if (typeof submissionId !== 'string' || !/^[a-zA-Z0-9_-]{1,128}$/.test(submissionId)
          || parsed.value.vote !== 'UP') {
          return json({ ok: false, code: 'INVALID_VOTE' }, 400, id, cors.headers);
        }
        try {
          const result = await repository.createVoteTransactional({
            uid: identity.uid,
            submissionId,
            vote: 'UP',
            idempotencyKey,
            accessToken: match[1],
          });
          return json(result, result?.statusCode === 409 ? 409 : 201, id, cors.headers);
        } catch {
          return json({ ok: false, code: 'VOTE_UNAVAILABLE' }, 503, id, cors.headers);
        }
      }

      const ticketRequest = await readJson(request);
      if (!ticketRequest.ok) {
        return json({ ok: false, code: ticketRequest.code }, ticketRequest.status, id, cors.headers);
      }
      if (Object.keys(ticketRequest.value).length !== 0) {
        return json({ ok: false, code: 'INVALID_TICKET_REQUEST' }, 400, id, cors.headers);
      }

      try {
        const ticket = await issueRealtimeTicket({
          uid: identity.uid,
          environment: 'staging',
          audience: 'lingo-bus',
          origin: cors.headers['access-control-allow-origin'] || 'native-app',
          scopes: ['tv.rotation.updated', 'hub.feed.updated'],
          ttlSeconds: 60,
        });
        const expiresAt = typeof ticket?.expires_at === 'string'
          ? Date.parse(ticket.expires_at)
          : Number.NaN;
        const now = Date.now();
        if (!ticket || typeof ticket.ticket !== 'string'
          || ticket.ticket.length < 16 || ticket.ticket.length > 4096
          || /[\s\x00-\x1f]/.test(ticket.ticket)
          || !Number.isFinite(expiresAt)
          || expiresAt <= now
          || expiresAt > now + 65_000) {
          return json({ ok: false, code: 'TICKET_UNAVAILABLE' }, 503, id, cors.headers);
        }
        return json(ticket, 200, id, cors.headers);
      } catch {
        return json({ ok: false, code: 'TICKET_UNAVAILABLE' }, 503, id, cors.headers);
      }
    },
  };
}
