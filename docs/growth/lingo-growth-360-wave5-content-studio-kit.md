# LINGO GROWTH 360 — Wave 5 Content Studio & Editorial Operations Kit

**Status:** Operational design draft for owner review; no live publishing integration  
**Parent:** THE LINGO LEGACY — One Legacy. Many Worlds.  
**Prepared:** 2026-12-13  
**Operating mode:** Manual, approval-gated, rights-first

## 1. Studio operating model

One shared editorial control plane; separate brand/family work queues. Shared standards do not flatten distinct product identities. Parent attribution appears where appropriate; Loyalty Lane remains a separately owned business identity.

### Workflow states (strict sequence)

1. **INTAKE** — request, intended audience, objective, destination, requested date and owner.
2. **TRIAGE** — classify product readiness, risk, sensitivity, claims and required reviewers.
3. **BRIEFED** — approved message, format, CTA, channel and measurement definition.
4. **ASSET-CHECK** — provenance, creator, license, releases, permissions and expiry recorded.
5. **DRAFT** — copy, design, video, captions, transcript and alt text prepared.
6. **FACT-CHECK** — product status, technical statements, claims and links checked against current evidence.
7. **BRAND-REVIEW** — parent identity, family voice, spelling, visual standards and no-star rule.
8. **RIGHTS-PRIVACY-REVIEW** — copyright, trademarks, likeness, consent, personal data and confidential information.
9. **ACCESSIBILITY-REVIEW** — captions, transcripts, alt text, contrast, readable type, keyboard/touch access and reduced motion.
10. **OWNER-APPROVAL** — named product/business owner approves exact final version and destination.
11. **PUBLISH-AUTHORIZATION** — separate approval for the exact post, account, date/time and platform.
12. **MANUAL-PUBLISH** — authorized operator publishes; capture exact URL and timestamp.
13. **MONITOR** — moderation, support, corrections and safety review.
14. **CLOSED / ARCHIVED** — preserve final file, approvals, source evidence, metrics and takedown/expiry date.

A change to copy, asset, CTA, destination, claim, audience or timing after approval invalidates the affected approval and returns the item to the appropriate review state. A draft approval is not publication authorization.

## 2. Intake schema

Every item must carry:
- Unique content ID and parent workstream/issue.
- Portfolio family, product, product owner role and requester role.
- Objective, audience hypothesis and intended audience need.
- Product readiness label: LIVE, PREVIEW, PROTOTYPE, CONCEPT, RESEARCH-ONLY or BLOCKED.
- Channel, destination URL, format, language and requested publish window.
- Primary CTA and named measurable event.
- Claims and evidence links, with evidence date and environment.
- Asset IDs, source, creator, license/permission scope, releases, expiry and attribution.
- Privacy classification; consent basis; redaction requirements.
- Moderation risk, escalation owner and response coverage.
- Accessibility checklist and deliverables.
- Draft version, reviewer decisions, owner approval and exact publication authorization.
- Final publication URL, timestamp, operator, corrections and takedown/expiry date.

Missing rights, evidence, owner, consent or destination is a HOLD—not a reason to guess.

## 3. Reusable content specification templates

| Format | Required production elements | Quality gate |
|---|---|---|
| Short video | Hook, factual script, shot list, rights-cleared visuals, captions, transcript, CTA | Claims, audio/music rights, captions, safe area |
| Product demo | Environment, commit/build/version, observed steps, limitations, recording consent | Demo must match stated status; no simulated feature presented as live |
| Carousel | Cover, one idea per panel, source notes, alt text, readable contrast | Mobile legibility and factual consistency |
| Article | Headline, summary, sources, author, update date, links, CTA | Fact-check, attribution, accessibility |
| Founder note | First-person approval, factual timeline, personal privacy review | No fabricated milestones or implied commitments |
| Newsletter | Consent list, sender identity, subject, unsubscribe, link checks | Consent, deliverability and privacy review |
| FAQ | Question, concise answer, evidence, limitations, owner | No legal/medical/financial guarantees |
| Changelog | Version, date, environment, changes, known issues | Only shipped/verified changes marked complete |
| Partner brief | Scope, status, mutual expectations, rights, approval contacts | No partnership claim before executed agreement |

## 4. Rights, privacy and consent controls

- Maintain an asset register with original source, creator, date acquired, license/contract, permitted media, territory, term, attribution and restrictions.
- Obtain written model/likeness releases for identifiable people where required; verify guardian/authorized consent for minors before any use. Do not publish sensitive personal data.
- Music, fonts, stock media, game characters, third-party logos and AI-generated assets each need documented rights review; AI generation does not automatically clear trademarks, likeness or training-data issues.
- Preserve original files and hashes; edits create new versions linked to the source.
- No asset is “cleared” because it appears in a mockup, archive, prototype, AI output or existing post.
- Keep private credentials, unreleased product details, customer information, account identifiers and confidential partner material out of public drafts.
- Provide a correction/takedown path and record the decision, scope and completion evidence.

## 5. Accessibility and quality standard

- Video: synchronized captions; transcript for substantive audio; do not rely on color or sound alone.
- Images: meaningful alt text; decorative images marked appropriately; text inside images repeated in accessible copy.
- Design: sufficient text/background contrast, readable type, logical headings, clear focus states and no flashing content.
- Motion: respect reduced-motion preferences; do not autoplay sound; ensure controls remain available.
- Interaction: keyboard access on web, touch target adequacy on mobile, understandable labels and errors.
- Language: plain-language summaries for complex features; explain acronyms on first use.
- Test at narrow mobile width and desktop; record device/browser and issues.

## 6. Moderation and incident runbook

### Severity
- **S0 — Critical:** credible threat, exposed credentials/private data, severe safety issue, unlawful content. Immediately restrict access or hide the affected content where authorized; preserve evidence; notify designated incident owner; escalate through approved channels.
- **S1 — High:** credible rights complaint, impersonation, harmful misinformation, targeted harassment, suspected account compromise. Pause related content and escalate to owner/legal/security reviewer.
- **S2 — Normal:** spam, ordinary abuse, factual correction request, broken link or accessibility defect. Triage within the next staffed review window; correct, respond or remove as appropriate.
- **S3 — Routine:** questions, suggestions and ordinary feedback. Acknowledge within the published support window.

Never promise 24/7 response unless staffed. Do not disclose reporter identity or private moderation evidence. Do not argue with users or amplify abusive material.

### Required incident record
Content ID; URL; timestamp/timezone; report source; severity; evidence location; privacy/rights impact; actions taken; decision owner; user response; correction/takedown status; recurrence prevention; closure reviewer.

## 7. Corrections, takedowns and retention

- Correct material factual errors promptly after owner verification; label material corrections and preserve prior versions internally.
- For rights/privacy complaints, pause redistribution while the authorized reviewer assesses scope; preserve relevant evidence without further publication.
- Remove or restrict content only through an authorized account operator; record the exact URL and action result.
- Honor license expiry, consent withdrawal and contractual takedown requirements; schedule expiry reminders in the register.
- Retain approval records and source evidence under an owner-approved retention schedule; do not invent a legal retention period.

## 8. First 30-day studio production calendar

This is an internal production plan, not a public posting schedule. It begins only after Wave 4 audience briefs and owner assignments are approved.

| Day | Studio activity | Deliverable / gate |
|---:|---|---|
| 1 | Intake and owner confirmation | Approved request records |
| 2 | Portfolio readiness and risk triage | Status and risk labels |
| 3 | Evidence and claims collection | Source/evidence register |
| 4 | Asset provenance review | Rights checklist |
| 5 | Brief approval | Signed-off creative brief |
| 6 | Copy/script drafting | Draft v1 |
| 7 | Visual/storyboard drafting | Storyboard v1 |
| 8 | Short-form cut / carousel layout | Draft media v1 |
| 9 | Article/FAQ/changelog drafting | Text package v1 |
| 10 | Captions, transcript and alt text | Accessibility package |
| 11 | Product-status and factual review | Fact-check record |
| 12 | Brand and spelling review | Brand review record |
| 13 | Rights/privacy review | Rights disposition |
| 14 | Accessibility and device review | Accessibility disposition |
| 15 | Revision sprint | Draft v2 |
| 16 | Owner review | Approve / revise / hold |
| 17 | Final asset export | Versioned final candidate |
| 18 | Link and destination checks | Destination test record |
| 19 | Publication authorization request | Exact-post approval packet |
| 20 | Manual publication only if authorized | URL and timestamp evidence |
| 21 | Moderation and response review | Incident/feedback log |
| 22 | Performance data capture | Native platform metrics |
| 23 | Corrections and accessibility remediation | Change record |
| 24 | Second content batch intake | New request records |
| 25 | Rights/claims review for batch two | Clearance matrix |
| 26 | Drafting and design | Batch-two draft |
| 27 | Owner review | Decision record |
| 28 | Authorization and manual publish, if approved | Publication evidence |
| 29 | Analytics and safety review | Performance/risk summary |
| 30 | Retrospective and next-cycle decision | Lessons, backlog and owner decision |

## 9. Roles and separation of duties

- **Requester:** defines need and desired outcome.
- **Portfolio/product owner:** confirms readiness, factual accuracy and business intent.
- **Editor:** owns copy structure, clarity and consistency.
- **Designer/producer:** creates versioned media and source records.
- **Rights/privacy reviewer:** checks licenses, consent, personal data and claims.
- **Accessibility reviewer:** checks accessibility deliverables and devices.
- **Publisher:** posts only after exact publication authorization.
- **Moderator:** monitors comments and incidents.
- **Independent reviewer:** samples evidence and verifies approvals; cannot self-approve their own production work.

One person may cover multiple roles in a small team, but owner approval and publication authorization must remain explicit and auditable. Where independence is required, use a different reviewer.

## 10. Acceptance checklist

- [ ] Intake schema and unique content IDs in use.
- [ ] Per-family queues and template inventory mapped.
- [ ] Asset rights/consent register complete for every proposed asset.
- [ ] Claims/evidence and product-readiness review complete.
- [ ] Accessibility package and responsive checks complete.
- [ ] Moderation severity, staffed coverage and escalation path named.
- [ ] Correction, takedown and retention procedures accepted.
- [ ] Owner approval recorded for exact final versions.
- [ ] Publication authorization separate from draft approval.
- [ ] Manual publishing evidence and post-publication monitoring procedure tested.
- [ ] No external scheduling, automation, paid spend or vendor commitment without separate review and approval.

**No public post, account connection, scheduler integration, paid promotion or vendor spend is authorized by this kit.**
