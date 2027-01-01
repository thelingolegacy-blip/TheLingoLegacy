# Visual, accessibility, and mobile evidence register

**Date:** 2027-01-01  
**Branch:** `cursor/visuals-sound-assets-d56b`  
**Stacked on:** `cursor/flagship-home-buttons-d56b`  
**Production posture:** HOLD. This register does not authorize merge, deploy, or activation.  
**Local preview used for measurement:** `http://127.0.0.1:8765/`

A private hosted preview was requested. This run has no publish-app tool, so no private hosted preview URL was created. The local URL above is the measured preview only.

## Evidence register

| ID | Domain / gate | Current status | Evidence observed | What this does not prove | Next diagnostic action |
|---|---|---|---|---|---|
| VW-01 | axe-core WCAG 2 A/AA and best practice, before | PARTIAL | Before scores: home 100, worlds 100, lane 96, slots 100, That’s My Lingo 86, arcade 100, library 100, KottonsCode 88, media 100, askLINGO 100, community 100, studio portal 100. | Axe does not prove keyboard use, contrast in every state, or production behavior. | Keep the before JSON with the run artifacts. |
| VW-02 | axe-core after the visual and accessibility pass | PASS | After scores were 100 on all 12 measured pages, with 0 violations. | A later visual change can reintroduce a violation. | Re-run axe on the exact pull-request head before acceptance. |
| VW-03 | Keyboard, focus, sound, and motion controls | PASS | After the pass, each measured page exposed a skip link or equivalent first focus, a visible opt-in sound control defaulting to off, and a motion pause. Reduced-motion emulation set `data-motion-paused="true"` on home and library. | This does not prove every assistive technology. | Human review of keyboard order on the preview. |
| VW-04 | Mobile and tablet layout | PASS WITH NOTES | Measured viewports: 375x812, 390x844, 412x915, 768x1024, and 1440x1100. No page kept horizontal overflow after the final overflow fix. KottonsCode mobile navigation scrolls horizontally. Some game chips were 43px before the final 44px rule. | Screenshot review is not a substitute for a physical device lab. | Recheck touch targets on the pull-request preview. |
| VW-05 | Screenshots | PASS | Before and after desktop and mobile screenshots were captured for the 12 pages. After-image SHA-256 values are listed below. | Screenshots do not prove sound playback or animation timing. | Keep the artifact files with the run. |
| VW-06 | Surface integrity and world-directory tests | PASS | `node studio/runtime/surface-integrity.js` passed. World-directory canon tests passed 13/13. Worker route security tests passed 13/13 locally without the rejected Node flag. | Local checks are not GitHub Actions evidence. | Correlate the pull-request check runs to the head SHA. |
| VW-07 | Production | HOLD | No Cloudflare production deploy, DNS change, or merge was performed. | Local preview is not production. | Owner review only. |
| VW-08 | That’s My Lingo shared sound toggle | PASS | Local Chrome check on `http://127.0.0.1:8765/`: after sound was enabled on `/library/`, That’s My Lingo loaded with `Sound: On` and `aria-pressed="true"`. One click set the label to `Sound: Off`, `aria-pressed="false"`, and `lingo-studio-audio=off`. A later Reset Demo click and a hover produced 0 oscillator starts while the label said Off. Turning sound back on restored click tones. Default load stayed silent. | This local check is not a GitHub Actions result and does not cover every browser. | Re-run the same toggle path on the pull-request head. |

## Source commits

- Home CI unblock commit: `ef2e232a2bfac5d71235035d5f01f5752ec37e3e`
- Visual pass commit after restack: recorded by the pull-request head after this register is committed.

## After screenshot checksums

| File | SHA-256 |
|---|---|
| home-desktop-after.png | cee8c8b221b17da63e0fd960b00fe1d34d68062052b8a6c7284e41fbf08e8e1e |
| home-mobile-after.png | 2eb2382001a7280fb80cb4025f2efd09dd61edffbb8f345acbf0e4076db375e8 |
| worlds-desktop-after.png | f19f8885375c735936f73d30d2aabc68bf33b2a981581ca6f70e1e8247261651 |
| worlds-mobile-after.png | 255d86bf11b56f450c7107b2beaffa83861a3a1f93458f0266fc530ddcfa6585 |
| lane-desktop-after.png | 8c3f092798b5febd36422d9ee4947945502021ed9fd6797b9f86a9ac8fc41374 |
| lane-mobile-after.png | 3be1f592ee66da7787f72e62b169dc31a2b6df207d6dd9fff2769dc8d27e1c12 |
| slots-desktop-after.png | 998ca550df81093166a22f55ccd369044f2aaab55c5e7c73923d8d8a6f652a8c |
| slots-mobile-after.png | 5ac79dbaeade2a3040b23cc0451a9e0a9f0836e56b41a94e2510d13ee8a8bd26 |
| tml-desktop-after.png | d06a2710790380bdf3d630964602271c7d96338048e5697f84de3e776f9f8797 |
| tml-mobile-after.png | 17e805d2c994fbb466038c57ceee10a8d3102a5d8b35dbe848ae029cc41ebe4e |
| arcade-desktop-after.png | 35b2453b9070af4fd3150f948668aec91347b869fe693efc828ba52f779f762d |
| arcade-mobile-after.png | 7791838f524a194b7ea69d4d6098d70992d0a068f0f42e866bd03c86301901bd |
| library-desktop-after.png | e52cf4f3ed103119b0a74c7ff87af8ef1d19a3caa4662f4bcca1b2428098eee2 |
| library-mobile-after.png | e19a5ff1aab2d5d5c687664ee3a0ce995839608b8574ca63d1e8db8a9ae54626 |
| kottons-desktop-after.png | 2179a800ab67f8d610a2b93c794b0bc1ff451cdae9b07d036e93f454ab21844b |
| kottons-mobile-after.png | ef51cdd1ea2ec7d0d974b55b119af667c0d9a84b5b43a55b94bb010a4aac2444 |
| media-desktop-after.png | 2bdfcce1b6fe9014d2008d2f2e0bf437b3850ff8f052962854b312959bae8d8b |
| media-mobile-after.png | 47c10eb399dcc20284b2b0af5521aa86d1515318b008bf7913c5b994ef2c19a4 |
| ai-desktop-after.png | e7d4c4bcc1a4a6e713eb4ac9b87f5e21fe4a3e635e8b1d13720690ff6ce954d3 |
| ai-mobile-after.png | a05edc2a685628d26e5c7326a4d0b91323ef2cd3789b5409b8d389c0dbdd2e65 |
| community-desktop-after.png | 1c6657e65f753e7bf77e43f407ab9b6fc0c5bd7b6384594db8e4eb50cb62b671 |
| community-mobile-after.png | 54cff42315892edaf5e6631d54e23a9c8b143b1bce0394e203785be5c704c6e6 |
| studio-desktop-after.png | 1492fa38cff8f54f5a914068a4ca3cc55ca36b9a543aa6355c100ce361b125eb |
| studio-mobile-after.png | b490e58dd8fcfca6b1d4afde23644879797fda7bfc0617f5e1a155ee32477c3e |
