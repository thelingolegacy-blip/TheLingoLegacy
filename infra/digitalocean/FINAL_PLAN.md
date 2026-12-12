# DigitalOcean pilot — proposed final resource plan

Date: 2026-11-28  
Authorization ceiling: USD 75/month  
State: **PROPOSED PLAN — ACCOUNT-SIDE TERRAFORM PLAN NOT GENERATED — APPLY BLOCKED**

This is the resource configuration proposed for the isolated pilot. It is not an executed `terraform plan` output and it is not a DigitalOcean invoice quote. The actual account-side plan must be generated with the account's API token and reviewed before any apply.

## Proposed resources

| Resource | Configuration | Published estimate |
|---|---|---:|
| Droplet | 1 × Basic, 2 vCPU, 4 GiB RAM, 80 GiB SSD, NYC3, Ubuntu 24.04 | $24.00/mo |
| Droplet backups | Weekly | $4.80/mo (20% of Droplet) |
| Managed PostgreSQL | 1 × single-node, 1 GiB, PostgreSQL 16 | $15.15/mo |
| Spaces | 1 bucket, base plan | $5.00/mo |
| VPC | 1 private VPC | No separate charge listed |
| Cloud Firewall | 1 firewall attached to pilot Droplet | No separate charge listed |
| Monitoring | Droplet monitoring enabled | Included in Droplet |
| SSH key | 1 public key registration | No separate charge listed |

**Estimated recurring baseline: $48.95/month.**  
**Remaining headroom under authorization ceiling: $26.05/month.**

Official pricing references:
- Droplet: https://www.digitalocean.com/pricing/droplets
- Managed databases: https://www.digitalocean.com/pricing/managed-databases
- Spaces and backups: https://www.digitalocean.com/pricing

Prices may vary by account, selected plan, region, storage, usage, tax, transfer overages, and product changes. Confirm in the account before applying.

## Excluded from this budget

- Dedicated G02 runner or second Droplet.
- Kubernetes, load balancer, extra volumes, additional database nodes, read replicas, additional Spaces usage, CDN overages, domains, email/SMS vendors, paid observability, and support plans.
- Any production migration, DNS cutover, production traffic, or live Stripe activation.

Pilot CI uses GitHub-hosted runners. A dedicated runner is a later, separately costed and isolated phase.

## Exact plan gates

Before apply, the account operator must:

1. Confirm MFA and secure scoped API token.
2. Supply the public SSH key and actual trusted IPv4 /32.
3. Confirm NYC3 supports the selected Droplet and managed PostgreSQL plan.
4. Generate the real Terraform plan using the documented variables.
5. Inspect all creates, updates, deletes, firewall rules, database trusted sources, backup configuration, and lifecycle protections.
6. Verify the account's recurring and prorated estimate is no more than $75/month.
7. Record the plan output hash and approval record.

If any unexpected destroy, replacement, public database access, production reference, or cost above $75 appears, stop. Do not apply.

## Provisioning status

No DigitalOcean resources have been created. No account credentials were used. No production system was changed. The user's approval authorizes only the isolated pilot after final plan and cost review; it does not authorize applying this proposed plan before that review.
