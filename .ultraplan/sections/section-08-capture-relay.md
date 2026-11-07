# Section 08: Capture WebSocket relay + simulator end to end (M4b)

## Overview
Connect the virtual device to the web through the API: device telemetry and preview are relayed to the capture page, the web's start command reaches the device, and the pressure gate is enforced server-side too.

## Risk: [yellow] - real-time plumbing

## Dependencies
- Depends on: 06, 07 · Blocks: 14 · Batch C

## TDD Test Stubs
- Test: [UC1] simulator normal scenario → stored measurement visible via API, no UI
- Test: [UC2] start refused while pressure < 2.5 or > 9.0 for the last 1.0 s (server-side gate), message distinguishes low/high
- Test: [UC4] motion-short scenario → accepted with epochs 10-11 masked; motion-heavy → REJECTED_QUALITY ARTIFACT
- Test: [UC13] battery-critical (12 %) → capture start refused « Batterie à 12 % »; battery-low (17 %) → warning only

## Tasks

<task type="auto" id="08-01">
  <name>Device and capture gateways</name>
  <files>apps/api-nestjs/src/realtime/**</files>
  <action>@nestjs/websockets with the ws adapter (approved). /ws/device/{deviceId} authenticated by device token (seeded); /ws/capture/{measurementId} for the web (JWT). In-memory map deviceId → socket (ponytail: single API instance; Redis pub/sub when scaling out). Relay telemetry 10 Hz and preview 25 Hz; compute gate state (zone, stable 1.0 s) server-side; start command only when gate is green and battery ≥ 15 %.</action>
  <verify>api tests with the simulator in --headless mode</verify>
  <done>UC1, UC2, UC4, UC13 tests green; commit "M4: simulator path"</done>
</task>
