# LINGO Cloudflare Command Center — Staging Implementation Contract

**Status:** APPROVED DIRECTION / STAGING IMPLEMENTATION PLAN / NOT DEPLOYED  
**Canonical source:** `thelingolegacy-blip/TheLingoLegacy`, branch `main` at baseline `c700d1373e76d5e3fb6b84043f1aa0f76d3cd1fc`  
**Target:** Existing LINGO chat and Studio surfaces, upgraded in place  
**Environment:** Isolated staging only  
**Production:** Protected; no production routes, DNS, Worker versions, secrets, data, or release gates may be changed by this work.

## 1. Decision and non-duplication rule

Build one integrated LINGO Cloudflare Command Center inside the existing LINGO chat/Studio experience. Do not create a competing chatbot, duplicate flagship, duplicate identity system, or new production domain.

The Command Center combines:
- askLINGO conversation and project-aware assistance;
- AI model/provider gateway and tool orchestration;
- engineering workbench and isolated build/test workflows;
- game-development workspaces for every LINGO game and future title;
- Cloudflare infrastructure visibility and read-only diagnostics;
- SAAAE permissions, approvals, and audit evidence;
- cross-platform release planning for web, iOS, Android, tablets, and LG webOS.

The existing UI, backend facade, staging Workers, and previous draft PRs are source material to reconcile, not proof of live functionality.

## 2. Verified baseline inventory (2026-11-29)

### GitHub
- Core: `thelingolegacy-blip/TheLingoLegacy`, default branch `main`, latest inspected commit `c700d1373e76d5e3fb6b84043f1aa0f76d3cd1fc`.
- Web: `thelingolegacy-blip/TheLingoLegacy-Web`, private; Next.js App Router, React, TypeScript, OpenNext for Cloudflare Workers; package includes Three.js, React Three Fiber, and Playwright.
- Enterprise: `thelingolegacy-blip/Lingo-enterprise`, private greenfield foundation; README says production protected and provisioning/credentials/migrations/deployments are not authorized by that foundation.
- Core `AGENTS.md` requires small PR-first changes and the chain SOURCE → EXECUTION → EVIDENCE → INDEPENDENT VERIFICATION → ACCEPTANCE → AUTHORIZATION → PROMOTION.

### Cloudflare
- Account has active zone `thelingolegacy.com`; plan returned as Free Website.
- Canonical production Worker: `thelingolegacyv-5`; production routes include apex and www. Its source configuration is `wrangler.jsonc`; do not alter its routes or deployment for this project.
- Existing `asklingo-v2-staging` Worker is tagged staging/disabled/no-inference. Its only `ASKLINGO_DB` D1 binding is present; no Worker secrets or custom routes are listed, and its `workers.dev` subdomain is disabled. Its `/_health` route returns 503 and explicitly reports inference=false, persistence=false, authorization=not-configured.
- Existing `lingo-studio-control-center-staging` Worker is a deployed static Studio directory with no custom routes or bindings/secrets. Its `workers.dev` subdomain and preview URLs are enabled, so do not treat it as private merely because it has no custom route. It is not a connected chat or code execution service; access controls for its `workers.dev` surface must be verified before confidential use.
- Five Pages projects exist. Four latest deployments are queued/idle at the same timestamp; the remaining Flutter Pages deployment is from 2026-08-30. Pages is not the first implementation target; do not trigger builds as part of this work.
- Five D1 databases and five KV namespaces exist. Their presence does not prove a valid binding or authorize reuse for chat history. A subsequent read-only inspection of `asklingo-v2-staging-20261122` found six application tables (`principals`, `grants`, `approvals`, `audit_events`, `idempotency_keys`, `rate_limit_buckets`) plus Cloudflare's `_cf_KV` system table. The `grants` schema constrains `environment='staging'`. The D1 API also returned `version: production`; that metadata field is ambiguous and must be reconciled with the database owner/environment before any writes. No row contents were inspected.
- R2 access was not part of this inspection; do not assume bucket inventory or permissions.

### Existing Core assets
- `ai/index.html`: public askLINGO surface shell.
- `studio/lingo-ai/index.html`: upgraded in the current feature branch to the five approved local-only modes ASK, BUILD, ENGINEER, GAME STUDIO, and COMMAND, with portfolio/game selectors and explicit no-provider/no-network/no-persistence labels. It remains a prototype, not a connected model.
- `src/ai/ask-lingo-facade.mjs`: authenticated facade that currently returns ASK LINGO DISABLED; it does not call an inference provider or persist prompts.
- `docs/ASKLINGO-AI-INTEGRATION.md`: provider-neutral assistant contract; says production askLINGO is not enabled.
- `cloudflare/studio-worker.js`: older static studio shell with a deterministic local reply function, not an AI-backed chat service.
- Core `package.json` has Node test scripts for slot engine, That’s My Lingo preview, and SAAAE; it does not currently declare the Agents SDK or a production chat framework.

## 3. Existing work to reconcile; do not duplicate blindly

Open draft work already covers related pieces:
- PR #423: Studio Operations Command Center UI and read-only operational contract.
- PR #500: AI provider gateway and GDeveloper foundation, including provider adapters, auth/request validation, tests, and a local-only AI command-center prototype.
- PR #562: LINGO command/control architecture and system registry.
- PR #662: Troubleshooting Center, Actions startup diagnosis, and acceptance evidence.

PR #500's branch was inspected and is 76 commits ahead and 217 commits behind current `main`; it is diverged. Do not merge it, base new work on it, or copy its whole branch. Review individual files and port only justified, current, tested components in separate PRs. The current implementation must reconcile these existing contracts rather than create another overlapping command center.

## 4. Target architecture

### User experience
Keep the existing LINGO Studio visual language and integrate five work modes:
1. ASK — research, explanation, project context, citations.
2. BUILD — application and website scaffolding, UI work, API contracts.
3. ENGINEER — source review, debugging, architecture, CI, infrastructure diagnostics.
4. GAME STUDIO — game design, engine workflows, asset catalog, gameplay tests, balance simulations.
5. COMMAND — read-only operational status, release evidence, approvals, and controlled runbooks.

The UI must distinguish LIVE CONNECTED, STAGING, LOCAL DEMO, DISABLED, and UNKNOWN. Never show a simulated response as an AI/provider result or illustrative telemetry as live metrics.

### Cloudflare service boundary
- Workers: HTTP/API edge and server-side request validation.
- Agents SDK + SQLite-backed Durable Objects: durable agent/session identity, WebSocket streaming, state, scheduling, and tool orchestration, added to a staging service only after compatibility and migration review.
- Workers AI / AI Gateway: provider-neutral inference and model routing only after model availability, terms, data handling, and spend controls are reviewed.
- D1: project metadata and operational records only after schema/ownership review; do not repurpose existing production or unknown databases for conversation content.
- R2: versioned game/media/build assets only after bucket permissions, retention, and access policy are verified.
- Queues / Workflows: long-running builds, indexing, media processing, and retryable tasks.
- Access / SAAAE: server-side identity, default-deny RBAC + ABAC, approval records, and append-only audit trail.

### Engineering execution
The first safe workbench must use GitHub branches, pull requests, reviewed workflows, and reproducible build/test evidence. Do not expose a shell, arbitrary command runner, repository write tool, or deployment tool directly to a public chat session.

A per-user isolated code sandbox is a later capability. Cloudflare Sandboxes/Containers have plan and resource requirements; current account plan is Free Website. Do not provision containers, upgrade plans, or incur paid usage without a separate cost/plan decision. Never execute untrusted source in a local Miniflare/workerd process as a security boundary.

### Game development coverage
Provide a workspace registry and engine adapter contracts for every game in the canonical portfolio, including LINGOslots, LINGOarcade, LINGOlibrary interactive properties, and future games.

Support:
- Godot, Unity, Unreal Engine, and Blender project references/build pipelines;
- 2D/3D scene, level, animation, physics, UI, sound, and asset workflows;
- web/WebGL/WebGPU, iOS, Android, tablet, and LG webOS target profiles;
- automated unit, gameplay, regression, accessibility, performance, and device tests;
- authoritative multiplayer sessions, matchmaking, leaderboards, anti-cheat signals, and telemetry through server-side services where required.

Cloudflare is the distributed backend and coordination layer, not a replacement for Unity, Unreal, Godot, or Blender. Engine builds run in reviewed CI or an approved isolated build host. No game wagering, cash-out, prize redemption, or live economy activation is implied by this Command Center.

## 5. Security, privacy, and operational controls

- Public askLINGO and authenticated engineering/operations actions are separate trust tiers.
- Derive identity from verified server-side credentials; never trust client-supplied user IDs or roles.
- Enforce SAAAE at every protected API and data boundary. Default deny.
- Read-only diagnostics are the default tool permission.
- Repository writes require scoped branch access and a reviewable PR.
- Cloudflare writes, deployment, DNS, secrets, migrations, deletion, billing, and production activation require separately recorded human authorization.
- Treat prompts, files, repository content, web pages, logs, and tool output as untrusted data; defend against prompt injection and tool escalation.
- Do not persist conversation bodies until consent, retention, deletion, access, and privacy requirements are approved.
- Never expose credentials, stack traces, internal prompts, raw provider errors, or customer data to the browser.
- Rate limits must be shared/server-enforced, not only per-isolate in-memory maps.
- Keep provider flags off by default; use test fixtures and mocked provider calls for initial verification.

## 6. Staging implementation waves

### Wave 0 — Source and resource reconciliation
- Record baseline commit, existing surfaces, staging Worker inventory, routes, bindings, and environment variables without exposing secret values.
- Map PR #423/#500/#562/#662 against current main.
- Select one staging Worker and one staging GitHub source/deployment path. Confirm no route overlaps production.
- Identify the actual chat UI and the current facade/API wiring.

### Wave 1 — Integrated UI and contracts
- Upgrade the existing Studio AI surface, not a new application.
- Implement mode navigation, project/game workspace registry, task queue view, evidence/status labels, and responsive layouts.
- Keep all inference, persistence, code execution, and operational writes disabled.
- Add static tests for accessibility basics, navigation, no false live claims, and no outbound provider calls in demo mode.

### Wave 2 — Agent runtime in staging
- Verify Agents SDK and Durable Object compatibility with current Worker entrypoint and Cloudflare compatibility date.
- Add a dedicated staging Durable Object binding/migration only after a reviewed config diff and isolated namespace plan.
- Implement authenticated WebSocket chat, resumable streaming, session isolation, tool allowlists, and server-side authorization.
- Do not touch the production Worker or its `wrangler.jsonc` route configuration.

### Wave 3 — Provider gateway
- Reconcile and test provider adapters from prior work against current main.
- Keep provider execution disabled until provider account, model allowlist, data terms, server-side secrets, rate limits, request budgets, and cost ceilings are approved.
- Add provider-mocked contract tests, timeout/error handling, response-size limits, and audit metadata.

### Wave 4 — Engineering and game studio
- Add read-only GitHub repo/branch/PR inspection and branch-scoped PR creation.
- Add engine/project registry and CI workflow templates.
- Add asset manifests and build artifact records. R2 integration waits for access and retention verification.
- Add game test plans and engine-specific CI runners only after runner eligibility, isolation, and cost are verified.

### Wave 5 — Governance and observability
- Add SAAAE policy checks, approval workflow, immutable audit events, per-tool permission matrix, rate/cost controls, and trace correlation.
- Separate prepare, approve, execute, verify, and promote actions.

### Wave 6 — Acceptance and staged preview
- Run repository-local tests and exact-head CI where available.
- Verify staging endpoints, WebSocket auth, streaming, isolation, provider-off behavior, and no cross-user data access.
- Verify mobile and TV responsive behavior and accessibility.
- Collect logs, test outputs, build hashes, and independent review.
- No production promotion is included.

## 7. Acceptance criteria

A staging increment is acceptable only when:
- the code is on a focused branch and PR with an exact base/head SHA;
- no production route, DNS, Worker version, secret, database, or live payment state changed;
- every displayed status has provenance and a freshness marker;
- public chat cannot invoke engineering or operational tools;
- authenticated users can access only their own project/session resources;
- every write-capable tool is allowlisted, logged, and approval-gated;
- prompt contents are not persisted or sent to a model in demo/provider-off mode;
- provider errors and missing credentials fail closed;
- game workspace records link to real repository paths/build artifacts rather than invented completion states;
- tests are executed and attributable to the exact PR head;
- a reviewer other than the author independently checks security and behavior.

## 8. Cost and plan guardrails

- Prefer existing infrastructure and free-first approaches.
- Do not create new D1/KV/R2 resources while suitable existing resources remain unverified.
- Do not enable paid Cloudflare Containers/Sandbox, paid AI inference, model-provider billing, or additional service subscriptions without explicit cost approval.
- Record expected request volume, storage, egress, compute, model tokens, and retention before enabling any paid capability.
- Hard-stop on missing or exceeded spend limits.

## 9. Explicit non-claims

This document does not claim:
- a connected live model or production askLINGO;
- active chat persistence or user identity configuration;
- a secure arbitrary code-execution sandbox;
- Unity/Unreal/Godot builds or device certification;
- R2 access or an approved asset bucket;
- passing CI/G02 or production readiness;
- a deployed staging implementation.

**Required sequence:** SOURCE → EXECUTION → EVIDENCE → INDEPENDENT VERIFICATION → ACCEPTANCE → AUTHORIZATION → PROMOTION.


## 10. Latest staging resource reconciliation (2026-11-29)

Read-only Cloudflare API checks were repeated after the first implementation increment. These findings supersede any earlier contradictory inventory statements above:

| Resource | Latest observed state | Implementation consequence |
|---|---|---|
| `asklingo-v2-staging` | Worker script exists; tags include staging/disabled/no-inference; `ASKLINGO_DB` binding only; no secret bindings; no custom route; workers.dev disabled; deployment record routes 100% to its own Worker version; health endpoint is a 503 disabled scaffold. | It is not an active chat service. Do not enable inference, expose a route, or write to the database until identity, policy, schema, and deployment are reviewed. |
| `lingo-studio-control-center-staging` | Static Studio catalog Worker exists; no bindings, secrets, or custom routes; workers.dev and preview URLs enabled; latest listed deployment is a 100% deployment to its own Worker version dated 2026-11-12. | This is an existing staging candidate, not a secure private workspace. Verify its workers.dev access boundary before putting confidential project data on it. |
| `asklingo-v2-staging-20261122` D1 | Six application tables plus Cloudflare system table `_cf_KV`; schema includes principals, staging-only grants, approvals, audit events, idempotency keys, and rate-limit buckets. | Potential existing SAAAE foundation. Preserve it; inspect ownership, migrations, and code consumers before any mutation. Do not treat it as empty. |
| Durable Object namespaces | Account namespace-list API returned an empty list. | Agents SDK / durable sessions are not provisioned. A namespace and migration would be a new resource mutation and require a separate reviewed staging change. |
| Production routes | Existing apex/www and portfolio subdomain routes remain assigned to `thelingolegacyv-5`; no staging Worker route overlaps were added. | Do not modify production routing to expose the Command Center. |

The D1 schema inspection used SELECT statements against `sqlite_master` only. The responses reported zero rows written and `changed_db=false`; application row contents were not read. No Cloudflare configuration or data was changed during this reconciliation.

### Current implementation boundary

The existing Studio page has a local-only five-mode workbench UI. It intentionally has no network calls, provider invocation, session persistence, arbitrary command execution, GitHub write capability, or production operation. The static safety test is added to the repository test suite, but **the Node test suite has not yet been executed** in this work session. Do not mark the UI milestone test-passing until an exact-head test run and browser/device QA are available.

### Required staging gate before runtime work

1. Confirm the staging Worker `workers.dev` exposure and whether Cloudflare Access or equivalent server-side authentication protects it.
2. Inspect the exact `asklingo-v2-staging` source and D1 migration history/consumer code; reconcile the ambiguous D1 `version: production` metadata with the named staging database and staging-only grants.
3. Confirm a Durable Object namespace can be created in the intended staging Worker and review the migration/configuration diff before any write.
4. Define authenticated identity, default-deny SAAAE policy, session isolation, rate/cost controls, and data-retention policy before connecting a model.
5. Deploy only to the isolated staging Worker after tests, security review, and explicit staging activation acceptance. No production route, DNS, Worker, secret, or database changes are included.


## 11. Access-policy and final readiness reconciliation (2026-11-29)

Additional read-only Cloudflare Access API inspection establishes:

- The account has an Access application named **All Workers** targeting `all_workers`. Its attached policy set contains two Allow policies: Cloudflare account members for this account, and one explicitly named LINGO operator email. No Bypass policy appears in that application's returned policy list.
- Cloudflare's Workers Access documentation says account-level protection attaches to Workers and their associated `workers.dev` and preview URLs. The Studio Worker's enabled preview surface is therefore covered by the account-level All Workers Access application at the configuration level. An actual browser challenge/session test was not performed; record runtime behavior as NOT TESTED, not certified.
- The Access application **LINGO SAAAE Staging Privileged Executor** targets `saaae-staging.thelingolegacy.com`, has an identity provider configured, and has an empty application policy list. Cloudflare Access is deny-by-default; with no Allow policy, this app is not operationally accessible to an authorized human until a separately reviewed Allow policy is configured. This is a security-safe blocker, not a reason to bypass Access. No policy was created or changed.
- The public website Worker Access apps have Bypass policies, but those are distinct from the All Workers account-wide preview protection. Do not copy their public bypass configuration into the SAAAE staging executor.

Official Cloudflare references:
- [Protect one or all Workers with Access, including preview URLs](https://developers.cloudflare.com/changelog/product/access/).
- [Access applications are deny by default](https://developers.cloudflare.com/learning-paths/clientless-access/access-application/create-access-app/).
- [Access policy actions and Bypass semantics](https://developers.cloudflare.com/cloudflare-one/access-controls/policies/).

### Final staging decision

**Staging runtime activation: BLOCKED — intentionally fail-closed.**

The blockers are concrete and independent:
1. The SAAAE staging Access application has no Allow policy; the operator access boundary needs a separately approved, least-privilege policy and a successful policy test.
2. The existing D1 database name and SAAAE schema indicate a staging purpose, but Cloudflare metadata reports `version: production`. Database ownership/environment must be reconciled before writes or migrations.
3. No Durable Object namespace exists; adding one requires a reviewed staging-only Worker binding/migration and a separate deployment action.
4. askLINGO's existing staging Worker source is only a 503 health scaffold. It has no inference, no persistence, no authorization, no custom route, no workers.dev hostname, and no secret bindings.
5. The existing Firebase verifier proves identity only. No live SAAAE authorization adapter, tenant/project policy enforcement, durable approval consumption, or audit-intent/outcome adapter is proven in the askLINGO staging Worker.
6. The session/chat data retention and deletion policy has not been approved, and no AI provider or model budget has been enabled.

The All Workers Access policy gives configuration-level protection to the Studio preview URLs for the listed account members and named operator identity, but no interactive request challenge was exercised. Studio remains a static catalog, not a connected assistant or private data workspace.

No Access policy, Worker, route, D1 row, migration, Durable Object namespace, secret, billing setting, or production resource was modified. The current feature branch remains the only code change surface. No deployment or production promotion is authorized by this record.
