/**
 * LINGOtalent content, age and opportunity policy (MVP).
 *
 * Product rules enforced here:
 * - 16+ only. Under 16 is refused.
 * - Mature-rated items are always filtered for 16-17 year olds (no opt-out).
 * - R-rated language is allowed. Sexual content is never allowed.
 * - Talent never pays to apply.
 * - Opportunities come only from verified posters or are clearly labeled public openings.
 * - Real companies are never presented as partners.
 * - Anonymous venting is not part of this MVP and is never allowed in DMs.
 */

export const LINGOTALENT_POLICY = Object.freeze({
  product: 'LINGOtalent',
  route: '/lingotalent/',
  minAge: 16,
  matureAge: 18,
  sexualContentAllowed: false,
  profanityAllowed: true,
  talentPaysToApply: false,
  realCompanyPartnerships: false,
  anonymousVenting: false,
  directMessages: false,
});

export const AGE_BANDS = Object.freeze({
  BLOCKED: 'blocked',
  MINOR: 'minor',
  ADULT: 'adult',
});

/** Parse a self-attested age. Returns an integer 0-120 or null. */
export function parseAge(value) {
  if (value === null || value === undefined || value === '') return null;
  if (typeof value === 'boolean') return null;
  const text = String(value).trim();
  if (!/^\d{1,3}$/.test(text)) return null;
  const age = Number(text);
  if (!Number.isInteger(age) || age < 0 || age > 120) return null;
  return age;
}

/** Age band for an attested age: blocked (<16 or unknown), minor (16-17), adult (18+). */
export function ageBand(value) {
  const age = parseAge(value);
  if (age === null || age < LINGOTALENT_POLICY.minAge) return AGE_BANDS.BLOCKED;
  if (age < LINGOTALENT_POLICY.matureAge) return AGE_BANDS.MINOR;
  return AGE_BANDS.ADULT;
}

/**
 * Mature content is visible only to adults. The under-18 filter cannot be
 * switched off: there is deliberately no option to override it.
 */
export function canViewMature(value) {
  return ageBand(value) === AGE_BANDS.ADULT;
}

export function filterByAge(items, attestedAge) {
  const list = Array.isArray(items) ? items : [];
  if (canViewMature(attestedAge)) return list;
  return list.filter((item) => String(item?.content_rating || item?.contentRating || 'general') !== 'mature');
}

// ---------------------------------------------------------------------------
// Content filter
// ---------------------------------------------------------------------------

const LEET = Object.freeze({ '0': 'o', '1': 'i', '3': 'e', '4': 'a', '5': 's', '7': 't', '@': 'a', '$': 's', '!': 'i', '|': 'i' });

/** Lowercase, undo common leetspeak, strip accents. Keeps spaces. */
const PROFANITY_RE = /\b(fuck\w*|shit\w*|bitch\w*|damn\w*|asshole|bastard|crap|piss\w*|dickhead|motherfuck\w*|goddamn)\b/;

/** True when text contains strong language. Used only to tag content as mature, never to block it. */
export function hasStrongLanguage(input) {
  return PROFANITY_RE.test(normalizeText(input));
}

export function normalizeText(input) {
  return String(input ?? '')
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[013457@$!|]/g, (ch) => LEET[ch] || ch);
}

// Sexual-content terms and phrases. Profanity on its own is intentionally absent:
// R-rated language is allowed by product rule.
const SEXUAL_TERMS = [
  'sex', 'sexy', 'sexual', 'sexuality', 'sexting', 'sext', 'porn', 'porno', 'pornography', 'pornographic',
  'xxx', 'nsfw', 'nude', 'nudes', 'nudity', 'naked', 'erotic', 'erotica', 'fetish', 'bdsm', 'kink', 'kinky',
  'orgasm', 'horny', 'hentai', 'onlyfans', 'escort', 'escorts', 'stripper', 'strippers', 'striptease',
  'lingerie shoot', 'boudoir', 'topless', 'bottomless', 'explicit content', 'adult content', 'adult film',
  'adult video', 'cam girl', 'camgirl', 'hookup', 'hook up', 'one night stand', 'booty call',
  'friends with benefits', 'sugar daddy', 'sugar baby', 'seduce', 'seductive', 'seduction', 'aroused',
  'intercourse', 'genital', 'genitals', 'genitalia', 'penis', 'vagina', 'boobs', 'boob', 'tits', 'nipple',
  'nipples', 'blowjob', 'handjob', 'masturbate', 'masturbation', 'orgy', 'threesome', 'milf', 'dildo',
  'vibrator', 'cum', 'jizz', 'slut', 'slutty', 'whore', 'hoe', 'thirst trap', 'nudeswap', 'lewd',
];

// Sexual solicitation patterns aimed at performers (casting-couch style abuse).
const SEXUAL_PATTERNS = [
  /\bsex\w*\s+(scene|tape|work|worker|appeal)\b/,
  /\b(send|show|post)\s+(me\s+)?(your\s+)?(nudes?|pics?)\b/,
  /\bin\s+exchange\s+for\s+(favou?rs|sexual)\b/,
  /\bprivate\s+(show|dance|session)s?\b/,
];

function termRegex(term) {
  const escaped = term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  // Allow separators between letters to catch "s.e.x" / "s e x" / "s-e-x" for short terms.
  if (!term.includes(' ') && term.length <= 5) {
    return new RegExp(`\\b${term.split('').join('[\\s._*-]?')}\\b`);
  }
  return new RegExp(`\\b${escaped.replace(/\s+/g, '\\s+')}\\b`);
}

const SEXUAL_REGEXES = SEXUAL_TERMS.map((term) => ({ term, re: termRegex(term) }));

/**
 * Basic sexual-content filter. Returns { allowed, reasons, matches }.
 * Matches are category labels, never echoed user text.
 */
export function checkContent(input) {
  const text = normalizeText(input);
  const collapsed = text.replace(/(.)\1{2,}/g, '$1$1');
  const matches = new Set();
  for (const { term, re } of SEXUAL_REGEXES) {
    if (re.test(text) || re.test(collapsed)) matches.add(term);
  }
  for (const re of SEXUAL_PATTERNS) {
    if (re.test(text)) matches.add('sexual solicitation');
  }
  return {
    allowed: matches.size === 0,
    reasons: matches.size ? ['Sexual content is not allowed on LINGOtalent.'] : [],
    matches: [...matches],
  };
}

// ---------------------------------------------------------------------------
// Opportunities
// ---------------------------------------------------------------------------

export const OPPORTUNITY_SOURCE_LABELS = Object.freeze({
  verified_poster: 'Verified poster',
  public_opening: 'Public opening',
});

const PAYMENT_FIELDS = ['fee', 'application_fee', 'applicationFee', 'price', 'cost', 'payment', 'payment_required', 'paymentRequired', 'deposit'];

/**
 * Validate an opportunity before it can be listed.
 * - source must be verified_poster (poster verified) or public_opening (labeled, with a public source URL)
 * - no application fee of any kind
 * - no partnership claims
 * - no sexual content
 */
export function validateOpportunity(opportunity) {
  const errors = [];
  const o = opportunity || {};
  const source = String(o.source_type || '');
  if (!Object.hasOwn(OPPORTUNITY_SOURCE_LABELS, source)) {
    errors.push('Opportunity source must be a verified poster or a labeled public opening.');
  }
  if (source === 'verified_poster' && o.poster_verified !== true) {
    errors.push('Verified-poster opportunities require a verified poster.');
  }
  if (source === 'public_opening') {
    if (o.public_opening_labeled !== true) errors.push('Public openings must be clearly labeled.');
    if (!/^https:\/\//.test(String(o.public_source_url || ''))) errors.push('Public openings must cite their public source.');
  }
  for (const field of PAYMENT_FIELDS) {
    const value = o[field];
    if (value !== undefined && value !== null && value !== false && value !== 0 && value !== '0' && value !== '') {
      errors.push('Talent never pays to apply: application fees are not allowed.');
      break;
    }
  }
  if (o.claims_partnership === true || /\b(official\s+)?partner(ship)?\b/i.test(String(o.partner_label || ''))) {
    errors.push('Opportunities must not present any company as a LINGOtalent partner.');
  }
  const content = checkContent([o.title, o.summary, o.organization].filter(Boolean).join(' '));
  if (!content.allowed) errors.push(...content.reasons);
  return { ok: errors.length === 0, errors: [...new Set(errors)] };
}

export function presentOpportunity(o) {
  return {
    ...o,
    source_label: OPPORTUNITY_SOURCE_LABELS[o.source_type] || 'Unverified',
    apply_cost: 'Free to apply',
    partnership: 'Not a LINGOtalent partner',
  };
}
