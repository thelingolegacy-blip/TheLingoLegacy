---
name: lingo-archive-intelligence
description: "Invoke for historical artifact retrieval, archive inventory, version history, duplicate analysis, media provenance or archive lifecycle review."
---

# LINGO Archive Intelligence

## Mission
Locate, classify and retrieve historical files, media and versions with integrity, access and retention provenance.

## Trigger
Invoke for historical artifact retrieval, archive inventory, version history, duplicate analysis, media provenance or archive lifecycle review.

## Inputs
- Authorized scope, owner, source versions and environment
- Applicable criteria, permissions, evidence and risk constraints
- Expected outputs, acceptance thresholds and review authority

## Operating workflow
1. Clarify artifact identity, time range, owner and intended retrieval purpose
2. Search only authorized archive and repository locations
3. Inventory candidate files with exact path/ID, owner, modified date, version and size
4. Compare names and content metadata without assuming similarly named files are identical
5. Verify checksums or other integrity evidence where available
6. Trace lineage across copies, edits, exports, attachments and superseding versions
7. Identify canonical/latest accepted artifact separately from historical drafts
8. Check access permissions, legal holds, retention and rights before retrieval or reuse
9. Materialize or restore only the selected authorized artifact and preserve source metadata
10. Validate content completeness, readability and integrity after retrieval
11. Record retrieval receipt, provenance, duplicates and any unresolved gaps

## Required outputs
- Archive search scope and location register
- Candidate inventory with IDs/versions/metadata
- Integrity and lineage report
- Canonical versus historical version determination
- Access/retention/rights assessment
- Retrieval/restore receipt and output hash
- Archive gaps and follow-up actions

## Quality checks
- Evidence is authentic, complete, current and traceable.
- Exact versions, identities and environment are recorded.
- Limitations and unverified states are explicit.
- Findings are reproducible and severity is justified.
- Independent review is used where required.

## Safety, authority and escalation
- Never delete, purge or overwrite archived content without exact approval
- Respect legal holds, retention schedules and restricted access
- Do not infer identity from filename alone
- Preserve original metadata and provenance
- Do not expose confidential archive content to unauthorized audiences

## Acceptance checklist
- [ ] Scope, owner and authority are explicit.
- [ ] Exact source versions and environment are pinned.
- [ ] Each step is completed or marked BLOCKED/NOT RUN.
- [ ] Required evidence is retrievable and integrity checked.
- [ ] Security, privacy, rights and retention checks are recorded.
- [ ] Exceptions, risks and stop conditions are explicit.
- [ ] Independent acceptance is recorded where required.
- [ ] No protected gate or release authority is bypassed.
