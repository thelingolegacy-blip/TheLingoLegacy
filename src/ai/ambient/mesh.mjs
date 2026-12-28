// LL-AI-AMBIENT-001: local-first, dependency-free policy primitives.
export const TARGETS = Object.freeze(['Mr.LINGO','askLINGO']);
export const TYPES = Object.freeze(['read_sync','podcast_brief','qa_pack','batch_voice','format_clean','corridor_pack_build','field_log_export','voice_wakeup_route']);
export const hex = b => Array.from(new Uint8Array(b), x => x.toString(16).padStart(2,'0')).join('');
export const sha256 = async value => hex(await crypto.subtle.digest('SHA-256', typeof value === 'string' ? new TextEncoder().encode(value) : value));
export const token = () => hex(crypto.getRandomValues(new Uint8Array(32)));
export function providerRoute(request, adapters) {
  if (request.mode !== 'local_byo') throw Error('PAID_DISABLED');
  const preferred = request.provider ?? 'local';
  if (!['local','web_speech','byok'].includes(preferred)) throw Error('PROVIDER_DISABLED');
  const adapter = adapters[preferred];
  if (!adapter || adapter.available !== true) throw Error('PROVIDER_UNAVAILABLE');
  if (preferred === 'byok' && request.costConsent !== true) throw Error('BYOK_CONSENT_REQUIRED');
  return adapter;
}
export function resolveScreen(registry, alias, pairedIds) {
  const matches = registry.screens.filter(s => s.id === alias || s.alias.includes(alias.toLowerCase()));
  if (matches.length !== 1 || !pairedIds.includes(matches[0].id)) throw Error('SCREEN_NOT_PAIRED');
  return matches[0];
}
const fields = ['event','wake_target','target_screen_id','mode','nonce','issued_at','ttl_sec'];
const bytes = e => new TextEncoder().encode(JSON.stringify(fields.map(k => e[k])));
export async function signWake(event, key) {
  return hex(await crypto.subtle.sign('HMAC',key,bytes(event)));
}
export async function verifyWake(event, screen, key, consumeNonce, now = Date.now()) {
  if (!event || Object.keys(event).some(k => ![...fields,'sig'].includes(k)) ||
    event.event !== 'wake_popup' || !TARGETS.includes(event.wake_target) ||
    event.target_screen_id !== screen.id || event.mode !== 'voice_qa' ||
    !/^[a-f0-9]{64}$/.test(event.sig ?? '') || !/^[a-f0-9]{64}$/.test(event.nonce ?? '') ||
    !Number.isInteger(event.ttl_sec) || event.ttl_sec < 1 || event.ttl_sec > screen.max_ttl_sec) throw Error('INVALID_WAKE');
  const issued = Date.parse(event.issued_at);
  if (!Number.isFinite(issued) || issued > now || issued + event.ttl_sec * 1000 <= now) throw Error('WAKE_EXPIRED');
  const signature = Uint8Array.from(event.sig.match(/../g), x=>parseInt(x,16));
  if (!await crypto.subtle.verify('HMAC',key,signature,bytes(event))) throw Error('INVALID_SIGNATURE');
  if (!await consumeNonce(event.nonce, issued + event.ttl_sec * 1000)) throw Error('WAKE_REPLAY');
  return { target: screen.id, privacy_mask: screen.privacy_mask !== false,
    action: screen.allow_auto_popup === true ? 'popup' : 'manual_card', transport: screen.transport };
}
export function freshness(layer, now = Date.now()) {
  const effective = Date.parse(layer?.effective_at), expires = Date.parse(layer?.expires_at);
  return layer?.source && Number.isFinite(effective) && Number.isFinite(expires) && effective <= now && now < expires
    ? 'CACHED_ADVISORY' : 'STALE_CURRENT_STATUS_UNKNOWN';
}
export async function verifyPack(manifest, readFile, now = Date.now()) {
  if (manifest.offline_ready !== true || !Array.isArray(manifest.files) || !manifest.files.length ||
      !manifest.pack_id || !manifest.version) throw Error('INVALID_PACK');
  const seen = new Set();
  for (const f of manifest.files) {
    if (typeof f.path !== 'string' || !/^[a-zA-Z0-9_/-]+(?:\.[a-zA-Z0-9_-]+)?$/.test(f.path) ||
        f.path.startsWith('/') || f.path.split('/').some(x=>!x||x==='..') ||
        seen.has(f.path) || !/^[a-f0-9]{64}$/.test(f.sha256)) throw Error('INVALID_PACK_FILE');
    seen.add(f.path);
    if (await sha256(await readFile(f.path)) !== f.sha256) throw Error('PACK_INTEGRITY');
  }
  for (const path of Object.values(manifest.layers ?? {})) if (!seen.has(path)) throw Error('MISSING_LAYER');
  return { integrity: 'verified', airspace: freshness(manifest.airspace,now), flight_authorization: false };
}
export function checkpoint(position, point, consent) {
  if (consent !== true) throw Error('LOCATION_CONSENT_REQUIRED');
  for (const p of [position,point]) if (!Number.isFinite(p.lat) || Math.abs(p.lat)>90 || !Number.isFinite(p.lon)||Math.abs(p.lon)>180) throw Error('INVALID_POSITION');
  if (!Number.isFinite(position.accuracy_m)||position.accuracy_m<0||!Number.isFinite(point.radius_m)||point.radius_m<=0) throw Error('INVALID_RADIUS');
  const rad=x=>x*Math.PI/180;
  const a=Math.sin(rad(point.lat-position.lat)/2)**2+Math.cos(rad(position.lat))*Math.cos(rad(point.lat))*Math.sin(rad(point.lon-position.lon)/2)**2;
  const meters=6371000*2*Math.asin(Math.sqrt(Math.min(1,a)));
  return { triggered: meters+position.accuracy_m<=point.radius_m, distance_m:meters };
}
export function platformFallback(platform, consent, foreground) {
  if (!consent) return 'manual_card';
  if (['ios','ipados','web','webos'].includes(platform) && !foreground) return 'manual_card';
  if (platform==='vehicle') return 'audio_only_when_permitted';
  return foreground ? 'in_app_card' : 'manual_card';
}
export function exportText(text, timedSegments) {
  if (typeof text !== 'string' || !text.trim()) throw Error('EMPTY_TEXT');
  const stamp = ms => new Date(ms).toISOString().slice(11,23).replace('.',',');
  let last=0;
  const srt=timedSegments.map((s,i)=>{
    if (!Number.isInteger(s.start_ms)||!Number.isInteger(s.end_ms)||s.start_ms<last||s.end_ms<=s.start_ms||s.end_ms>=86400000||typeof s.text!=='string'||!s.text.trim()) throw Error('INVALID_TIMING');
    last=s.end_ms;return (i+1)+'\n'+stamp(s.start_ms)+' --> '+stamp(s.end_ms)+'\n'+s.text.replace(/\r?\n/g,' ')+'\n';
  }).join('\n');
  return {md:text,srt};
}
