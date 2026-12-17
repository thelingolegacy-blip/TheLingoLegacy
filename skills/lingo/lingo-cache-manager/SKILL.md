---
name: lingo-cache-manager
description: "Invoke for cache architecture, TTL policy, invalidation, cache stampedes, stale reads, eviction or cache recovery."
---

# LINGO Cache Manager

## Mission
Maintain cache correctness, freshness and resilience while preventing stale authorization, financial or user-critical data from being served.

## Trigger
Invoke for cache architecture, TTL policy, invalidation, cache stampedes, stale reads, eviction or cache recovery.

## Inputs
- Cache layer, key schema, data class and authoritative source
- Read/write patterns, freshness SLA, TTL and invalidation events
- Traffic, hit/miss, latency, eviction and memory metrics
- Consistency requirements and sensitive-data classification
- Failure modes, fallback behavior and recovery constraints

## Operating workflow
1. Map cache layers, owners, keys, data classes and authoritative source for each value
2. Classify data by freshness and consistency requirements; exclude data that must not be cached
3. Define key namespace, tenant isolation, versioning, TTL, stale-while-revalidate and eviction policy
4. Design invalidation for writes, deletes, permission changes, account closure and schema version changes
5. Prevent cache stampedes, thundering herds, hot keys and unbounded growth
6. Verify tenant/user authorization is checked independently of cache presence
7. Measure hit rate, miss latency, stale age, evictions, memory and origin load
8. Test cold start, origin outage, partial failure, invalidation race and recovery in isolation
9. Roll out policy changes incrementally with fallback to authoritative source
10. Verify stale data cannot affect balances, entitlements, identity, permissions or other critical decisions
11. Document cache operations, alerts, recovery and owner responsibilities

## Required outputs
- Cache topology and key/data ownership map
- Freshness/TTL and invalidation matrix
- Tenant-isolation and authorization review
- Metrics baseline and capacity assessment
- Failure/recovery test plan and results
- Rollout/rollback plan and operations runbook

## Quality checks
- Every cached datum has authoritative source and freshness target
- Authorization is never inferred from cached data alone
- Invalidation covers all material mutations
- Sensitive and financial data receive strict consistency treatment
- Failure fallback is bounded and tested
- Metrics reveal stale age and origin impact

## Safety, authority and escalation
- Never make cache the system of record
- Never cache secrets or authorization tokens without approved design
- Do not cache authoritative ledger balances or payment states as final truth
- No production cache flush/config change without approval
- Preserve tenant isolation and fail closed on authorization uncertainty

## Acceptance checklist
- [ ] Scope, owner and environment are explicit.
- [ ] Authoritative sources and exact versions are pinned.
- [ ] Every step is completed or marked BLOCKED/NOT RUN.
- [ ] Outputs and evidence are versioned and retrievable.
- [ ] Security, privacy and reliability checks are recorded.
- [ ] Risks, stop conditions and rollback are explicit.
- [ ] Human approval exists before protected mutation or spend.
- [ ] LINGOforge execution authority and release gates are preserved.
