# LINGO Evidence Room

LL-ROOM-04 · Evidence intake, integrity and chain of custody

**Proposed owner:** LINGOtrace evidence custodian

## Inputs
Candidate identity, source locator, run/job/step IDs, artifact bytes or locator, capture timestamp

## Operating procedure
Record provenance, scope, byte size, SHA-256 where retrievable, retention and independent correlation. Separate raw restricted material from redacted summaries. Preserve missing and failed evidence.

## Outputs
Evidence index, hash manifest, source correlation and access limitations

## Existing canonical skills
- `lingo-trace-intelligence`
- `lingo-source-verification`
- `lingo-independent-auditor`

## Hard stop
A present file, screenshot, badge or printed checksum is not independent clearance.

## Local register
`register.json` is empty by design. Use the shared record template; link authentic source evidence rather than duplicating sensitive data. The register does not confer clearance or permissions.
