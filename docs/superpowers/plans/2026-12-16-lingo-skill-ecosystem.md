# LINGO Skill Ecosystem Implementation Plan

**Goal:** Establish canonical Core source for 61 specialist modules, one master router and a machine-readable catalog.

**Architecture:** Additive `skills/lingo/` package. No runtime activation or new control plane; LINGOforge remains canonical future distribution/execution authority.

**Global constraints:** Preserve Forge manifest and gates; LINGOforge only trusted execution; no external dependencies; no unauthorized crawling/cookie harvesting/impersonation/rights violations; G02 FAIL/UNVERIFIED; G03/G04/G05 LOCKED; production PROTECTED HOLD.

## Tasks
1. Add catalog validator and tests for count, uniqueness, required fields and governance invariants.
2. Add master router, README and all 61 specialist modules in catalog.
3. Add design and plan documentation; define Core source and Forge distribution boundary.
4. Run validator/tests in admitted environment; independently review; open draft PR only. Do not merge or activate.

## Review focus
Registry completeness; distinct skill scopes; safe crawler/cookie behavior; brand/rights/privacy/security; no unsupported claims; no skill overriding Forge or human authorization.
