---
name: lingo-performance-optimizer
description: "Invoke for latency, throughput, responsiveness, memory/CPU/storage usage, bundle size, build time, database query performance or performance regression analysis."
---

# LINGO Performance Optimizer

## Mission
Improve application and build performance using representative measurement, bottleneck isolation and safe optimization with regression controls.

## Trigger
Invoke for latency, throughput, responsiveness, memory/CPU/storage usage, bundle size, build time, database query performance or performance regression analysis.

## Inputs
- Service/app/build identity, exact SHA, environment and device/runtime matrix
- User journeys, performance SLOs, budgets and critical operations
- Baseline metrics, traces, profiles, logs and workload characteristics
- Code paths, dependencies, queries, cache policy and infrastructure limits
- Data sensitivity, reliability constraints and rollback options
- Test environment, representative datasets and acceptance criteria

## Operating workflow
1. Define user-facing performance objective and exact journey/operation under study
2. Establish baseline with representative device, network, workload, dataset and time window
3. Validate instrumentation, sampling, clocks and metric definitions before interpreting results
4. Profile end-to-end path and separate client, network, edge, service, database and third-party latency
5. Identify binding bottleneck using traces, CPU/memory profiles, query plans, bundle analysis or queue metrics
6. Estimate impact and risk of candidate changes; prioritize by measured user benefit and reversibility
7. Design one change at a time with predicted effect, regression checks and rollback
8. Run repeatable benchmarks on exact SHA/environment with warm/cold and percentile reporting
9. Check memory leaks, concurrency, cache freshness, battery/network use and degraded-mode behavior
10. Compare results to baseline with variance and confidence; reject optimizations that shift cost or harm correctness
11. Record accepted change, performance budget, alert threshold and regression test
12. Monitor after approved rollout and revert if SLOs, reliability or data integrity regress

## Required outputs
- Performance objective/SLO and workload definition
- Baseline profile and measurement-quality notes
- End-to-end latency/resource breakdown
- Bottleneck analysis and prioritized optimization options
- Benchmark plan and exact run results
- Before/after comparison with variance and regression checks
- Performance budget, monitoring and rollback record

## Quality checks
- Benchmarks use representative workload and hardware/network
- Percentiles and sample sizes are reported, not averages alone
- Optimization preserves correctness, security and accessibility
- Before/after tests use comparable conditions and exact SHAs
- Resource shifts and cost trade-offs are disclosed
- Regression thresholds and rollback are actionable

## Safety, authority and escalation
- Do not benchmark or load-test production without explicit capacity and incident approval
- No provider scaling/spend, cache mutation, schema/index change or deployment without authorization
- Do not optimize by weakening authentication, privacy, encryption or data integrity
- Use LINGOforge for canonical build/test execution; never claim unrun benchmarks passed
- Escalate resource exhaustion, data corruption, privacy leaks and unstable SLOs

## Acceptance checklist
- [ ] Exact resource, environment, owner and authority are explicit.
- [ ] Primary evidence and versions are recorded before changes.
- [ ] Each workflow step is completed or marked BLOCKED/NOT RUN.
- [ ] Outputs are retrievable, versioned and evidence-linked.
- [ ] Security, privacy, data integrity and operational safety checks are recorded.
- [ ] Risks, stop conditions and rollback are explicit.
- [ ] Human authorization precedes protected changes or spend.
- [ ] No protected gate or LINGOforge authority boundary is bypassed.
