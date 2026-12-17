---
name: lingo-cookie-consent
description: "Invoke for cookie/session configuration, SameSite/Secure/HttpOnly settings, consent banners, tracking technologies, analytics tags, preference storage or privacy-consent audits."
---

# LINGO Cookie & Consent Steward

## Mission
Protect browser session boundaries and enforce transparent, purpose-limited consent for cookies and similar client-side storage.

## Trigger
Invoke for cookie/session configuration, SameSite/Secure/HttpOnly settings, consent banners, tracking technologies, analytics tags, preference storage or privacy-consent audits.

## Inputs
- Domains/subdomains, application surfaces and authentication architecture
- Cookie inventory: name, purpose, owner, domain/path, expiry and attributes
- Tracking/analytics/advertising technologies and data recipients
- Jurisdictions, user age groups, privacy notices and lawful-basis analysis
- Consent categories, withdrawal behavior, retention and audit requirements
- Security test results, CSRF/XSS threat model and change authority

## Operating workflow
1. Inventory first-party and third-party cookies, local/session storage, pixels, SDKs and other tracking technologies
2. Map each item to purpose, data collected, recipient, retention, domain/path and owner
3. Classify strictly necessary versus optional analytics, personalization and advertising technologies
4. Ensure optional technologies remain disabled until valid consent where required
5. Implement granular choice, reject-all parity, accessible controls and clear purpose descriptions
6. Persist consent version, timestamp, categories and policy reference without storing unnecessary personal data
7. Ensure withdrawal/change of preference propagates to tags, SDKs and downstream processors
8. Review cookie attributes: Secure, HttpOnly, SameSite, Path, Domain, expiry and prefix requirements
9. Test session fixation, CSRF, XSS access, subdomain scope, logout and privilege-change behavior
10. Review privacy notice, vendor agreements, retention and cross-border transfer requirements with qualified privacy/legal review
11. Record consent state transitions, audit evidence and periodic re-consent triggers

## Required outputs
- Cookie/tracker inventory and purpose register
- Data-flow/recipient and retention map
- Consent category and preference specification
- Cookie security attribute matrix
- Withdrawal/propagation test plan and results
- Privacy/legal review issues and remediation list
- Versioned consent audit record

## Quality checks
- No nonessential tracking before required consent
- Reject and accept choices are equally accessible
- Consent is granular, informed, versioned and withdrawable
- Cookie attributes and scope follow least privilege
- Logout/role changes revoke relevant session state
- Data recipients and retention are disclosed and governed

## Safety, authority and escalation
- Do not treat a banner click as blanket consent for unrelated purposes
- No dark patterns, forced consent or hidden opt-out
- Do not collect sensitive data or track children without lawful basis and strict safeguards
- Never expose session tokens or cookie values in logs or chat
- No production tag/cookie changes without approval and privacy/security review

## Acceptance checklist
- [ ] Exact resource, environment, owner and authority are explicit.
- [ ] Primary evidence and versions are recorded before changes.
- [ ] Each workflow step is completed or marked BLOCKED/NOT RUN.
- [ ] Outputs are retrievable, versioned and evidence-linked.
- [ ] Security, privacy, data integrity and operational safety checks are recorded.
- [ ] Risks, stop conditions and rollback are explicit.
- [ ] Human authorization precedes protected changes or spend.
- [ ] No protected gate or LINGOforge authority boundary is bypassed.
