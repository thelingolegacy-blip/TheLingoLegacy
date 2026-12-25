---
name: lingo-trace-intelligence
description: "Invoke for distributed tracing, service observability, incident analysis, trace/log correlation, SLO review or root-cause evidence."
---

# LINGOtrace Intelligence

## Mission
Correlate logs, metrics, traces and change evidence to establish service behavior, incident timelines and actionable root-cause findings.

## Trigger
Invoke for distributed tracing, service observability, incident analysis, trace/log correlation, SLO review or root-cause evidence.

## Inputs
- Service topology, ownership and trace context conventions
- Time window, timezone, incident/run ID and affected user journey
- Logs, metrics, spans, events and deployment/configuration changes
- Sampling policy, retention, redaction and access permissions
- SLOs, alerts, known failure modes and incident severity
- Privacy/security constraints and evidence retention requirements

## Operating workflow
1. Confirm incident/question, affected services, time window, timezone and exact identifiers
2. Map service topology, trace propagation, ownership and instrumentation coverage
3. Check clock synchronization, trace/span IDs, sampling gaps and retention window
4. Correlate spans, structured logs, metrics, events and deployment/configuration changes
5. Reconstruct request path, latency contribution, retries, errors, queue delays and dependency failures
6. Identify missing instrumentation, high-cardinality labels and noisy/duplicate signals
7. Separate observed facts, inferred causal links and unverified hypotheses
8. Assess SLO impact, affected cohorts, blast radius and duration
9. Recommend targeted instrumentation or alert changes with privacy and cost impact
10. Preserve sanitized evidence bundle and reproducible queries for independent review
11. Feed root-cause, detection gap and remediation into incident/runbook records

## Required outputs
- Service topology and instrumentation coverage map
- Trace/log/metric correlation queries
- Incident timeline and critical-path latency analysis
- SLO impact and blast-radius report
- Evidence-backed findings and uncertainty register
- Instrumentation/alert recommendations
- Sanitized evidence bundle and incident handoff

## Quality checks
- Time window, timezone and IDs are exact
- Clock skew and sampling gaps are disclosed
- Causal statements distinguish evidence from inference
- Sensitive fields are redacted and access controlled
- SLO calculations use correct denominator/window
- Evidence remains retrievable and integrity checked

## Safety, authority and escalation
- Do not log secrets, tokens, payment data or unnecessary personal data
- No production instrumentation/config change without approval
- Preserve retention and access policy; do not purge evidence
- Do not expose trace IDs or internal topology publicly
- LINGOtrace supports evidence; it does not authorize release

## Acceptance checklist
- [ ] Scope, owner and environment are explicit.
- [ ] Authoritative sources and exact versions are pinned.
- [ ] Every step is completed or marked BLOCKED/NOT RUN.
- [ ] Outputs and evidence are versioned and retrievable.
- [ ] Security, privacy and reliability checks are recorded.
- [ ] Risks, stop conditions and rollback are explicit.
- [ ] Human approval exists before protected mutation or spend.
- [ ] LINGOforge execution authority and release gates are preserved.
