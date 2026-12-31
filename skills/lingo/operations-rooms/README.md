# LINGO Operations Rooms + SPIDI-LINGO KNOTS
Operation LL-OPERATIONS-ROOMS-001 / LL-SPIDI-LINGO-KNOTS-001.

This routing overlay connects nine existing room definitions to six existing system references:
LINGO RECALL, LINGO WARP, LINGOforge, LINGOtrace, Razor Security and the LINGO Unified Master Schedule. It reuses the existing 61-skill catalog; it is not a new skill-certification registry, scheduler, CI workflow, surveillance system, deployment engine or production service.

## Source integration and local usage

- `LINGO-RECALL.md`: continuity protocol; reconcile previous chats, tasks, projects, courses, skills and evidence before each session.
- `SKILL.md`: operational room coordination.
- `room-registry.json` and `rooms/*/README.md`: nine defined rooms, proposed functional responsibility and existing skill references.
- `knot-registry.json`: directed, typed connection graph. All 15 nodes are mutually reachable via Recall, with protected external handoffs explicitly blocked by local tools.
- `record-template.json`: shared record contract. Use private local copies for populated registers; never commit live evidence, customer information, secrets, restricted footage or populated registers to the public repository.

From this directory:
```sh
python3 rooms.py validate
python3 rooms.py status
python3 knots.py validate
python3 knots.py map
python3 -m unittest -v test_rooms.py test_knots.py
```

For an authorized, private single-operator workspace, `rooms.py capture <record.json>` records a local assertion. `knots.py prepare <LL-KNOT-id> <record.json>` emits a non-executing, source-scoped handoff plan. Protected knots return BLOCKED_PROTECTED_EXTERNAL, even when the record contains claimed authorization; only the actual canonical provider and independent reviewers verify it. The tools do not fetch or authenticate references, run work, start cameras, delete data, authorize a gate or deploy. No secrets or raw evidence should appear in any register.

## Control and continuity
Every work item preserves a shared identity, candidate SHA, environment, limited source/evidence references, separate review and authorization, and disclosure of unverified data. Records → WARP/Train → Forge → Evidence/Trace → Verification/Razor → Production → exact human authorization → Deployment → independent live validation → Records is a reference flow, not automatic execution. Electricity, Sewage and Cameras support the flow according to their distinct permissions. The existing Unified Master Schedule should incorporate room status and blockers, not create another schedule.

Preserve the canonical policy, $0 additional spending, Two-Site Lock, fail-closed APIs, separation, and PROTECTED HOLD. The source overlay does not claim runtime installation, admission or deployment. Production readiness remains subject to current canonical G01–G05 policy, reconciliation of other historic labels, qualifying execution evidence and independent review. Current source baseline: 82ae42c2cf75a7350f2f609a588393fff7f39520.
