# TWO_SITE_LOCK — Architecture Reconciliation

**Change class:** isolated architecture proposal and read-only validator  
**Status:** PROPOSED / NOT ACTIVE / NOT DEPLOYED  
**Canonical repository:** `thelingolegacy-blip/TheLingoLegacy`  
**Preservation:** does not edit the existing production Worker, `wrangler.jsonc`, canonical Forge gate policy, Cloudflare routes, DNS, D1, R2, or Durable Objects.

## 1. Intended topology

| Surface | Hostname | Current repository evidence | Proposed state |
|---|---|---|---|
| THE LINGO LEGACY | `thelingolegacy.com`, `www.thelingolegacy.com`; API hostname proposed separately | Existing `worker.js` and `wrangler.jsonc`; apex and www routes are present; no `api.thelingolegacy.com` route was found in that config | Preserve current Worker; approve and verify API hostname ownership before adding a route |
| Kotton's Code World | `kottonscode.thelingolegacy.com` | Existing source appears in both `kottons-code/` and `static-site/kottons-code/`; no independent hostname/config was found | Build isolated static output and a dedicated route/config only after asset and route inventory |

The repository's current production Worker is `thelingolegacyv-5`, entrypoint `worker.js`, config `wrangler.jsonc`. The handoff's `src/worker.ts`, `wrangler.toml`, `lingo_legacy_prod_d1`, and `the-lingo-legacy-assets` are not established as current production resources by this inspection. They must not be substituted for the observed runtime.

## 2. Site isolation contract

- Kotton's Code receives only its dedicated hostname; its config must never bind `thelingolegacy.com/*`.
- Kotton's Code deployment must have no D1 binding, Durable Object binding, or shared write-capable binding.
- Animal World and Human World remain separate story domains, joined only through indirect links and shared symbolic/story references; no direct character crossover is introduced by infrastructure.
- The primary Worker keeps API and protected dynamic routes ahead of static asset fallback. The proposed worker-first paths in `.forge/site-boundaries.json` are acceptance requirements, not a claim that they are currently configured.
- The current primary Worker has a root asset directory (`.`). Asset publication scope must be audited before creating a second deployment or moving assets; repository metadata and internal files must not accidentally become public assets.

## 3. Canonical governance is not replaced

The canonical policy remains:
- `.forge/manifest.yaml` — `PROTECTED_BUILD_AND_RECOVERY`, active hold G02;
- `.forge/governance/gates.yaml` — G02 requires three clean bootstrap runs, canonical runner, job/step/sentinel/log/artifact evidence, independently verified provenance, eight department bundles, security clearance, and independent reviewer acceptance;
- `.forge/governance/evidence-schema.json` — canonical evidence bundle schema;
- `.forge/governance/policy.rego` — fail-closed G02 decision policy.

The proposed site boundary register is additive. It is not the canonical Forge manifest and cannot change gate status.

## 4. Local evidence semantics

A `local-verified` bundle must use `LOCAL_DIAGNOSTIC_PASS`, never `PASS`, and can be checked for freshness, path safety, byte count, and SHA-256 consistency. This proves only that the inspected bytes match the bundle's declared digests. It does not prove runner identity, source-to-run correlation, signature authenticity, trusted execution, or independent review.

The validator therefore labels local evidence `NOT_ACCEPTED_LOCAL_DIAGNOSTIC_ONLY` and always returns `g02_cleared: false`. It does not write evidence, create a signature, or alter governance state.

## 5. CI and release boundary

- Do not make local bundle acceptance the default CI path.
- Do not let a workflow dispatch input or environment variable grant G02/G05 authority.
- Do not treat GitHub-hosted execution as canonical LINGOforge evidence.
- Do not create production D1/R2/DO bindings or move DNS/Worker routes in this change.
- G03, G04, and G05 remain locked. Production remains blocked until their canonical evidence and explicit authorization exist.

## 6. Required implementation sequence

1. Inventory the full public asset set, current Pages/Worker route owners, DNS records, and canonical URLs.
2. Resolve the canonical Kotton's Code source of truth between `kottons-code/` and `static-site/kottons-code/`; compare content and links before copying or generating a build.
3. Define an isolated static build output, asset allowlist, headers, CSP, cache policy, 404 behavior, and noindex/preview policy.
4. Add and validate the child Wrangler config using only the child hostname and no data bindings.
5. Test route precedence and collisions from parsed configuration, not a single grep expression.
6. Run static build, link, accessibility, and security checks in an admitted LINGOforge worker.
7. Verify DNS/route ownership and Cloudflare account resource identities read-only; obtain separate staging approval before any provider mutation.
8. Complete G02 canonical runner recovery independently. Local diagnostics do not substitute.
9. Complete G03 integration/QA, G04 security/compliance, and G05 explicit release authorization in order.

## 7. Validator usage

```sh
node scripts/validate-lingoforge-ci.mjs --manifest-only
node --test scripts/tests/two-site-lock-validator.test.mjs
node scripts/validate-lingoforge-ci.mjs --strict-artifacts
```

The manifest-only check validates the proposed boundary register against the existing canonical Forge hold. Strict artifact mode checks integrity and reports trust class; it deliberately does not clear G02.

**Disposition:** source proposal only. No production configuration, route, DNS, storage, database, payment, or release state has been changed.
