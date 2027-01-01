# LINGOtalent

LINGOtalent is a LINGOworld destination at `/lingotalent/`. It is an X-style social feed built around talent: people can be seen, rated, and hired, with safety controls in the product rather than after the fact.

This document describes the MVP. It is not production activation. G02 stays blocked. The production hold stays in place. No Worker deploy, DNS change, or live LINGO ID login is authorized by this document.

## Architecture

| Layer | Choice |
|---|---|
| Host | Canonical Cloudflare Worker `thelingolegacyv-5` (`worker.js` + `wrangler.jsonc`) |
| UI | Static mobile-first surface in `/lingotalent/` |
| API | `/api/lingotalent/*` handled by `src/lingotalent/handler.mjs` |
| Data | Cloudflare D1 binding `DB` |
| Media | Cloudflare R2 binding `ASSET_BUCKET` |
| Identity | Existing LINGO ID / Firebase ID-token pattern in `src/auth/firebase-id-token.mjs` |

The Worker already reports `d1: Boolean(env.DB)` and `r2: Boolean(env.ASSET_BUCKET)`. LINGOtalent uses those same binding names. `wrangler.jsonc` currently carries a placeholder D1 `database_id` (`00000000-0000-4000-8000-00000000d1d1`) and R2 bucket name `lingotalent-media`. The owner must create the real D1 database and R2 bucket, then replace those placeholders before any deploy. `wrangler.jsonc` stays strict JSON because repository preflight parsers do not accept comments.

Public LINGO ID login remains gated. The MVP does not invent a separate sign-in. Until LINGO ID public login is independently accepted:

- Production and public preview mutations fail closed with `LINGO_ID_GATED` or `LINGO_ID_REQUIRED`.
- Local preview may enable `LINGOTALENT_PREVIEW_IDENTITY=true` with `LINGOTALENT_PREVIEW_SECRET`. That path accepts only labeled SAMPLE accounts and is refused on the production host.

Age attestation is stored as `attested_age` plus `age_assurance_level`. The MVP uses `attested`. Stronger checks can later write `document` or `provider` without changing the account record.

## Product rules

- Members must be 16+ (sixteen or older).
- Accounts under 18 get mature content filtered out by default. The MVP keeps that filter on for under-18 accounts.
- Content may include R-rated language and mature themes.
- Sexual content is forbidden. Posts, replies, bios, opportunities, and DMs are checked. Reports for `sexual_content` hide the target post and enter the moderation queue.
- Only talent who create a profile and opt in (`discoverable = 1`) appear in discovery, scoreboards, and compare. There is no covert people search.
- DMs always use real account identity.
- Anonymous venting is **not** in the MVP. The flag `anonymousVenting` stays `false`. A documented placeholder remains for a later phase.
- Opportunities come only from verified posters, or as clearly labeled links to public openings. Real-world studios are not partners. Listings must never present anyone as an official partner.
- Talent never pays to apply. Pay-to-apply language and payment fields are rejected. Fake casting can be reported.

## Scoreboard and anti-abuse

Everyone signed in can rate opted-in talent.

- One rating per rater per talent
- No self-rating
- Rate limits on ratings, posts, replies, DMs, reports, and applications
- Verified raters weigh 1.5×
- Completed bookings weigh 2×
- Outliers more than 3 points from the median are down-weighted unless tied to a completed booking
- A burst of new unverified accounts rating the same talent in 24 hours is flagged as possible brigading and down-weighted
- Every score includes a visible “why this score” explanation

## Moderation

The MVP includes:

- Report queue for moderators
- Content-rating flag: `general` or `mature`
- Under-18 mature filter
- Term and account blocklist
- Account-to-account blocks

Moderators can action or dismiss reports, hide posts, and add blocklist terms.

## Profile customization

Talent portfolios can store skills, credits, reel/media, and availability. The visual kit includes gradient, animated, and uploaded backgrounds; accent colors; frames; badges; and profile sounds from the original LINGO library. Uploaded backgrounds go through the R2 media path. Sound is opt-in and never autoplays. Interface sounds stay off until the visitor turns Sound on. Motion respects `prefers-reduced-motion` and a Pause motion control. The icon set is original SVG on a 24px grid with a consistent stroke. No star glyphs are used.

## Sample data

Preview seed rows are fictional and labeled `sample = 1` and `SAMPLE` in the UI. They are not real people, bookings, or partners.

Sample handles:

- `mira.voss`
- `andre.cole`
- `jordan.hale` (attested age 17)
- `riley.poster` (verified poster, not discoverable)
- `public.member`
- `mod.preview`

## Later phases (documented only, not built)

- LINGO inbox / email
- Calls
- Money movement through a licensed partner such as Stripe Connect. LINGO never holds balances.
- Anonymous mode, including anonymous venting

## Owner actions before any live use

1. Keep the production hold. Do not deploy from this change.
2. Create a D1 database and R2 bucket for LINGOtalent. Put the real IDs in `wrangler.jsonc`. Do not commit secrets.
3. Apply `migrations/lingotalent/0001_init.sql` and `migrations/lingotalent/0003_profile_visuals.sql` to that D1 database after a separately authorized staging review.
4. Keep LINGO ID public login gated until callback, session, and protected-route checks pass.
5. Set `FIREBASE_PROJECT_ID` only in managed Worker secrets/vars, never in the repo.
6. Leave `LINGOTALENT_PREVIEW_IDENTITY` off in production.
7. Lift the hold only through the existing release gates.

## Local preview

```bash
node scripts/lingotalent-preview.mjs
```

Then open `http://127.0.0.1:8788/lingotalent/`. Use a SAMPLE handle on the gated preview path.

Local evidence for this MVP is recorded in `docs/evidence/2027-01-01-lingotalent-mvp-register.md`. That register is not G02 evidence and does not authorize production.
