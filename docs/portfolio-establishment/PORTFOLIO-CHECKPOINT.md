# THE LINGO LEGACY — Portfolio Establishment Checkpoint

**Checkpoint ID:** LINGO-PORTFOLIO-BASELINE-2026-12-16  
**Effective date:** 2026-12-16  
**Canonical data register:** [portfolio-baseline.json](./portfolio-baseline.json)  
**Release posture:** FAIL-CLOSED — production blocked.

## 1. Established and recorded

- Canonical parent brand, tagline, star-free brand rule, palette and two-site public lock.
- Portfolio families and named products currently present in the governing project context.
- LINGO WARP / LINGOforge / LINGOtrace responsibility boundaries.
- GitHub restricted to source control, history, pull requests and review; it is not the canonical execution authority.
- Required lifecycle: Preserve → Repair → Build → Execute → Verify → Accept → Authorize → Release.
- Default-deny identity and authorization principles, test-only payments, authoritative ledger, and zero-cost-first procurement.
- Current repository gate manifest and runner expectations.

## 2. Verified repository observations

The current repository `.forge/manifest.yaml` records:
- `active_hold: G02`
- G02 = `HOLD`
- G03, G04 and G05 = `LOCKED`
- production deployments = `BLOCKED`
- G02 expected runner = `lingo-legacy-g02`
- hosted baseline is not G02 evidence
- evidence retention = 90 days

The current `package.json` includes `forge:verify`. A script's presence is not proof that it has run successfully or that a gate is accepted.

## 3. Latest related change checkpoint

PR #882 — [docs: reconcile README with current LINGOforge authority](https://github.com/thelingolegacy-blip/TheLingoLegacy/pull/882)

- State: OPEN, unmerged.
- Head: `4dfda6467d934847c669cbb661ba8f12d298bede`.
- Six workflows failed; ten jobs failed; zero artifacts were reported.
- Ten log retrieval attempts returned 404 BlobNotFound.
- No successful canonical Forge execution or independent G02 acceptance is established.

Do not merge this PR or use it as a release approval based on the available evidence.

## 4. Current blockers

| Gate / workstream | Checkpoint | Exit evidence |
|---|---|---|
| G01 | Baseline review required | Source/dependency inventory, integrity and reviewer sign-off |
| G02 | **HOLD** | Three clean independent pinned-image Docker runs on LINGOforge-controlled workers, complete logs/artifacts/checksums/provenance, independent acceptance |
| G03 | **LOCKED** | Recovered integration startup, cross-department test results and evidence bundle |
| G04 | **LOCKED** | R2 access repair, six D1 migration dry-runs/applies under authorization, security/compliance evidence |
| G05 | **LOCKED** | All prior gates accepted plus explicit human release authorization |

Infrastructure prerequisites: storage and database must be established and verified before Forge host admission. GitHub Actions, AppDeploy or unrelated deployment services cannot be substituted for LINGOforge.

## 5. Procurement and cost checkpoint

The zero-cost-first mandate and BOM field schema are recorded. Actual quantities, account entitlements, provider pricing, usage and monthly totals remain **UNKNOWN** until supported by account-side billing/resource evidence. Unknown is not zero. No paid provisioning is authorized by this checkpoint.

## 6. Next execution order

1. Preserve current repository, infrastructure, data, DNS/routes and credentials.
2. Review PR #882 and recover complete failure diagnostics; do not infer causes from missing logs.
3. Establish storage and database prerequisites with inspectable account-side evidence.
4. Bring up the isolated LINGOforge host and worker admission under the approved control plane.
5. Execute the three pinned-image G02 runs and publish full evidence bundles.
6. Re-enter G03, then G04, then G05 in order; each gate remains locked until its own acceptance.
7. Complete the account-backed BOM and cost register.
8. Only after explicit human authorization may a release action be considered.

## 7. Non-negotiable checkpoint rule

This file records state; it does not change state. Loading this checkpoint cannot unlock gates, enable payments, authorize spending, change production routes, apply migrations, rotate credentials, or deploy software.
