# Section 11: Devices, idempotent sync, offline queue (M6)

## Overview
Device registry and calibration gain, idempotent sync per measurement, the web tablet's offline queue (IndexedDB), and the no-loss property test.

## Risk: [red] - data loss is the one unacceptable failure (NFR-02)

## Dependencies
- Depends on: 07 · Blocks: 13, 14 · Batch D

## TDD Test Stubs
- Test: [UC12] POST /devices/sync with the same idempotencyKey twice → one row, second call returns the existing result
- Test: [UC12] patient measured on UNIT-03 then UNIT-01 → same baseline continues, gain applied per device
- Test: [NO-LOSS] property: random sequence of captures with random connection drops and duplicate sends → stored sessions == accepted captures
- Test: offline queue keeps an item until the server acknowledges; FAILED items are never deleted, « Réessayer » retries
- Test: calibration by admin writes AuditEvent; by nurse → 403

## Tasks

<task type="auto" id="11-01">
  <name>Device registry, calibration, sync API</name>
  <files>apps/api-nestjs/src/modules/devices/**</files>
  <action>GET /devices, GET /devices/{id} (+ audit), POST /devices/{id}/calibration (ADMIN, gain ratio, tolerance 3 % from config), POST /devices/sync (array of {idempotencyKey, header, raw_b64, capturedAt, patient}) → per-item result; uses the measurement service internally.</action>
  <verify>api tests</verify>
  <done>UC12 tests green</done>
</task>

<task type="auto" id="11-02">
  <name>Web offline queue and no-loss property</name>
  <files>apps/web-nextjs/src/libs/offline/{queue.ts,queue.test.ts}, apps/api-nestjs/test/no-loss.e2e-spec.ts</files>
  <action>IndexedDB via the native API (ponytail: no idb library; ~60 lines) storing raw + header + idempotencyKey; flush on `online` event and on « Réessayer ». Capture page (S09 owner) calls `enqueue` on upload failure: the orchestrator wires that single call. No-loss property test drives the API with fast-check (approved dev dep) or a seeded loop.</action>
  <verify>web + api tests</verify>
  <done>[NO-LOSS] green; commit "M6: sync and offline"</done>
</task>
