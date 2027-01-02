# LL-STUDIO-AUDIO-001 — AUDIO BOOM local workbench

Existing Creator Studio integration slice, not a new hosted site. The historical
`feature/lingomedia-creator-studio-zero-cost` branch contains a React metadata
workspace but diverges from main by 1,629 commits. This dependency-free audio
feature is prepared on the canonical baseline, at the existing Creator Studio
app path, for reconciliation rather than merging the stale branch wholesale.

## Run (local only)
From repository root:
```sh
node --test apps/lingomedia-creator-studio/audio-boom/core.test.mjs
python3 -m http.server 8080 --bind 127.0.0.1 --directory apps/lingomedia-creator-studio/audio-boom
```
Open http://127.0.0.1:8080/workbench.html in a local browser. No installation,
secrets, accounts, cloud provisioning, or network provider calls are needed.
Do not publish this directory; Cloudflare assets are explicitly excluded.

## Implemented
Five-division registry, six project briefs, project/audience-isolated temporary
sessions, arrangement and campaign draft inputs, rights attestation for edits,
PCM16 WAV import and bounded format parsing, up to four tracks, gain/pan/mute/
start offset, linear resampling to 44.1 kHz, stereo PCM16 WAV rendering, sample
peak ceiling and RMS reporting, local playback, download, and metadata export.

No actual instrumental master is bundled. UNDERSTANDING uses only its requested
brief. The user supplies authorized WAVs; output is never posted or uploaded.
Local attestation is not proof of copyright ownership or release clearance.
Mixing cannot detect misclassified material; trusted server-side rights and
classification review are still required. No file or draft persists after page
exit except deliberate user downloads.

## Not implemented or verified
Original track generation/provider integration, sequencing, microphone
recording, stem separation, advanced effects, true-peak/LUFS metering,
MIDI/MP3, cloud, durable session reopen, identity, marketplace or distribution.
No native iOS/Android/webOS build; physical browser/device accessibility and
performance QA not run. Local Chromium smoke test was attempted but the host browser binary was missing; browser checks were blocked. PCM16 only; resampling is linear preview-quality.
The browser uses synchronous local mixing with bounded input; slower devices
may need off-main-thread processing before release. No automatic promotion.

## Release controls
Owner requested enable/activate/deploy; current canonical Worker and G02
acceptance contract require independent execution evidence before release.
G02 is FAIL / UNVERIFIED; G03–G11 remain blocked. The core explicitly disables
paid/external provider calls and publishing; it is not an authentication service.
No deployment workflows, Worker routes, secrets, Access, production or billing
changes are authorized by this source slice. The Two-Site Lock is preserved.
Reconcile UI into the reviewed existing Creator Studio application; do not
deploy a new domain. Require authenticated per-user access, catalog separation,
rights provenance, cost gates, independent CI evidence, browser/device QA,
staging isolation, rollback, and separate release acceptance.
Rollback: revert the candidate commit; no infrastructure state changed.
