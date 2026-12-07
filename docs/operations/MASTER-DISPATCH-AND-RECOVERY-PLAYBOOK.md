# LINGO Registry, Dispatch & Recovery Contract

**Status:** Current-main integration candidate; implementation and isolated verification in progress  
**Source of truth:** `config/lingo-ecosystem-registry.v1.json`  
**Dispatch contracts:** `config/lingo-dispatch-routes.v1.json` and `ops/dispatch/job-envelope.schema.json`  
**Production posture:** PROTECTED HOLD

## 1. Registry model: 14 nodes, 8 public portfolios

The registry deliberately separates public portfolio groups from shared platform services and subproducts. It contains fourteen governed nodes:

- **8 public portfolios:** LINGOlegacy, LINGOlane, LINGOslots, LINGOarcade, LINGOlibrary, LINGOmedia, LINGOworld and LegacyXclub.
- **4 shared platform services:** LINGOstudio, LINGOcore, LINGOidentity and LINGOwallet.
- **2 LINGOworld subproducts:** LINGOshield and LINGOcampus.

The eight-card public directory remains an eight-portfolio directory. The fourteen-node registry is the enterprise inventory; it must not be interpreted as fourteen public portfolio cards or as proof that every node is production-live.

Each node has a stable ID, node type, status, optional route, dependencies and product membership. Status values describe evidence maturity, not marketing readiness. The validator enforces the canonical IDs, node counts, node types and subproduct parentage.

## 2. Current read-only edge inventory

The 2026-12-07 Cloudflare read-only inventory records:

| Resource | Observed |
|---|---:|
| Zone | `thelingolegacy.com` — active |
| Worker routes | 28 |
| Worker scripts | 15 |
| Pages projects | 8 |

The route inventory currently reports both `thelingolegacy.com/` and `thelingolegacy.com/*` assigned to `thelingolegacyv-5`; `www.thelingolegacy.com/*` is also assigned to `thelingolegacyv-5`. The SAAAE staging hostname routes to `lingo-saaae-staging`. Integration-configuration paths route to `lingo-integration-config-404`.

This read is a point-in-time observation, not a request to alter routes. The registry explicitly supersedes the older route note that assigned the apex exact-root path to a different Worker. Production route ownership, apex/www browser parity and origin behavior still require separate runtime verification.

## 3. Dispatch layers

Dispatch is modeled as four separate contracts:

1. **Registry:** identifies the portfolio node, product, service owner, environment and dependencies.
2. **Event route policy:** maps an observed event to severity, responsible lane, safe automatic actions and required approvals.
3. **Job envelope:** describes one proposed unit of work, exact repository/branch/commit, environment, owner/reviewer roles, allowed tools, cost ceiling, lease, acceptance tests and evidence references.
4. **SAAAE and execution boundary:** authenticates a real human or service identity, evaluates server-side authorization, verifies approval scope and records the action. This runtime layer is not created by these contracts.

The event route catalogue has eleven trigger definitions and four severity levels. Automatic actions are restricted to read-only health checks, evidence preservation, synthetic probes, incident records, preview tests, issue creation, static analysis and documentation checks. Production mutations remain approval-gated.

The Python job-envelope validator is a fail-closed contract validator. It does not create jobs, dispatch workers, authenticate identities, grant permissions, approve work or authorize production actions. The role catalogue is templates only; identity assignments remain unassigned.

## 4. Recovery behavior

| Event | Severity | Safe first response | Required boundary |
|---|---|---|---|
| GitHub workflow startup failure | SEV1 | Capture run/commit/event metadata; inspect admission evidence | Do not blindly rerun or activate G02 |
| Workflow job failure | SEV2 | Preserve logs and correlate exact head | Repair only after root cause |
| Missing artifact | SEV2 | Record run/job and expected artifact | No acceptance without retrievable evidence |
| Cloudflare route error | SEV1 | Read-only route/health probe | No route mutation without approval |
| Identity validation spike | SEV1 | Preserve privacy-safe counters | No identity bypass |
| Database readiness failure | SEV1 | Read-only connection/schema diagnosis | No credential or schema mutation without authorization |
| Dead-letter threshold | SEV2 | Inspect counts and event IDs | No destructive replay |
| Commerce webhook anomaly | SEV1 | Preserve sanitized event metadata | Payments remain disabled |
| Security/privacy incident | SEV0 | Preserve evidence and restrict exposure | Human incident command and approval |
| Backup restore failure | SEV1 | Preserve backup/restore logs | No production restore without approval |
| Cost threshold | SEV2 | Read-only usage and budget review | No paid spend without explicit budget approval |

## 5. Example envelopes

- `ops/dispatch/examples/preview-registry-validation.json` is a zero-cost, preview-only, read-only proposal with distinct owner and reviewer roles.
- `ops/dispatch/examples/production-release-denied.json` is deliberately invalid. The validator must reject a production job because production release requires a separate authorization path.

Examples are fixtures, not real assignments, job dispatches, approvals or user identities.

## 6. Verification commands

```bash
npm run validate:lingo-registry
npm run validate:lingo-dispatch
npm run test:lingo-registry
npm run test:lingo-dispatch
python3 -m unittest discover -s ops/dispatch/tests -v
```

The complete Core verification script also runs the root Node regression suite, the registry and route validators, the Python job-envelope tests, and a Wrangler Worker dry-run. A preview build is not a production deployment.

## 7. Acceptance boundaries

This integration does not:

- activate G02 or provision runners;
- create administrator accounts or assign role identities;
- dispatch real jobs or invoke privileged tools;
- change production DNS, MX, Workers, routes, Firebase, Supabase or databases;
- activate payments, wallet transfers, cashout, wagering or prizes;
- create paid infrastructure or incur approved spend.

Acceptance requires exact-head execution, retrievable logs, artifacts/checksums, security review and a distinct reviewer. Production release remains a separate founder authorization.
