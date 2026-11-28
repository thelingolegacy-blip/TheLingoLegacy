# LINGO LEGACY — DigitalOcean Sovereign Platform Pilot

Status: **SOURCE PREPARED — NOT PROVISIONED — NOT PRODUCTION CERTIFIED**  
Date: 2026-11-28  
Change class: isolated infrastructure pilot; no production DNS, Cloudflare, Firebase, Stripe, or existing runtime mutation.

## Purpose

Prove whether DigitalOcean can host a controlled LINGO LEGACY runtime and a dedicated CI execution environment. This is an additive, isolated pilot. It does not replace the canonical GitHub repository, Cloudflare production edge, existing Firebase projects, or current release governance.

## Initial topology

- Region: NYC3 (proposed; confirm account-region availability before apply).
- OS: Ubuntu 24.04 LTS.
- Compute: Basic Droplet, 2 vCPU / 4 GiB RAM / 80 GiB SSD (pilot application/control-plane host).
- Network: dedicated VPC; Cloud Firewall plus host firewall; SSH restricted to one administrator CIDR.
- Access: SSH public key only; password and root SSH login disabled.
- Bootstrap: Docker Engine, Compose plugin, Git, jq, fail2ban, unattended upgrades.
- Application services: deployed later as reviewed Compose stacks with pinned images and non-root containers.
- Data: begin with isolated PostgreSQL and encrypted off-host backups. Managed PostgreSQL and Spaces are optional add-ons and must be separately cost-approved.
- CI: Forgejo + Woodpecker can be evaluated in a separate service profile; the G02 runner remains isolated from application workloads and receives no production secrets.

## Security and governance

1. Fail closed. No public SSH, no password SSH, no default application credentials.
2. No secrets in Git, Terraform variables files, cloud-init logs, user data, or CI artifacts.
3. Keep production domains and Cloudflare routes unchanged.
4. No production database import or customer data in the pilot.
5. Keep Stripe in test mode until webhook signatures, idempotency, refunds, and reconciliation tests pass.
6. No real-money wagering, cash-out, or prize redemption in That’s My Lingo; preserve the virtual-credit preview boundary.
7. SAAAE authorization must be enforced server-side, with immutable approval/audit records. UI-only role checks are insufficient.
8. CI runners must be ephemeral or isolated, least-privileged, and must not share Docker socket access with untrusted jobs.
9. Backups are not accepted until a restore drill has been executed and independently checked.
10. Promotion requires the established evidence → verification → acceptance → authority → transition chain.

## Cost model (indicative, not a quote)

DigitalOcean currently lists the 2 vCPU / 4 GiB Basic Droplet at about **$24/month**. Optional managed PostgreSQL starts around **$15/month**, and Spaces starts at **$5/month**. Droplet backups, transfer overages, domains, monitoring add-ons, tax, and other resources may increase the total. A one-node pilot is not high availability.

Indicative baseline:
- Droplet: ~$24/month
- Optional managed PostgreSQL: from ~$15/month
- Optional Spaces: from ~$5/month
- Backups: additional charge

The minimum compute-only pilot is therefore about $24/month before backup or other add-ons. A full managed-data pilot is approximately $44/month before backups and other usage. These figures must be rechecked in the DigitalOcean control panel immediately before provisioning.

## Provisioning

Requirements:
- Terraform >= 1.6
- DigitalOcean provider token supplied through `DIGITALOCEAN_TOKEN` (environment only; never commit it)
- Public SSH key uploaded/provided as a Terraform variable
- A fixed administrator IPv4 CIDR, e.g. `203.0.113.10/32` (replace with the operator's actual trusted egress CIDR)
- Explicit budget approval for the exact plan and optional services

Commands:

```sh
cd infra/digitalocean
terraform init
terraform fmt -check
terraform validate
terraform plan -out=tfplan
# Review every resource and estimated monthly cost before apply.
terraform apply tfplan
```

Never commit `.tfstate`, `.tfplan`, provider credentials, private keys, generated passwords, or cloud-init rendered output.

## Acceptance gates

| Gate | Acceptance evidence | Initial state |
|---|---|---|
| DO-01 | Account security: MFA, scoped API token, SSH key inventory, alerts | NOT VERIFIED |
| DO-02 | Terraform fmt/validate/plan succeeds against the account | NOT RUN |
| DO-03 | Droplet, VPC, Cloud Firewall exist in intended region | NOT PROVISIONED |
| DO-04 | SSH key-only access works from approved CIDR; root/password blocked | NOT RUN |
| DO-05 | OS updates, Docker, Compose, fail2ban and host firewall verified | NOT RUN |
| DO-06 | Container image provenance, pinned versions, non-root and secret handling reviewed | NOT RUN |
| DO-07 | Application health, auth, API, web and mobile integration tests pass | NOT RUN |
| DO-08 | PostgreSQL migration, backup and full restore drill pass | NOT RUN |
| DO-09 | Monitoring, alert delivery, disk/CPU/memory thresholds verified | NOT RUN |
| DO-10 | CI runner identity, nonzero runner ID, job execution, logs and artifact checksum independently verified | BLOCKED |
| DO-11 | SAAAE negative authorization tests and audit trail pass | NOT RUN |
| DO-12 | Security, privacy, accessibility, load and failure-recovery tests pass | NOT RUN |
| DO-13 | Independent reviewer accepts evidence and exact release scope | NOT AUTHORIZED |

## Rollback and teardown

For a pilot-only environment, first preserve evidence and export any test data. Then remove only resources created by this Terraform workspace after explicit approval. Do not run `terraform destroy` against a workspace that may contain shared or production resources. Do not change DNS or migrate production data as part of this pilot.

## Decision

DigitalOcean is a candidate for a self-managed application/runner environment. Cloudflare remains the existing production edge until a separate, evidence-backed architecture decision is approved. A successful Terraform apply is infrastructure provisioning—not proof that every LINGO product is fully functional or production-ready.
