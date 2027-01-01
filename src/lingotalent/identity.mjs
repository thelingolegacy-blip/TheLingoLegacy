import { verifyFirebaseIdToken } from '../auth/firebase-id-token.mjs';
import { readRuntimeFlags } from './flags.mjs';

const PREVIEW_PREFIX = 'ltpreview.';

function bytesToHex(bytes) {
  return [...bytes].map((byte) => byte.toString(16).padStart(2, '0')).join('');
}

export async function sha256Hex(value) {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value));
  return bytesToHex(new Uint8Array(digest));
}

export function randomId(prefix) {
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  return `${prefix}_${bytesToHex(bytes)}`;
}

async function hmacSign(secret, payload) {
  const key = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign'],
  );
  const signature = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(payload));
  return bytesToHex(new Uint8Array(signature));
}

export async function issuePreviewToken(secret, accountId, expiresAt) {
  const payload = `${accountId}.${expiresAt}`;
  const signature = await hmacSign(secret, payload);
  return `${PREVIEW_PREFIX}${payload}.${signature}`;
}

export async function readPreviewToken(secret, token) {
  if (typeof token !== 'string' || !token.startsWith(PREVIEW_PREFIX)) return null;
  const parts = token.slice(PREVIEW_PREFIX.length).split('.');
  if (parts.length !== 3) return null;
  const [accountId, expiresRaw, signature] = parts;
  const expiresAt = Number(expiresRaw);
  if (!accountId || !Number.isFinite(expiresAt) || expiresAt <= Date.now()) return null;
  const expected = await hmacSign(secret, `${accountId}.${expiresAt}`);
  if (expected !== signature) return null;
  return { accountId, expiresAt, preview: true };
}

export function readBearer(request) {
  const header = request.headers.get('authorization') || '';
  const match = header.match(/^Bearer\s+(.+)$/i);
  return match ? match[1].trim() : '';
}

/**
 * Resolve LINGO ID / Firebase identity, or a gated preview session.
 * Public LINGO ID login stays gated; this never invents a separate sign-in.
 */
export async function resolveIdentity(request, env, store) {
  const flags = readRuntimeFlags(env);
  const token = readBearer(request);
  if (!token) return { ok: false, code: 'LINGO_ID_REQUIRED', status: 401 };

  if (token.startsWith(PREVIEW_PREFIX)) {
    if (!flags.previewIdentity) {
      return { ok: false, code: 'PREVIEW_IDENTITY_DISABLED', status: 403 };
    }
    const secret = String(env.LINGOTALENT_PREVIEW_SECRET || '');
    if (secret.length < 16) {
      return { ok: false, code: 'PREVIEW_SECRET_MISSING', status: 503 };
    }
    const preview = await readPreviewToken(secret, token);
    if (!preview) return { ok: false, code: 'INVALID_SESSION', status: 401 };
    const session = await store.first(
      'SELECT * FROM lingotalent_sessions WHERE token_hash = ? AND expires_at > ?',
      [await sha256Hex(token), Date.now()],
    );
    if (!session) return { ok: false, code: 'INVALID_SESSION', status: 401 };
    return { ok: true, subject: `preview:${preview.accountId}`, preview: true, accountId: preview.accountId };
  }

  if (!flags.identityConfigured) {
    return { ok: false, code: 'LINGO_ID_GATED', status: 403 };
  }

  const verified = await verifyFirebaseIdToken(token, env.FIREBASE_PROJECT_ID);
  if (!verified.ok) {
    return { ok: false, code: verified.code || 'INVALID_TOKEN', status: 401 };
  }
  return { ok: true, subject: verified.uid, preview: false, claims: verified.claims };
}
