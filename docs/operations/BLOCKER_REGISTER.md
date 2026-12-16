# LINGO Blocker Register

| ID | Blocker | Evidence | Impact | Required resolution | Status |
|---|---|---|---|---|---|
| ACC-001 | R2 entitlement unavailable | GET bucket list: HTTP 403, Cloudflare 10042 | Storage/asset readiness and Forge evidence storage blocked | Account owner enables R2 through approved Dashboard path; re-run bucket inventory | BLOCKED |
| ACC-002 | GitHub Actions pre-job failure | Six latest runs inspected; all returned zero jobs | No trusted CI execution or test artifacts | Account owner/provider resolves startup/admission issue; verify real jobs, steps, logs and artifacts | BLOCKED |
| ACC-003 | No admitted LINGOforge host | No host identity, admission record, pinned image or execution receipts demonstrated | Lanes 1–5 cannot claim Forge execution | Provision/identify isolated Linux/Docker host; complete admission and isolation tests | BLOCKED |
| ACC-004 | Supabase read path unavailable | Project read reports ACTIVE_HEALTHY; migrations/tables timed out; issue checks reported unavailable/hibernated | Identity/schema readiness unverified | Confirm actual project availability and authorized connection; repeat read-only checks | BLOCKED |
| ACC-005 | Stripe TEST-mode access unverified | No safe credential validation performed | Ledger/payment lane cannot start integration tests | Confirm TEST-only key scope in approved secret store; validate without exposing secret | BLOCKED |
| ACC-006 | D1 migration ledger not reconciled | Seven DBs listed; direct object inventory differs from list metadata; no migration history acceptance | G04 not passed | Map DB IDs to environments and owners; inspect migration manifest/history; preserve before any change | OPEN |
| ACC-007 | Main branch control coverage needs review | Branch API reports protected=false; active ruleset ID 27403956 enforces deletion/non-fast-forward protection and Copilot review on push, but fetched rules did not show required status checks or human PR approval | Change-control coverage not fully demonstrated | Account owner/reviewer verifies required checks, human approval and bypass actors; retain draft PR review | OPEN |
| ACC-008 | Lane dispatch cannot be proven | No Forge worker identity/task/run receipt | Parallel plan is not yet active execution | Dispatch only after worker admission; record task IDs and receipts | BLOCKED |

No blocker may be closed by an agent assertion. Attach new evidence and reviewer decision.

| ACC-009 | No Stripe TEST-mode account exposed | Stripe connected-account inventory lists only a live-mode account | Lane 3 cannot validate test-mode wiring | User/account owner connects or selects the intended TEST-mode Stripe account; never substitute live mode | BLOCKED |
| ACC-010 | Lane 2 test execution unavailable | Source/tests inspected, but no admitted LINGOforge worker; Supabase reads timed out | Identity/auth implementation not runtime-accepted | Admit worker and restore read-only Supabase validation; execute tests on exact commit | BLOCKED |

| ACC-011 | Agent identity and Responsible AI controls not implemented/verified | New standard defines LAID, owner approval, scope/blast radius, expiry/revocation, kill switch, provenance, provider risk, content safety, compliance and human sign-off; no runtime evidence exists | Prevents privileged agent execution and production mutation | Assign accountable human owner; implement LINGO ID/SAAAE enforcement and audit; test lifecycle/scope/kill switch; verify provider contracts, filters and compliance matrix | BLOCKED |
