---
name: lingo-network-diagnostics
description: "Invoke for DNS resolution, certificate/TLS failures, routing, Worker/origin connectivity, tunnel health, firewall behavior, timeouts, packet loss or network incident analysis."
---

# LINGO Network Diagnostics

## Mission
Diagnose DNS, TLS, routing, connectivity and origin behavior through read-only evidence collection and controlled, reversible tests.

## Trigger
Invoke for DNS resolution, certificate/TLS failures, routing, Worker/origin connectivity, tunnel health, firewall behavior, timeouts, packet loss or network incident analysis.

## Inputs
- Exact hostname, zone, service/resource ID and environment
- Observed symptom, timestamps, client location/network and reproduction steps
- DNS records, proxy mode, route bindings, certificates and origin configuration
- TLS versions, cipher/certificate chain and renewal status
- Logs, traces, health checks, status codes, latency and network metrics
- Change history, authority, rollback and impact constraints

## Operating workflow
1. Define exact hostname/service, environment, client path and expected versus observed behavior
2. Capture current DNS answers, TTLs, proxy state, routes and certificate metadata without changing them
3. Trace resolution from client to edge to tunnel/load balancer/origin and identify each boundary
4. Validate TLS chain, hostname, expiry, SNI, protocol negotiation and origin certificate behavior
5. Correlate HTTP status, latency, retries, timeouts, connection resets and origin health
6. Inspect route precedence, firewall/access policies, tunnel connectivity and origin allowlists
7. Compare healthy and failing paths using controlled tests and synchronized timestamps
8. Separate DNS propagation, client cache, edge cache, tunnel, origin and application causes
9. Design minimal reversible diagnostic or remediation with exact target and rollback
10. Apply only with approval; verify external and internal resolution, TLS, route and application response
11. Preserve traces, commands/results, certificate metadata and final state for incident record

## Required outputs
- Network path and resource inventory
- DNS/TLS/routing snapshot and evidence
- Connectivity test matrix with timestamps
- Failure localization and competing hypotheses
- Scoped remediation/rollback proposal
- Post-change verification and monitoring checklist
- Incident evidence bundle

## Quality checks
- Exact host/resource/environment are identified
- Read-only snapshot precedes any mutation
- DNS/TLS conclusions are based on actual resolver/certificate evidence
- Edge, tunnel and origin are evaluated separately
- Tests distinguish network from application failures
- Rollback and propagation risk are documented

## Safety, authority and escalation
- No DNS, route, firewall, tunnel, certificate or Access policy change without exact approval
- Never expose private keys, tokens or secret origin credentials
- Do not weaken TLS, bypass Access or open broad firewall ingress as a shortcut
- Preserve existing zones, routes and tunnels; no duplicate resource creation
- Escalate suspected compromise, certificate-key exposure and production outage

## Acceptance checklist
- [ ] Exact resource, environment, owner and authority are explicit.
- [ ] Primary evidence and versions are recorded before changes.
- [ ] Each workflow step is completed or marked BLOCKED/NOT RUN.
- [ ] Outputs are retrievable, versioned and evidence-linked.
- [ ] Security, privacy, data integrity and operational safety checks are recorded.
- [ ] Risks, stop conditions and rollback are explicit.
- [ ] Human authorization precedes protected changes or spend.
- [ ] No protected gate or LINGOforge authority boundary is bypassed.
