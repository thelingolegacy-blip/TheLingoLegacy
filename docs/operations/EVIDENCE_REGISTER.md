# LINGO Evidence Register

**Evidence class:** read-only inventory unless stated otherwise.  
**No secrets, customer rows, or production payloads were collected.**

| Evidence ID | Source / object | Observation | Disposition |
|---|---|---|---|
| EVD-001 | Core repository main | `thelingolegacy-blip/TheLingoLegacy`, main SHA `544e495e497f1007c3eb0188616e90e4b147a954` | Baseline captured |
| EVD-002 | Core PR #859 | Merged; Master A–Z Enterprise Completion Register; merge commit equals baseline SHA | Source artifact merged; not execution certification |
| EVD-003 | Core PR #75 | Open/draft Web front-door PR; head `f0b54d280a64d09d689c25c5746dd45d466856b1` | Not accepted/released |
| EVD-004 | Enterprise PR #31 | Open/draft isolated game platform runtime PR; head `c26fd0bc0635a955c072587aca6de5141e2255c8` | Not accepted/released |
| EVD-005 | Core Actions runs | 49825515727, 49825513083, 49825513004, 49825512974, 49825512957, 49825512817 | All job-list calls returned zero jobs; no execution steps proven |
| EVD-006 | Cloudflare identity | Authenticated account name THE LINGO LEGACY | Identity read only |
| EVD-007 | Cloudflare R2 | HTTP 403, error 10042; Dashboard enablement required | R2 blocked |
| EVD-008 | Cloudflare subscription read | HTTP 403, error 10000; connection lacks billing:read/billing:write | Billing state unavailable; no billing action taken |
| EVD-009 | Cloudflare D1 inventory | Seven DB IDs/names listed; direct sqlite_master reads found application objects in six; My-binding exposed only _cf_KV | Schema objects inventoried; migrations/restore not accepted |
| EVD-010 | Supabase project | Project zoksxavxmgnkrthselek reports ACTIVE_HEALTHY | Status read only |
| EVD-011 | Supabase schema/migrations | Table and migration calls timed out; issues endpoint returned unavailable/hibernated checks | Schema/security status UNVERIFIED |
| EVD-012 | Operations branch | `ops/execution-acceleration-2026-12-16` created from baseline SHA | Isolated documentation branch |

## Evidence limitations
- GitHub run metadata and empty job lists do not identify the provider-side root cause.
- D1 object presence does not prove required migrations, data integrity, access control, backups, or restore.
- Supabase project status conflicts with unavailable/hibernated check responses; reconcile before relying on it.
- No Stripe secret was read, printed, or validated.
- No LINGOforge worker admission or task execution is evidenced.

| EVD-013 | Core identity source review | LINGO ID schema, SAAAE policy/authorization implementation and tests, Firebase ID-token verifier and tests inspected | Source contracts observed; tests not run; no runtime acceptance |
| EVD-014 | G02 diagnostic workflow | `.github/workflows/runner-dispatch-diagnostic.yml` uses self-hosted labels and `if: false` | Intentional disabled control; must not be re-enabled as workaround |
| EVD-015 | Stripe connected account inventory | One connected account returned with `livemode=true`; no TEST-mode account exposed | Lane 3 blocked; no Stripe API call made |

| EVD-016 | Core main ruleset | Active ruleset `Lingo - protect main`, ID `27403956`; rules returned: deletion protection, non-fast-forward protection, Copilot code review on push | Partial branch-control evidence; required status checks and human approval not shown in returned rules |

| EVD-017 | Draft operations PR #864 | OPEN / DRAFT; head `111645f51316231a7cd1e3d1cc4895a7a4750a16`, base `544e495e497f1007c3eb0188616e90e4b147a954`, six documentation files | Human review required; no merge/auto-merge |

| EVD-018 | Agent Identity and Responsible AI governance standard | `docs/operations/LINGO_Agent_Identity_and_Responsible_AI_Governance.md` added to draft operations PR | Design requirement only; implementation and runtime enforcement NOT VERIFIED; READ-ONLY default remains |
