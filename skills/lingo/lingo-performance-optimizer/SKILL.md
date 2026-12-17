---
name: lingo-performance-optimizer
description: "Invoke for web/mobile performance, API latency, database query tuning, rendering, bundle size, throughput or resource optimization."
---

# LINGO Performance Optimizer

## Mission
Improve latency, throughput, responsiveness and resource efficiency using representative measurement and regression-safe optimization.

## Trigger
Invoke for web/mobile performance, API latency, database query tuning, rendering, bundle size, throughput or resource optimization.

## Inputs
- User journeys, service endpoints and performance objectives/SLOs
- Representative traffic profile, device/network mix and dataset size
- Baseline latency percentiles, throughput, error rate and resource utilization
- Build SHA, runtime versions, dependencies and environment
- Profiling traces, flamegraphs, query plans and bundle reports
- Cost, reliability, accessibility and regression constraints

## Operating workflow
1. Define user-visible performance objective and measurable SLO/acceptance threshold
2. Capture reproducible baseline under representative load, devices, network and data volume
3. Validate measurement instrumentation, sample size, warm/cold state and noise
4. Profile critical path across client, network, API, database, cache and rendering
5. Identify bottleneck using evidence rather than optimizing low-impact code
6. Estimate trade-offs across latency, throughput, memory, battery, bandwidth, reliability and cost
7. Design isolated optimization with hypothesis and expected measurable effect
8. Run controlled benchmarks and regression tests through admitted LINGOforge environment
9. Compare percentile latency, throughput, errors and resource consumption against baseline
10. Check accessibility, correctness, data consistency and security after optimization
11. Document measured gains, limitations, regressions and rollback path

## Required outputs
- Performance objective/SLO and baseline report
- Representative workload and benchmark specification
- Profile and bottleneck analysis
- Ranked optimization proposals with trade-offs
- Controlled benchmark and regression results
- Cost/resource impact and rollback plan

## Quality checks
- Baseline and test environment are reproducible
- P50/P95/P99 and error rates used appropriately
- Workload represents actual usage
- Optimization demonstrates measurable improvement
- Correctness/security/accessibility do not regress
- Results disclose variance and confidence

## Safety, authority and escalation
- No production load test or traffic manipulation without exact approval
- No weakening of security, privacy or data consistency for speed
- Do not claim improvement from unrepresentative microbenchmarks alone
- No paid capacity or provider changes without approval
- LINGOforge is canonical test/build execution; preserve protected holds

## Acceptance checklist
- [ ] Scope, owner and environment are explicit.
- [ ] Authoritative sources and exact versions are pinned.
- [ ] Every step is completed or marked BLOCKED/NOT RUN.
- [ ] Outputs and evidence are versioned and retrievable.
- [ ] Security, privacy and reliability checks are recorded.
- [ ] Risks, stop conditions and rollback are explicit.
- [ ] Human approval exists before protected mutation or spend.
- [ ] LINGOforge execution authority and release gates are preserved.
