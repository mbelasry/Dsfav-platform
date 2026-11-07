# Section 01: Contract freeze (M1)

## Overview
Freeze every shape the parallel lanes depend on, in one place, before anyone builds against it: the public API (OpenAPI), the database (Prisma), the device↔API WebSocket protocol, and the seed data used by tests and the demo.

## Risk: [red] - critical path; every later lane builds on these shapes

## Dependencies
- Depends on: none · Blocks: 05, 06, 07, 09, 10, 11, 12, 13 · Batch A

## TDD Test Stubs
- Test: [PSEUDO-SCAN] Prisma DMMF and OpenAPI schemas contain no field matching name/nom/prenom/cin/birth/naissance/phone/address
- Test: OpenAPI lint has 0 errors; shared-types compile in api and web
- Test: `prisma migrate dev` applies on a clean Postgres; seed creates 4 users, 3 patients (one ACTIVE baseline, one BUILDING 2/3, one empty), 4 devices, 1 active ConfigVersion

## Tasks

<task type="auto" id="01-01">
  <name>Amend OpenAPI to the canonical API surface</name>
  <files>pre-dev/05-api-contracts/openapi.yaml</files>
  <action>
    Rewrite paths to canonical spec §7 exactly: auth (POST /auth/login, GET /me; skip refresh/logout in v1, add a comment "v1.1"), POST /measurements, PUT /measurements/{id}/raw (application/octet-stream), POST /measurements/{id}/abandon, GET /measurements/{id}, GET /queue, GET /patients, POST /patients (create after confirmation, body: idPseudo, fistulaType, armSide), GET /patients/{idPseudo}/history, POST notes, POST follow-up-intents, POST rebaseline, GET /devices, GET /devices/{id}, POST /devices/{id}/calibration, POST /devices/sync, POST /bench/sessions, POST /bench/sessions/{id}/palpation, POST /bench/sessions/{id}/capture, GET /bench/sessions, GET /config/active.
    Schemas: Measurement result object (quality gate, features, stft preview, baseline comparison, status enum NORMAL|TO_CONFIRM|UNUSUAL_EVOLUTION|REJECTED_QUALITY|BASELINE_BUILDING, rejectReason ARTIFACT|PRESSURE|NONE, disclaimer string), Error {code, message_fr, retryable, field?}, enums from canonical §5. Every response carrying a measurement has `disclaimer`. Server URL http://localhost:3001. Remove the old /measurements/process route.
  </action>
  <verify>pnpm contract → 0 errors</verify>
  <done>openapi.yaml matches canonical §5 and §7; lint clean; types regenerated</done>
</task>

<task type="auto" id="01-02">
  <name>Amend Prisma schema and seed</name>
  <files>apps/api-nestjs/prisma/schema.prisma, apps/api-nestjs/prisma/seed.ts</files>
  <action>
    Apply canonical §6: Measurement.source, nullable patientId, status, rejectReason, captureDurationSec + cleanDurationSec, deviceGain snapshot, configVersionId, idempotencyKey unique, raw Bytes (ponytail: raw int16 payload in Postgres, MinIO when sessions exceed local disk), device relation by uuid. Add BaselineVersion, ClinicalNote, FollowUpIntent, ConfigVersion, AuditEvent, SyncQueueItem, BenchSession fields. Keep generator prisma-client-js.
    Seed (idempotent upsert): users nurse/nephro/intern/admin with bcrypt password "demo1234" (dev only, printed in README), patients PT-CAS-8841 (ACTIVE baseline 0.145 g / ratio 0.32 / 68 Hz, std per fixture), PT-CAS-4471 (BUILDING 2/3), PT-CAS-9277 absent, devices DSFAV-UNIT-01..04 (UNIT-04 battery 12, gain +3.9 %) each with a hashed device token (plain dev tokens read from DEVICE_TOKENS env, `.env.example` lists placeholders), ConfigVersion v7 ACTIVE with canonical defaults (threshold 3.4, consecutive 2, pressure 2.5/3.0/8.5/9.0, motion 0.08 g, clean 12 s, std floor 5 %).
  </action>
  <verify>docker compose up -d postgres; pnpm --filter @dsfav/api exec prisma migrate dev --name v1 && prisma db seed</verify>
  <done>migration and seed run twice without error</done>
</task>

<task type="auto" id="01-03">
  <name>Write the device protocol and the PSEUDO-SCAN test</name>
  <files>docs/protocol/device-protocol.md, apps/api-nestjs/test/pseudo-scan.spec.ts</files>
  <action>
    Protocol (JSON text frames over WebSocket /ws/device/{deviceId}, binary only for the raw upload): hello {deviceId, fw, battery}, telemetry 10 Hz {pressureKpa, battery, motionG}, preview 25 Hz {adxl: number[], lis: number[]} downsampled, captureStart {measurementId}, captureDone; raw upload = PUT /measurements/{id}/raw with header (magic "DSFV", version, fsAdxl 1000, fsLis 200, nAdxl, nLis, then int16 LE interleaved xyz, scale 1 LSB = 1/16384 g, pressure as int16 centi-kPa at 10 Hz). Web side: /ws/capture/{measurementId} relays telemetry + preview + gate state. Same doc is the firmware contract (H3).
    PSEUDO-SCAN test reads Prisma DMMF and the OpenAPI file and fails on any forbidden field name.
  </action>
  <verify>pnpm --filter @dsfav/api test -- pseudo-scan</verify>
  <done>protocol doc reviewed by orchestrator; test passes; commit "M1: contract freeze"</done>
</task>
