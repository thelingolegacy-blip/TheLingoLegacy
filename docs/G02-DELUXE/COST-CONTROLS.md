# G02 DELUXE — Cost Controls and Unit Economics

**Version:** 1.0.0  
**Status:** Proposed financial control policy  
**Spend authority:** NONE granted by this document

## 1. Cost objective

Preserve the existing portfolio's $0 incremental development-spend target. Reuse verified existing entitlements and approved hardware first. Unknown account entitlements, capacity, and invoices remain UNKNOWN-BLOCKED; they must not be assumed free.

The prior illustrative $0–$50 prototype envelope is not a vendor quote or approved spend ceiling. Actual incremental cost is unknown until current account bills, usage, region, plan, credits, capacity, and retention are inspected.

## 2. Cost principles

1. Reuse existing approved infrastructure; do not duplicate identity, databases, hosting, logging, analytics, email, or billing.
2. Build a modular monolith before splitting services.
3. Use static/shared learning content where possible.
4. Use ephemeral, bounded workspaces; suspend idle compute.
5. Separate CPU/runtime from persistent storage so suspension releases compute.
6. Route work to deterministic tools before model inference.
7. Apply local inference only after hardware, electricity, cooling, maintenance, model license and quality costs are measured.
8. Meter actual use, not user-interface estimates.
9. Set hard limits and fail closed when the budget authority is unavailable.
10. No paid overage without explicit opt-in and recorded approval.
11. Do not buy dedicated hosts or enable paid services until measured demand and contribution margin justify them.
12. Security, audit, backup and recovery controls cannot be disabled to meet a cost target.

## 3. Cost inventory required before any purchase

For each provider/resource record:
- provider and product;
- exact account owner and non-secret account identifier;
- exact plan/SKU and region;
- resource ID and environment;
- current entitlement and free allowance;
- unit price and overage price;
- measured usage for at least one representative billing period;
- current and projected monthly invoice;
- credits and expiry;
- tax and currency;
- data egress and retention cost;
- support/maintenance burden;
- exit/export path;
- approver, evidence link and verification timestamp.

Do not store access tokens, private keys, payment details or credentials in this inventory.

## 4. Cost model

### Direct monthly cost

C_month = C_compute + C_storage + C_egress + C_database + C_edge + C_ai + C_observability + C_email + C_payment + C_support

Include only actually used services; do not double-count included credits or bundled allowances.

### Workspace cost

C_workspace = (CPU_seconds × CPU_rate) + (memory_GiB_seconds × memory_rate) + (disk_GiB_days × storage_rate) + egress_cost + artifact_cost + allocated_control_plane_cost

### AI task cost

C_ai_task = input_tokens × input_rate + output_tokens × output_rate + cached_tokens × cached_rate + provider_fees

Use the provider's published unit rates effective at request time. Store model and price version. If provider usage or price is unavailable, mark cost UNKNOWN and do not offer paid inference.

### Gross margin

Gross_margin = (recognized_revenue - attributable_variable_costs) / recognized_revenue

Do not calculate a positive margin by excluding support, payment fees, refunds, credits, storage retention, or shared infrastructure allocation.

## 5. Usage meters

| Meter | Unit | Source of truth |
|---|---|---|
| Workspace CPU | CPU-seconds | LINGOforge worker receipt |
| Workspace memory | GiB-seconds | LINGOforge worker receipt |
| Workspace storage | GiB-days | Storage inventory/measurement |
| Workspace runtime | seconds | Worker lifecycle receipt |
| Build/test jobs | worker-seconds | LINGOforge execution receipt |
| Artifact storage | bytes × retention time | Approved artifact store |
| Artifact egress | bytes | Provider usage report |
| AI input/output | tokens | Provider usage response |
| Model cache | tokens | Provider usage response |
| API usage | requests/CPU time | Edge provider report |
| Database | compute/IO/storage | Provider account report |
| Email | accepted/sent messages | Mail provider report |

Every meter record includes tenant, developer, resource, environment, event time, source reference, measurement version and reconciliation status.

## 6. Budget hierarchy

- Portfolio global cap.
- Product cap for G02 DELUXE.
- Environment cap.
- Service cap.
- Organization/tenant cap.
- Developer cap.
- Task/job cap.

The most restrictive applicable limit wins. Budgets are server-authoritative; clients cannot increase or reset them.

### Default spend posture

- Paid AI: disabled until model and budget are approved.
- Paid workspace overage: disabled.
- Production environment: no discretionary G02 spend.
- Dedicated compute: not approved.
- Cloudflare R2 enablement: not approved by this pack.
- Database plan upgrade: not approved.
- Stripe live mode: not approved.
- Local/open-source tools: permitted only on already-authorized hardware and within license policy.

## 7. Alert and enforcement policy

| Budget consumed | Required behavior |
|---:|---|
| 50% | Notify owner; update forecast |
| 75% | Notify owner and administrator; review demand |
| 90% | Warn users; reduce nonessential background work |
| 100% | Block new discretionary paid workloads and overage |

At 100%, preserve essential security monitoring, audit, backup, incident response and recovery. Do not suspend existing critical services in a way that creates data loss or security exposure.

Budget service unavailable, usage data stale, price unknown or provider bill unreconciled: block new paid work.

## 8. Tier economics

FREE, PLUS, LEGACYXCLUB BLACK and SOVEREIGN are entitlement packages, not separate infrastructure stacks.

Each tier must define:
- included learning catalog;
- active workspace concurrency;
- CPU/memory/disk/time quotas;
- storage and snapshot retention;
- AI allowance and model class;
- build/test allowance;
- collaboration and organization features;
- support level;
- reset period;
- hard cap and suspension behavior;
- upgrade and cancellation behavior.

No tier should advertise unlimited compute, AI, storage, builds, or projects.

Prices must be determined only after workload measurement, vendor quote/account inspection, payment fees, support burden, taxes and margin analysis. No subscription prices are proposed in this pack.

## 9. Cost optimization experiments

Run one experiment at a time and capture baseline:
- suspend idle workspaces after 15 minutes;
- use immutable shared base images;
- cache dependencies by lockfile and image digest;
- reuse course content and static assets;
- cap build concurrency;
- use queue-based burst scheduling;
- route trivial tasks to deterministic tooling;
- compress/trim agent context;
- use local model inference only after full TCO comparison;
- apply lifecycle retention to snapshots/artifacts;
- avoid duplicate telemetry and excessive log retention.

Each experiment must report quality/security impact, savings, operational overhead and rollback.

## 10. Finance dashboard

Required views:
- current month actual vs approved budget;
- forecast vs cap;
- spend by service, environment, tenant and tier;
- cost per active developer;
- cost per workspace-hour;
- cost per successful build;
- cost per AI task and model;
- artifact retention and egress;
- provider invoice reconciliation;
- unused reservations and orphan resources;
- budget exceptions and approvals.

Do not expose other tenants' usage to ordinary developers.

## 11. Purchase approval packet

Before any paid commitment, require:
1. business need and alternatives;
2. exact provider/SKU/region;
3. measured demand and capacity requirement;
4. monthly estimate and maximum exposure;
5. free allowance/credit and expiry;
6. overage, egress, tax and support costs;
7. data/security review;
8. owner and billing account;
9. alert and kill-switch plan;
10. exit/backup plan;
11. explicit human approval.

## 12. Cost acceptance

- [ ] Provider account and invoice access verified read-only.
- [ ] Existing entitlements and resource utilization inventoried.
- [ ] No duplicate service introduced.
- [ ] Usage meters sourced from authoritative provider/Forge evidence.
- [ ] Budget reservation and reconciliation are atomic/idempotent.
- [ ] Threshold alerts tested.
- [ ] Hard cap tested under concurrent load.
- [ ] Budget dependency outage fails closed.
- [ ] No overage occurs without explicit authorization.
- [ ] Per-tier unit economics reviewed.
- [ ] Independent finance/operations review recorded.
