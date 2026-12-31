# LINGO Train Pipeline Station

LL-ROOM-07 · Dependency-aware delivery queue and release rail

**Proposed owner:** LINGO WARP / LINGOforge

## Inputs
Work item, current evidence, dependencies, repository / environment, owner, authorization scope

## Operating procedure
Queue unresolved tasks in dependency order. Reuse existing jobs, gate checks and runners. Route independent work in parallel within authorized bounds. Hold blocked trains at the affected gate; never bypass a missing predicate.

## Outputs
Work-item ledger, dispatch plan, queue blockers and handoff receipts

## Existing canonical skills
- `lingo-warp-command`
- `lingo-project-director`
- `lingo-forge-execution`
- `lingo-release-acceptance`

## Hard stop
No second CI system, duplicate runner, or automatic production dispatch. Keep G02 dedicated runner requirements.

## Local register
`register.json` is empty by design. Use the shared record template; link authentic source evidence rather than duplicating sensitive data. The register does not confer clearance or permissions.
