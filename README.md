# THE LINGO LEGACY — Canonical Core

> **Authoritative source:** `thelingolegacy-blip/TheLingoLegacy`, default branch `main`.  
> **Portfolio promise:** One Legacy. Many Worlds.  
> **Public business location:** Philadelphia, PA.  
> **Release posture:** Fail-closed. No production promotion without independent evidence and explicit release authority.

## 1. Canonical platform architecture

| Layer | System | Responsibility |
|---|---|---|
| Public portfolio websites | **B12** | Primary website builder for approved corporate, brand, campaign and lead-generation websites. Existing B12 site inventory and domain ownership must be verified before new sites are generated or published. |
| Product applications | **Next.js + React + TypeScript on Cloudflare Workers/OpenNext** | Authenticated product experiences, application workflows, games, accounts, dashboards and custom APIs. |
| Payments | **Stripe** | Test-first checkout, subscriptions, refunds, merchant/platform capabilities where required. Stripe does not replace LINGO identity, authorization or ledger. |
| Edge and delivery | **Cloudflare Workers & Pages** | Existing production edge, routing, security and asset delivery. Keep production DNS/routes unchanged absent separate approval. |
| Source control and review | **GitHub** | Canonical source repository, version history, pull requests and code review. GitHub-hosted and self-hosted Actions runners are not the canonical LINGOforge execution foundation or G02 acceptance authority. |
| Engineering and execution | **LINGOforge** | Sole canonical build, engineering, automation, testing, worker admission, orchestration, artifact provenance and release-execution platform. |
| Optional isolated compute | **DigitalOcean** | Non-production backend pilot only after exact account-side Terraform plan, security review, cost review and separate apply approval. Not a substitute for LINGOforge. |
| Identity and policy | **LINGO ID + SAAAE** | Server-side identity validation, default-deny RBAC/ABAC, approvals and audit enforcement. |
| Financial records | **LINGO-owned ledger** | Server-authoritative double-entry balances, idempotency and reconciliation. Never trust client-side wallet or payment state. |

B12 is the public website-builder layer; it is not assumed to replace the existing full-stack application runtime. B12-to-app and B12-to-Stripe handoffs must be tested against supported integrations before publication. Stripe remains in test mode until staging acceptance and separate live-mode approval.

## 2. Canonical portfolio map

- **THE LINGO LEGACY / LINGO** — parent portfolio and flagship identity.
- **LINGOlane** — Loyalty Lane Apparel, Designs & Promotions, Laundry-Cycle.
- **LINGOslots** — That’s My Lingo; Spades Is My Lingo; Uhno Lingo U-No; Lingo Lions Eruptions; Cashman Lingo Mania.
- **LINGOarcade** — Tricias Escape; Doughboys Oasis; Crazy Weasols; Silly in Philly; Jersey Shore: The Undead.
- **LINGOlibrary** — KottonsCode; The Block I Grew Up On; Say It Again; Dice Shift Hotel; Legacy Legends.
- **LINGOmedia** — Rise of Zavione and approved media properties.
- **LINGOworld** — LINGOai / askLINGO, LINGOboom, LINGOtravel, LINGOcampus, LINGOsupport, LINGOwifi, LINGOvoice, LINGOshield, LINGOlounge and LINGOdonations.
- **Additional portfolio concepts** — LegacyXclub, TRDÉ (working name; clearance pending), LINGO ID, Universal Legacy Wallet / Lingo Coins, LINGO Nexus, LINGO Studios, LINGO Towers and Bridged Gap.

Product names and ownership must follow the current portfolio master. Superseded names such as **LINGOarena** and **LINGOreads** are historical labels, not active product names. Historical material may remain in archives when clearly marked as historical. Do not infer trademark clearance, legal entity status or domain ownership from a name appearing in source code.

## 3. Runtime and deployment contract

- Canonical production Worker identity: `thelingolegacyv-5`.
- Worker entrypoint: `worker.js`; configuration: `wrangler.jsonc`; compatibility date: `2026-09-01`.
- Separate Studio build-validation Worker: `lingo-legacy-studio-build`, entrypoint `cloudflare/studio-worker.js`, configuration `cloudflare/wrangler.toml`, compatibility date `2026-10-04`. It is not the apex/www production Worker.
- Application architecture: Next.js App Router, React, TypeScript, dynamic SSR/route handlers, OpenNext for Cloudflare.
- Engineering execution path: `GitHub source/review → LINGOforge-controlled worker admission → isolated build/test execution → signed and inspectable evidence → independent acceptance → separately authorized deployment`.
- No Vercel dependency is part of the approved production path.
- B12-hosted marketing sites remain distinct from the Cloudflare-hosted product application runtime.
- AppDeploy and GitHub-hosted runners are not approved substitutes for LINGOforge execution authority.

## 4. Payment and authorization safety

1. Stripe test mode only until server-created Checkout, webhook signature verification, idempotency, retry/replay handling, refund/dispute lifecycle and ledger reconciliation pass in staging.
2. Secret keys stay server-side in managed secrets; never commit keys or expose them to browser code, B12 page code, Terraform state or CI logs.
3. Payment success and entitlement changes are determined by verified server-side events, never by a redirect or client state.
4. SAAAE is enforced at every protected API and data-access boundary: default deny, server-derived identity, RBAC + ABAC, approval records and immutable audit trail.
5. LINGO's ledger is authoritative. Stripe payment objects are reconciled into LINGO-owned financial records.
6. That’s My Lingo remains preview-only virtual-credit gameplay: no wagering, cash-out or prize redemption.
7. Staging and production accounts, keys, databases, webhooks and domains remain separate.

## 5. Verification contract

A successful build alone never marks production LIVE. Repository state, actual LINGOforge worker execution, retrievable logs, artifact checksums, signed provenance, runtime deployment, domain routing, backend bindings, observability, authorization, security and live probes must agree.

Runtime probes include:

- `/api/v1/platform/gates`
- `/api/v1/platform/modules`
- `/healthz`
- `/api/v1/runtime`
- `/api/v1/platform/manifest`
- `/api/v1/platform/status`
- `/api/v1/site/context`

Required sequence:

`SOURCE → FORGE EXECUTION → EVIDENCE → VERIFICATION → ACCEPTANCE → HUMAN AUTHORITY → PROMOTION`

A GitHub Actions run, hosted bootstrap, local diagnostic, simulated fixture, documentation artifact or source commit is not by itself G02 execution evidence.

## 6. Current release authority

- Portfolio establishment documentation: merged in PR #872; documentation presence is not implementation acceptance.
- Unified SENTINEL telemetry/evidence documentation: merged in PR #873; its SIMULATED-only fixtures are not live acceptance evidence.
- `package.json` currently defines `forge:verify`, `forge:status`, `validate:lingoforge:ci` and `validate:lingoforge:artifacts`.
- This README's earlier statement that `forge:verify` was absent is stale and superseded by the current package manifest.
- The `forge:verify` command runs repository tests, Forge CLI tests and the Forge evidence precheck. It is not proof that those tests have passed; its final verification step may correctly block when required G02 evidence is absent.
- G02 runner execution: **FAIL / UNVERIFIED** until LINGOforge-controlled worker identity, actual executed steps, retrievable logs, artifact checksums and independently reviewed provenance are confirmed.
- Production promotion: **BLOCKED / FAIL-CLOSED**.
- Last-known-good production state: **PROTECTED**.
- Production mutation freeze: **ACTIVE** unless an explicit, current release record says otherwise.
- B12 site inventory: **NOT VERIFIED** by the connected generator tool.
- Stripe account-specific staging implementation: **PENDING account selection and test evidence**.
- DigitalOcean pilot: **DRAFT / NOT PROVISIONED**; no Terraform apply or production migration is authorized.

## 7. Change and release law

- Launch what is safe.
- Complete what is unfinished.
- Improve what is touched.
- Protect what already works.

Irreversible or production-impacting actions—including production DNS changes, secret rotation, data migration, deletion, lifting protected hold, live payment activation, infrastructure provisioning and core production deployment—require a separately recorded explicit approval. No source scaffold, proposed plan, preview or successful build is proof of production readiness.

## 8. LINGO Forge operator entrypoint

LINGO Forge is governed by the canonical control-plane manifest at `.forge/manifest.yaml`. The current state is fail-closed: G02 is on HOLD, G03 and G04 remain locked pending their prerequisites, and G05 production authorization is LOCKED. Do not replace this manifest with a reduced example or infer clearance from file presence.

The current repository operator commands are:

```bash
npm run forge:status
npm run forge:verify
npm run validate:lingoforge:ci
npm run validate:lingoforge:artifacts
```

Run the additive repository finalizer from the repository root (or any subdirectory) only when its intended effects have been reviewed:

```bash
bash scripts/finalize-forge-setup.sh
```

The finalizer preserves existing governance and documentation, retains `.forge/artifacts/.gitkeep`, and checks that the manifest still holds G02 and blocks production. It runs `npm run forge:verify` only when that repository script is actually defined. If the verifier is absent, it exits blocked rather than manufacturing a PASS.

**Current limitation:** the package script is now present, but the existence of the script is not evidence of a successful run. The prior README claim that it was absent has been corrected. The latest inspected bootstrap and hosted-canary workflow runs associated with the portfolio documentation merge both failed and returned zero artifacts. Their job logs were not retrievable through the available GitHub interface. These outcomes do not establish LINGOforge worker admission, three clean executions, G02 clearance or release authority. G02 therefore remains HOLD and production remains BLOCKED until the canonical Forge execution foundation produces inspectable, independently accepted evidence.
