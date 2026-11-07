---
name: dsfav-backend
description: Build or change the DSFAV NestJS API (apps/api-nestjs) and its contract: Prisma schema, OpenAPI, shared types, auth and roles, measurement pipeline, baseline lifecycle, audit, device sync, bench reveal rule, WebSocket relay. Use for milestones M1, M3, M4, M6, M7 and any API or schema change.
---

# dsfav-backend

Load `dsfav-context` and `dsfav-tdd` first.

## Contract first (M1 rule, every change)

1. Edit `pre-dev/05-api-contracts/openapi.yaml` and `apps/api-nestjs/prisma/schema.prisma` in the **same** task.
2. `pnpm --filter @dsfav/shared-types gen` then `lint:openapi`. Never hand-edit `src/generated/`.
3. Prisma migration created and applied against a clean DB in the test run.

## Modules (`src/modules/`)

auth (JWT + `@Roles` guard, matrix in canonical spec §10) · patients (UC5: unknown idPseudo → ask confirmation, fistula type and arm side come from the request) · measurements (two-step: `POST /measurements` creates the row first, binary `PUT /measurements/{id}/raw`, the row id is what the DSP receives) · baseline (lifecycle build plan §6, `BaselineVersion` archived, never overwritten) · devices (registry, gain calibration, idempotent `POST /devices/sync`) · bench (palpation locks before capture reveals) · audit (append-only `AuditEvent` for config, baseline, role, calibration, sync overrides) · config (`ConfigVersion` draft → review → publish, reviewer ≠ author).

## Rules

- Persist **every** attempt, accepted or rejected, with `status` and `rejectReason`. Store capture duration and clean duration separately.
- Error body always `{ code, message_fr, retryable, field? }`.
- Every response carrying a measurement includes the `disclaimer` field from the shared constant.
- No PII column or DTO field; the `[PSEUDO-SCAN]` test scans the Prisma DMMF and OpenAPI schemas for name/CIN/birth/phone/address.
- Role tests: one `[AUTHZ-MATRIX]` test per row of the roles table, including the refusals.
- Integration tests run the real DSP container; the DSP math is not mocked.
- Thresholds read from the active `ConfigVersion`, never from code constants.
