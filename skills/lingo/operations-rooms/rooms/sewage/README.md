# LINGO Sewage

LL-ROOM-08 · Quarantine, cleanup and technical-debt treatment

**Proposed owner:** Razor / Data Steward

## Inputs
Failed artifacts, obsolete caches, duplicates, drift, vulnerabilities and retention policy

## Operating procedure
Identify and classify waste; quarantine corrupt or suspicious candidates without destroying evidence; propose isolated repair, de-duplication or cleanup. Check legal/retention hold, dependency impact, backup and authorization before any deletion; retest repaired items.

## Outputs
Quarantine register, remediation candidate, cleanup approval and reconciliation receipt

## Existing canonical skills
- `lingo-recovery-and-repair`
- `lingo-data-inspector`
- `lingo-cache-manager`
- `lingo-privacy-compliance`
- `lingo-disaster-recovery`

## Hard stop
No automatic deletion, evidence destruction, credential disposal without rotation plan, or production data mutation.

## Local register
`register.json` is empty by design. Use the shared record template; link authentic source evidence rather than duplicating sensitive data. The register does not confer clearance or permissions.
