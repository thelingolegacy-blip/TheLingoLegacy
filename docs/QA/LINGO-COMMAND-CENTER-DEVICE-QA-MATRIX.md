# LINGO Command Center — Device QA Matrix

**Target:** staging hostname https://saaae-staging.thelingolegacy.com/  
**Status:** NOT RUN; requires authenticated operator session and device access.

| Platform | Minimum test surface | Browser/runtime | Core checks | Evidence |
|---|---|---|---|---|
| iPhone | iOS current and prior supported release | Safari / installed web app if applicable | Access sign-in, viewport, keyboard, safe-area, scrolling, ASK submit, errors, session expiry | Device model, OS, browser, screenshots, request IDs |
| Android phone | Android current and prior supported release | Chrome / installed web app if applicable | Access sign-in, viewport, keyboard resize, back navigation, ASK submit, errors, session expiry | Device model, OS, browser, screenshots, request IDs |
| Tablet | iPadOS and Android tablet | Safari / Chrome | Landscape/portrait, two-column layout, touch targets, keyboard, long response scrolling | Device model, OS, browser, screenshots |
| LG webOS TV | Supported target webOS versions | LG webOS browser / packaged app runtime | Remote-control focus order, D-pad navigation, readable distance, overscan, performance, Access redirect support, text input | TV model, webOS version, input device, video/screenshot, test notes |

## Mandatory functional cases

- Unauthenticated request is redirected to Cloudflare Access.
- Only allowlisted operator can complete Access sign-in.
- Expired session returns to Access; no stale UI privilege remains.
- Authenticated /_health shows staging, D1 connected, DO connected, and production access false.
- Each of ASK, BUILD, ENGINEER, GAME STUDIO, COMMAND submits to the same-origin API and renders a response.
- Non-sensitive synthetic ASK prompt returns a response; no prompt body appears in D1, logs, or DO storage.
- Missing grant, invalid token, daily limit, provider quota exhaustion, and backend outage produce safe error states.
- Keyboard, touch, D-pad, focus visibility, text scaling, contrast, reduced motion, and screen-reader semantics are reviewed.
- Clear view clears the client transcript only; it does not claim to delete server-side prompt history because prompt bodies are not stored.

## Acceptance

Every supported device/browser combination must pass critical navigation, Access, prompt submission, error recovery, accessibility, and performance checks. Record exact device/runtime versions. Do not claim LG webOS support based solely on responsive browser testing.
