---
name: lingo-network-diagnostics
description: "Invoke for DNS records, domain resolution, TLS certificates, HTTP routing, connectivity failures, origin reachability or network latency."
---

# LINGO Network Diagnostics

## Mission
Diagnose DNS, TLS, routing, connectivity and origin behavior using safe, read-only evidence and controlled test paths.

## Trigger
Invoke for DNS records, domain resolution, TLS certificates, HTTP routing, connectivity failures, origin reachability or network latency.

## Inputs
- Hostname/domain, affected region and user-visible symptom
- Expected DNS/route/TLS configuration and authoritative zone
- Resolver outputs, HTTP status, headers, TLS chain and timestamps
- Origin/service health, recent changes and network path
- Environment, criticality, maintenance window and rollback constraints

## Operating workflow
1. Confirm exact hostname, path, environment, region and symptom window
2. Record current DNS answers, TTLs, authoritative nameservers and resolver differences
3. Inspect TLS certificate chain, SANs, expiry, protocol and hostname validation
4. Trace HTTP redirects, status codes, headers, cache behavior and route selection
5. Compare edge, tunnel, origin and upstream connectivity using read-only probes
6. Correlate DNS/TLS/routing observations with service logs, traces and recent changes
7. Distinguish DNS propagation, certificate, firewall, tunnel, origin and application-layer causes
8. Assess blast radius and identify reversible remediation options
9. Prepare exact before/after record and rollback; obtain approval before changes
10. Execute only approved network changes through authorized control plane
11. Verify from multiple resolvers/regions and retain timestamps, outputs and incident report

## Required outputs
- DNS/authority snapshot and resolver comparison
- TLS chain and certificate validation report
- HTTP route/redirect/header trace
- Origin/connectivity and regional comparison
- Root-cause hypotheses and blast-radius analysis
- Approved change/rollback plan and verification evidence

## Quality checks
- Hostname, resolver, region and timestamp are recorded
- DNS results are distinguished from cached answers
- TLS validation includes hostname and chain
- HTTP status and redirects are traced end-to-end
- Read-only diagnostics precede configuration change
- Post-change verification is independent

## Safety, authority and escalation
- No DNS, tunnel, firewall, route or certificate mutation without exact approval
- Do not expose private IPs, tokens or origin credentials publicly
- Do not disable TLS validation as a workaround
- Preserve existing records and configuration snapshots
- Stop if diagnostic traffic could disrupt production

## Acceptance checklist
- [ ] Scope, owner and environment are explicit.
- [ ] Authoritative sources and exact versions are pinned.
- [ ] Every step is completed or marked BLOCKED/NOT RUN.
- [ ] Outputs and evidence are versioned and retrievable.
- [ ] Security, privacy and reliability checks are recorded.
- [ ] Risks, stop conditions and rollback are explicit.
- [ ] Human approval exists before protected mutation or spend.
- [ ] LINGOforge execution authority and release gates are preserved.
