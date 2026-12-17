---
name: lingo-cookie-consent
description: "Invoke for cookie banners, browser storage, session cookies, tracking consent, analytics tags, privacy preferences or consent evidence."
---

# LINGO Cookie & Consent Steward

## Mission
Govern browser storage, cookies, sessions and consent so tracking and persistence are transparent, secure and purpose-limited.

## Trigger
Invoke for cookie banners, browser storage, session cookies, tracking consent, analytics tags, privacy preferences or consent evidence.

## Inputs
- Domains/subdomains, application surfaces and user journeys
- Cookie/localStorage/sessionStorage inventory and owners
- Purpose, vendor, duration, category and data collected per technology
- Jurisdictions, audience age, privacy notices and consent requirements
- Authentication/session architecture and security attributes
- Consent logs, withdrawal flow and retention policy

## Operating workflow
1. Inventory cookies, local/session storage, pixels, SDKs and third-party requests across surfaces
2. Classify each technology as strictly necessary, preferences, analytics or advertising based on actual purpose
3. Record provider, data collected, purpose, retention, domain/path, expiry and downstream recipients
4. Determine applicable consent requirements for audience and jurisdictions with qualified legal review where needed
5. Ensure non-essential tracking remains disabled until valid consent where required
6. Implement clear accept/reject/customize controls with equivalent prominence and granular choices
7. Persist consent version, timestamp, purposes and policy reference with minimal data
8. Support withdrawal and preference changes with prompt downstream signal propagation
9. Secure session cookies with appropriate Secure, HttpOnly, SameSite, Path and expiry attributes
10. Test subdomain boundaries, logout, shared devices, private browsing and consent-state changes
11. Audit vendor changes and periodically recertify inventory and notices

## Required outputs
- Cookie/storage/SDK inventory
- Purpose, vendor and retention register
- Consent-state and preference UX requirements
- Cookie/session security review
- Consent evidence and withdrawal flow
- Vendor/notice change audit and test report

## Quality checks
- Inventory reflects observed runtime behavior
- Non-essential tracking respects consent rules
- Reject is as accessible as accept
- Consent can be withdrawn without dark patterns
- Session cookies use appropriate security attributes
- Retention and vendor purposes are transparent

## Safety, authority and escalation
- Do not provide definitive legal advice; route jurisdictional interpretation to qualified counsel
- Do not use dark patterns or preselected non-essential consent
- Never store credentials or sensitive personal data in localStorage
- No tracking/vendor activation without required approval and consent
- Protect children and sensitive data with stricter controls

## Acceptance checklist
- [ ] Scope, owner and environment are explicit.
- [ ] Authoritative sources and exact versions are pinned.
- [ ] Every step is completed or marked BLOCKED/NOT RUN.
- [ ] Outputs and evidence are versioned and retrievable.
- [ ] Security, privacy and reliability checks are recorded.
- [ ] Risks, stop conditions and rollback are explicit.
- [ ] Human approval exists before protected mutation or spend.
- [ ] LINGOforge execution authority and release gates are preserved.
