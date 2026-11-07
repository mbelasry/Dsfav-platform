# DSFAV: Product Context & Page Logic

## 1. What it is
DSFAV records a 25-second vibration signal (the *thrill*) over a hemodialysis patient's arteriovenous fistula (FAV), checks the signal quality, and compares it with the **same patient's own baseline**. It supports the nephrologist's decision to order an echo-Doppler; it never replaces it. Source of requirements: `DSFAV_cahier_des_charges_FINAL_v3.pdf` (FP1 to FP5, FC1 to FC4, UC1 to UC13).

Rules and thresholds: `../pre-dev/09-canonical-spec.md`. Mock data: `DSFAV_FIXTURE.md`. Visual system: `DSFAV_DESIGN.md`. Prompts: `DSFAV_GENERATION_PROMPTS_V4.md`.

## 2. Users and what each one needs in the first 3 seconds

| Role | Context | First thing they must see |
|---|---|---|
| Infirmier | Standing at the chair, tablet, 25 s window | Is the pressure right, is the signal clean, what do I do next |
| Néphrologue | Desk, reviewing sessions across months | Which patients moved away from their own baseline, and the evidence |
| Interne | Bench with pump and tube | Their own palpation recorded *before* the objective signal is revealed |
| Administrateur (extension, not in the cahier) | Devices and configuration | Which unit needs battery, calibration or a sync retry |

## 3. Screens

| # | Route | Role | Use cases | Primary action |
|---|---|---|---|---|
| 01 | `/login` | all | n/a | Se connecter |
| 02 | `/capture` | Infirmier | UC1 to UC5, UC13 | Démarrer la mesure |
| 03 | `/dashboard` | Infirmier, Néphrologue | UC8, UC9 | Voir le dossier / Relancer une mesure |
| 04 | `/patients` | Néphrologue, Infirmier | UC8 | Ouvrir un dossier |
| 05 | `/patients/[idPseudo]` | Néphrologue | UC6 to UC9 | Documenter une orientation vers un examen écho-Doppler |
| 06 | `/training-bench` | Interne | UC10, UC11 | Valider mon observation |
| 07 | `/devices` | Admin (view for others) | UC12, UC13 | Réessayer la synchronisation |
| 08 | `/settings/clinical` | Néphrologue publishes | extension | Publier la configuration |

## 4. Core objects
Patient (pseudonym, fistula, baseline state) · Measurement (source PATIENT or BENCH, quality gate, features, status) · BaselineVersion · Device (serial, battery, gain, queue) · BenchSession · ClinicalNote · FollowUpIntent · ConfigVersion · AuditEvent.

## 5. Guardrails
- Evidence before interpretation. Never a score without the numbers behind it.
- No diagnosis wording; flagged patients are "Évolution inhabituelle".
- Pseudonyms only (FC1). The mapping to real identity stays in the hospital system.
- Offline sessions are never silently dropped.
- Thresholds are project policy until validated on the bench; the UI says so where it shows them.
