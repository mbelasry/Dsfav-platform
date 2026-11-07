```markdown
# Phase 6 — Security, Privacy & Medical Compliance (`FC1`)

## 1. Threat Model (STRIDE Summary)
- **Spoofing:** Unauthorized ESP32 device pushing fake measurements → *Mitigation:* Mutual TLS (mTLS) or device HMAC-SHA256 client certificates provisioned per clinic DSFAV unit.
- **Information Disclosure:** Exposure of dialysis patient identity (`FC1`) → *Mitigation:* Zero PII stored in the DSFAV cloud/database. The system operates exclusively on `idPseudo` (e.g., `PT-CAS-8841`). The mapping table linking `idPseudo` to real patient names remains strictly inside the hospital's local HIS/EMR.
- **Tampering:** Modification of historical baseline vectors → *Mitigation:* Append-only audit logs on `PATIENTS_PSEUDO` and PostgreSQL row-level security.
- **Elevation of Privilege:** Intern or Nurse overriding clinical threshold parameters → *Mitigation:* NestJS `@Roles('NEPHROLOGIST')` guard required for baseline resets or alert threshold adjustments.

## 2. Regulatory & Physical Safety Guardrails (`FC1`)
1. **Electrical Safety:** Battery-powered low-voltage architecture (3.7V LiPo isolated from mains during patient contact). Charging port physically/electrically interlocked during active measurement.
2. **Hygiene & Infection Control:** 3D-printed seamless enclosure finished with medical-grade smooth resin coating, rated for wipe-down disinfection between dialysis chairs.
3. **Mandatory Clinical Disclaimer:** Hardcoded in Next.js UI, PDF reports, and API responses: *"Aide à la décision uniquement : la décision d’un examen écho-Doppler reste médicale."* (single canonical string, see 09-canonical-spec.md section 3)



