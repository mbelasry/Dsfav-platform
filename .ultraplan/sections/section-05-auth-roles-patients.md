# Section 05: Auth, roles, patients (M3a)

## Overview
Login with seeded users, role guard matching the canonical roles table, patient lookup and creation-after-confirmation (UC5). Also registers every v1 module once so later lanes never edit `app.module.ts`.

## Risk: [yellow] - authorization mistakes are security bugs

## Dependencies
- Depends on: 01 · Blocks: 07, 11, 12 · Batch B

## TDD Test Stubs
- Test: [AUTHZ-MATRIX] one test per row of canonical §10, including refusals (intern cannot read patient history; nurse cannot rebaseline; nephro cannot capture)
- Test: [UC5] GET /patients/PT-CAS-9277 → 404 with code PATIENT_UNKNOWN; POST /patients creates it with fistulaType and armSide from the body
- Test: wrong password → 401 with message_fr

## Tasks

<task type="auto" id="05-01">
  <name>Module skeleton and auth</name>
  <files>apps/api-nestjs/src/app.module.ts, apps/api-nestjs/src/modules/auth/**, apps/api-nestjs/src/common/**</files>
  <action>Register empty modules auth, patients, measurements, baseline, audit, config, devices, bench, realtime (folders already exist). PrismaService in common. JWT (secret from env, 8 h, no refresh in v1), bcrypt compare, @Roles decorator + guard, global error filter producing {code, message_fr, retryable, field?}. Dependencies approved for this section: @nestjs/jwt, @nestjs/passport? (ponytail: no passport, a 20-line guard verifies the JWT), bcryptjs, class-validator, class-transformer.</action>
  <verify>pnpm --filter @dsfav/api test</verify>
  <done>auth tests green</done>
</task>

<task type="auto" id="05-02">
  <name>Patients and AUTHZ matrix</name>
  <files>apps/api-nestjs/src/modules/patients/**, apps/api-nestjs/test/authz-matrix.e2e-spec.ts</files>
  <action>GET /patients (baseline state, last status), GET /patients/{idPseudo}, POST /patients. Matrix e2e test against a test database (seed reused).</action>
  <verify>pnpm --filter @dsfav/api test</verify>
  <done>[UC5] and [AUTHZ-MATRIX] green</done>
</task>
