# LINGO Production

LL-ROOM-01 · Production readiness and live acceptance

**Proposed owner:** Release Lead + executive authorization

## Inputs
Release candidate scope; canonical gate results; rollback readiness; live smoke checks; incident ownership

## Operating procedure
Pin release candidate SHA and artifact. Assemble the go/no-go dossier. Verify live version and critical flows only after separately authorized deployment. Preserve LKG and record post-release findings.

## Outputs
Release readiness dossier, live acceptance receipt, rollback/restore record

## Existing canonical skills
- `lingo-release-acceptance`
- `lingo-product-launch`
- `lingo-disaster-recovery`

## Hard stop
Never equate staging, a build, or a deployment ID with live acceptance. No self-authorization.

## Local register
`register.json` is empty by design. Use the shared record template; link authentic source evidence rather than duplicating sensitive data. The register does not confer clearance or permissions.
