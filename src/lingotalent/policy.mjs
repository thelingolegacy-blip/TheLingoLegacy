import { LINGOTALENT_FLAGS } from './flags.mjs';

const SEXUAL_PATTERNS = [
  /\b(porn|pornography|xxx|nsfw sex|onlyfans|nude(?:s|ity)?|naked sex)\b/i,
  /\b(sexual(?:ly)?|intercourse|orgasm|erotic|fetish|bdsm)\b/i,
  /\b(blowjob|handjob|cumshot|deepthroat)\b/i,
  /\b(escort service|happy ending massage)\b/i,
];

const MATURE_PATTERNS = [
  /\b(fuck|shit|bitch|asshole|damn|hell|bastard)\b/i,
  /\b(blood|murder|kill(?:ing)?|gore|overdose)\b/i,
  /\b(drug deal|cocaine|heroin)\b/i,
];

const PAY_TO_APPLY_PATTERNS = [
  /\b(pay to apply|application fee|processing fee|send (?:a )?deposit|wire (?:the )?fee)\b/i,
  /\b(talent must pay|upfront payment required)\b/i,
];

export const REPORT_REASONS = Object.freeze([
  'sexual_content',
  'underage_risk',
  'harassment',
  'fake_casting',
  'pay_to_apply',
  'impersonation',
  'spam',
  'other',
]);

export const SOUND_LIBRARY = Object.freeze([
  { id: 'legacy-chime', name: 'Legacy chime', license: 'original-lingo', description: 'Soft original two-note chime.' },
  { id: 'studio-pulse', name: 'Studio pulse', license: 'original-lingo', description: 'Low original pulse for portfolio pages.' },
  { id: 'night-reel', name: 'Night reel', license: 'original-lingo', description: 'Quiet original motif for evening profiles.' },
  { id: 'house-lights', name: 'House lights', license: 'original-lingo', description: 'Warm original rise for a stage entrance.' },
  { id: 'cue-bell', name: 'Cue bell', license: 'original-lingo', description: 'Short original cue for a ready profile.' },
  { id: 'warm-room', name: 'Warm room', license: 'original-lingo', description: 'Low original room tone, played only on request.' },
]);

export const THEME_LIBRARY = Object.freeze([
  { id: 'obsidian', name: 'Obsidian stage' },
  { id: 'crimson', name: 'Crimson house' },
  { id: 'goldline', name: 'Gold line' },
  { id: 'royal', name: 'Royal night' },
  { id: 'cue', name: 'Cue teal' },
]);

export const BACKGROUND_LIBRARY = Object.freeze([
  { id: 'crimson-veil', name: 'Crimson veil', kind: 'image', src: '/lingotalent/backgrounds/crimson-veil.svg' },
  { id: 'gold-atelier', name: 'Gold atelier', kind: 'image', src: '/lingotalent/backgrounds/gold-atelier.svg' },
  { id: 'night-grid', name: 'Night grid', kind: 'image', src: '/lingotalent/backgrounds/night-grid.svg' },
  { id: 'wine-gradient', name: 'Wine gradient', kind: 'gradient' },
  { id: 'amber-gradient', name: 'Amber gradient', kind: 'gradient' },
  { id: 'cue-gradient', name: 'Cue gradient', kind: 'gradient' },
  { id: 'aurora-stage', name: 'Aurora stage', kind: 'animated' },
  { id: 'pulse-grid', name: 'Pulse grid', kind: 'animated' },
  { id: 'velvet-drift', name: 'Velvet drift', kind: 'animated' },
  { id: 'custom-upload', name: 'Uploaded image', kind: 'upload' },
]);

export const ACCENT_LIBRARY = Object.freeze([
  { id: 'crimson', name: 'Crimson', value: '#e21b3c' },
  { id: 'gold', name: 'Gold', value: '#e8bd75' },
  { id: 'ivory', name: 'Ivory', value: '#f7f5f2' },
  { id: 'cue', name: 'Cue teal', value: '#3ad0c4' },
  { id: 'royal', name: 'Royal', value: '#a58ae8' },
]);

export const FRAME_LIBRARY = Object.freeze([
  { id: 'none', name: 'No frame' },
  { id: 'gold-line', name: 'Gold line' },
  { id: 'crimson-ring', name: 'Crimson ring' },
  { id: 'ivory-plate', name: 'Ivory plate' },
]);

export const BADGE_LIBRARY = Object.freeze([
  { id: 'none', name: 'No badge' },
  { id: 'open-for-hire', name: 'Open for hire' },
  { id: 'verified-craft', name: 'Verified craft' },
  { id: 'sample-preview', name: 'Sample preview' },
]);

export function containsSexualContent(text) {
  const value = String(text || '');
  return SEXUAL_PATTERNS.some((pattern) => pattern.test(value));
}

export function inferContentRating(text, requested) {
  if (requested === 'mature' || requested === 'general') {
    if (requested === 'general' && MATURE_PATTERNS.some((pattern) => pattern.test(String(text || '')))) {
      return 'mature';
    }
    return requested;
  }
  return MATURE_PATTERNS.some((pattern) => pattern.test(String(text || ''))) ? 'mature' : 'general';
}

export function containsPayToApplyLanguage(text) {
  return PAY_TO_APPLY_PATTERNS.some((pattern) => pattern.test(String(text || '')));
}

export function hitsBlocklist(text, terms) {
  const haystack = String(text || '').toLowerCase();
  return (terms || []).some((term) => term && haystack.includes(String(term).toLowerCase()));
}

export function assertAllowedText(text, { terms = [], field = 'text' } = {}) {
  const value = String(text || '').trim();
  if (!value) return { ok: false, code: 'TEXT_REQUIRED', error: `${field} is required.` };
  if (containsSexualContent(value)) {
    return { ok: false, code: 'SEXUAL_CONTENT_FORBIDDEN', error: 'Sexual content is not allowed on LINGOtalent.' };
  }
  if (hitsBlocklist(value, terms)) {
    return { ok: false, code: 'BLOCKLIST_HIT', error: 'This text matches the LINGOtalent blocklist.' };
  }
  return { ok: true, value };
}

export function isUnder18(account) {
  return Number(account?.attested_age) < LINGOTALENT_FLAGS.matureAge;
}

export function canViewMature(account, { matureFilterOn = true } = {}) {
  if (!account) return false;
  if (!isUnder18(account)) return true;
  return matureFilterOn === false;
}

export function filterByAge(items, account, options) {
  if (canViewMature(account, options)) return items;
  return items.filter((item) => item.content_rating !== 'mature' && item.contentRating !== 'mature');
}

export function normalizeHandle(value) {
  return String(value || '').trim().toLowerCase().replace(/[^a-z0-9._-]/g, '').slice(0, 24);
}

export function isValidHandle(handle) {
  return /^[a-z0-9][a-z0-9._-]{1,23}$/.test(handle);
}
