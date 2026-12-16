# Cloudflare route inventory — observed snapshot (2026-12-16)

**Classification:** Read-only operational observation; not an approved desired-state registry.  
**Zone:** `thelingolegacy.com`  
**Zone ID:** `91c3f6315fb3ca132b22744721103f88`  
**Account:** `THE LINGO LEGACY`  
**Zone state:** `active`  
**Nameservers:** `rita.ns.cloudflare.com`, `rustam.ns.cloudflare.com`

This file records the route assignments returned by the Cloudflare API on 2026-12-16. It does not authorize adding, removing, moving, or changing any route. Preserve all live routes until an approved route registry, migration plan, and rollback are accepted.

## Routes assigned to `thelingolegacyv-5`

| Route ID | Pattern |
|---|---|
| `41e8d027e8cd4cb19d21df7143a2c25e` | `thelingolegacy.com/*` |
| `64ce4e50bdfa4484beb4f2f820d266f1` | `theriseofzavione.thelingolegacy.com/*` |
| `1f4d8394e69043fba5c3bcb2dc04e2d6` | `thats-my-lingo.thelingolegacy.com/*` |
| `a3c33421f6694bd0a04e4180e0c9888f` | `sparkling-rain.thelingolegacy.com/*` |
| `414c106665e04dfc89600fedbd34c59b` | `therealzavione.thelingolegacy.com/*` |
| `7c9fe938bbd24aa3bdac93dbccf1162b` | `lingo.thelingolegacy.com/*` |
| `0e0c499429d44d78b2b4dba4769c3cca` | `cyber.thelingolegacy.com/*` |
| `8a39eba626494e4fb2799158c9f071a3` | `solar.thelingolegacy.com/*` |
| `6ff510d5bf494906bf2fdaff85e960aa` | `drip.thelingolegacy.com/*` |
| `ad97c3bfddd94fc1b9aff2416690d1b6` | `site.thelingolegacy.com/*` |
| `937726206e724ae99a6ef0361d81c79e` | `luxe.thelingolegacy.com/*` |
| `2b89bfd2136e49e096b2982c073ac93d` | `web.thelingolegacy.com/*` |
| `342481f6b45f4c3eaa71de9c0864e88f` | `hub.thelingolegacy.com/*` |
| `c861b5b2158745f2bcfbfdca9778c325` | `www.thelingolegacy.com/*` |
| `758a6e7cb6df484dba125cb00d07178a` | `v4.thelingolegacy.com/*` |
| `6dc5c03089044fbeaa155f962228d8cf` | `v3.thelingolegacy.com/*` |
| `1867af4757344eb2b41a24ccffbbbc2a` | `ai.thelingolegacy.com/*` |
| `0369657937f34d16bc5d529407ad2783` | `blog.thelingolegacy.com/*` |
| `04e6903aedf14510b58b34b57df699e1` | `thelingolegacy.com/` |

## Other observed route assignments

| Worker | Route ID | Pattern |
|---|---|---|
| `lingo-static-backup-proxy` | `e478916a164849768adecb4634c4f24d` | `launch.thelingolegacy.com/*` |
| `lingo-ecosystem-atlas` | `cc917f80e69d470281cc6347ee8c0195` | `atlas.thelingolegacy.com/*` |
| `lingo-resilience-gateway` | `5d89b626c97b499191ee36b7435f9b64` | `resilience.thelingolegacy.com/*` |
| `lingo-saaae-staging` | `621e2628f2434d2096031639f90352c4` | `saaae-staging.thelingolegacy.com/*` |
| `lingo-integration-config-404` | `d7879e2eec6846e4b7f38123c1152590` | `www.thelingolegacy.com/integration-configurations/*` |
| `lingo-integration-config-404` | `c141ed6ada0547ca9ba26d2549eb65ce` | `thelingolegacy.com/integration-configurations/` |
| `lingo-integration-config-404` | `7c69316b9e614aa78295a35412d5371c` | `thelingolegacy.com/integration-configurations/*` |
| `lingo-integration-config-404` | `ad60f113dc6e4665a88f0bfb2ae727a8` | `www.thelingolegacy.com/integration-configurations` |
| `lingo-integration-config-404` | `4c468e2eed7f4b22990600d1ab2e58f9` | `thelingolegacy.com/integration-configurations` |
| `lingo-integration-config-404` | `9527e3f65dcc4ba79e6996d2a3adbfa7` | `www.thelingolegacy.com/integration-configurations/` |

## Reconciliation findings

- The public apex and `www` routes are currently assigned to `thelingolegacyv-5`.
- The live inventory contains more route patterns than the apex/www-only declaration previously observed in `wrangler.jsonc`.
- The `integration-configurations` routes intentionally resolve to a dedicated 404 Worker; they are not proof that the integrations are configured.
- This is a timestamped snapshot, not a live inventory feed. Re-query Cloudflare before any route change.
- Do not treat this document as authorization to change DNS, Workers, Pages custom domains, Access policy, or traffic ownership.

## Required acceptance

1. Compare this observed snapshot with an owner-approved desired-state route registry.
2. Explain each route's product owner, target, authentication boundary, and fallback.
3. Verify route precedence and path overlap, including the apex root and wildcard.
4. Define a separately approved migration and rollback plan for any desired change.
5. Obtain independent security and operational acceptance.
6. Keep production PROTECTED HOLD until the separate release decision is approved.
