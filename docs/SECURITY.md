# DSFAV — Security, Hardening & Privacy Specification

## 1. Overview & Threat Model

DSFAV is a clinical decision aid system for hemodialysis fistula (FAV) thrill monitoring using an ESP32-C3 handheld device, a NestJS backend API, and a Python DSP service. 

Security, privacy, and clinical safety are enforced as non-negotiable architectural invariants:
- **Clinical Non-Diagnosis**: The mandatory clinical disclaimer (*"Aide à la décision uniquement : la décision d’un examen écho-Doppler reste médicale."*) is hardcoded and returned on every measurement payload and inspection view.
- **Zero Personal Identifiable Information (Zero PII)**: Dialysis patients are identified solely by pseudonym (`idPseudo`). The real-world mapping to hospital records resides strictly within external hospital HIS/EMR systems.
- **Strict Role-Based Access Control (RBAC)**: Enforced server-side for every API route with an automated authorization matrix test.
- **Resource Limits & DoS Resistance**: Bounded request payload sizes, batch limits, and strict header verification.
- **Performance Guarantees**: DSP processing latency guaranteed under 1.5 s under concurrent load (NFR-01).

---

## 2. Privacy & PII Safeguards (`[PSEUDO-SCAN]`)

### 2.1 Pseudonymity Contract
Patients exist in the data model and API only as `PatientPseudo` with field `idPseudo` (e.g., `PT-CAS-8841`). 
- No personal data fields exist in `schema.prisma`, DTOs, or `openapi.yaml` (forbidden keywords: `name`, `nom`, `prenom`, `cin`, `birth`, `naissance`, `phone`, `address`).
- Hardware addresses (`macAddress`), device serials (`serialNumber`), and technical sync keys (`idempotencyKey`) are isolated from patient identity.
- AI evidence descriptors (`AiEvidenceValue.name`) represent feature metrics (e.g. `rms`, `ratio`), strictly validated as technical fields.

### 2.2 Automated Scanner Verification
Automated test suite `apps/api-nestjs/test/pseudo-scan.spec.ts` verifies:
1. **Prisma Schema**: Scanned line-by-line for forbidden PII fields.
2. **Prisma DMMF**: Introspected at runtime to guarantee no model contains personal fields.
3. **OpenAPI Specification**: Scanned across all components and parameters.
4. **Fixtures & Seeds**: Verified across `seed.ts` and `DSFAV_FIXTURE.md`.
5. **Runtime Error Bodies & Logs**: Verifies that live HTTP error responses and logging outputs during capture flows do not leak patient personal information or sensitive stack traces.

---

## 3. Authorization Matrix & Role Separation (`[AUTHZ-MATRIX]`)

Role access is enforced on the NestJS API via `JwtAuthGuard` and `RolesGuard`, validated against the canonical matrix (`docs/AUTHZ.md` and `pre-dev/09-canonical-spec.md` §10).

### 3.1 Role Capabilities

| Route Group | Action | NURSE | NEPHROLOGIST | INTERN | ADMIN |
|---|---|:---:|:---:|:---:|:---:|
| `POST /auth/login`, `GET /health` | Public endpoints | Public | Public | Public | Public |
| `GET /me` | User profile | Allow | Allow | Allow | Allow |
| `GET /patients`, `POST /patients` | Patient directory | Allow | Allow | Deny (403) | Deny (403) |
| `GET /patients/:idPseudo/history` | Historical review | Allow | Allow | Deny (403) | Deny (403) |
| `POST /patients/:id/rebaseline` | Re-baseline patient | Deny (403) | Allow | Deny (403) | Deny (403) |
| `POST /patients/:id/notes`, `follow-up-intents` | Clinical decisions | Deny (403) | Allow | Deny (403) | Deny (403) |
| `POST /measurements` (Patient source) | Routine acquisition | Allow | Deny (403) | Deny (403) | Deny (403) |
| `POST /measurements` (Bench source) | Training phantom acquisition | Deny (403) | Deny (403) | Allow | Deny (403) |
| `GET /queue`, `GET /measurements/:id` | Measurement inspector | Allow | Allow | Deny (403) | Deny (403) |
| `GET /bench/sessions` | Bench history | Deny (403) | Allow | Allow | Deny (403) |
| `POST /bench/sessions`, `palpation`, `capture` | Bench training execution | Deny (403) | Deny (403) | Allow | Deny (403) |
| `GET /devices`, `GET /devices/:id` | Fleet view | Allow | Allow | Deny (403) | Allow |
| `POST /devices/:id/calibration` | Gain calibration | Deny (403) | Deny (403) | Deny (403) | Allow |
| `POST /devices/sync`, `POST /sync-queue/:id/retry` | Offline sync ingestion | Allow | Deny (403) | Deny (403) | Deny (403) |
| `GET /config/active` | Active clinical thresholds | Allow | Allow | Deny (403) | Allow |
| `POST /config/threshold-proposals*` | Clinical threshold management | Deny (403) | Allow | Deny (403) | Deny (403) |
| `GET /audit` | Audit log inspection | Deny (403) | Allow | Deny (403) | Allow |
| `GET /users` | User administration | Deny (403) | Deny (403) | Deny (403) | Allow |

### 3.2 Exhaustive Runtime Route Verification
The automated test `[AUTHZ-MATRIX] enumerates real AppModule routes and verifies token gate and role access for EVERY route` dynamically discovers all registered routes in NestJS and verifies:
1. Every route without a JWT token returns `401 UNAUTHORIZED` (except `/health` and `/auth/login`).
2. Every role token receives either allowed status or strict `403 FORBIDDEN`.
3. If an unmapped route is introduced to the application without authorization configuration, the test fails loudly.

---

## 4. Request Limits & Input Hardening (`[G8]`)

### 4.1 Payload Limits
- **JSON Body Size**: Capped at `16mb` in `main.ts` to accommodate multi-session offline synchronization while preventing memory exhaustion.
- **Offline Sync Batches**: Capped at 50 sessions per sync payload (`SYNC_BATCH_TOO_LARGE`).
- **Binary Stream Ingestion**: Binary streams (`PUT /measurements/:id/raw`) must contain non-empty data and a valid 18-byte protocol header with magic signature `DSFV` and version `1`.

### 4.2 Standardized Error Body Envelope
Every error response strictly returns the canonical contract body:
```json
{
  "code": "ERROR_CODE",
  "message_fr": "Description claire en français",
  "retryable": false,
  "field": "optional.invalid.field"
}
```
Error codes include:
- `INVALID_JSON` (400) for malformed JSON syntax.
- `PAYLOAD_TOO_LARGE` (413) when requests exceed the 16 MB limit.
- `INVALID_INPUT` (400) for DTO validation failures.
- `INVALID_HEADER` (400) for corrupt or unsupported protocol binary streams.
- `EMPTY_UPLOAD` (400) for zero-length uploads.
- `SYNC_BATCH_TOO_LARGE` (400) when more than 50 items are uploaded at once.
- `UNAUTHORIZED` (401) and `FORBIDDEN` (403) for authentication and access control denials.

---

## 5. DSP Latency & Load Resilience

### 5.1 Latency Budget (NFR-01)
The DSP processing pipeline is budgeted for `< 1.500 s` processing time for a standard 25-second capture (ADXL 1000 Hz, LIS 200 Hz, FSR pressure).

### 5.2 Load Verification (`test_load.py`)
Tested with 4 simultaneous parallel uploads of the golden 25-second capture against the DSP service:
- **Worker 0**: 0.062 s
- **Worker 1**: 0.080 s
- **Worker 2**: 0.110 s
- **Worker 3**: 0.107 s
- **Result**: All concurrent uploads completed in under 120 ms, maintaining zero dropped frames and full disclaimer integrity.

---

## 6. Audit Logging & Non-Repudiation

An append-only `AuditEvent` table tracks all high-consequence operations:
- Clinical threshold configuration changes (proposals, reviews, approvals).
- Patient re-baselining events (including mandatory clinician clinical rationale).
- Device gain calibration updates and recalibration history.
- Offline sync failures and retries.
Audit logs are read-only for Nephrologists and Admins, and immutable once recorded.
