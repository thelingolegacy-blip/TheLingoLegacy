# LINGO Deployment

LL-ROOM-02 · Controlled release execution

**Proposed owner:** Deployment operator / LINGOforge

## Inputs
Approved exact artifact, target, authorization, environment protections, rollback plan

## Operating procedure
Prepare immutable deployment manifest and dry-run where permitted. Check exact human authorization and effective controls before executing any promotion. Record provider result and hand to Verification.

## Outputs
Deployment manifest, change authorization reference, provider ID, rollback target

## Existing canonical skills
- `lingo-forge-execution`
- `lingo-configuration-manager`
- `lingo-release-acceptance`

## Hard stop
No merge, promotion, activation, rollback, DNS/route change or store release by implication.

## Local register
`register.json` is empty by design. Use the shared record template; link authentic source evidence rather than duplicating sensitive data. The register does not confer clearance or permissions.
