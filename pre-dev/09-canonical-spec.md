# DSFAV: Canonical Spec (single source of truth)

Status: **amendments proposed for sign-off.** The pre-dev documents and the cahier are the authority. This file only (a) picks one value where the documents contradict each other, and (b) flags points that cannot be implemented as written, each with the reason. Where the cahier says "à définir", the value here is a *project default to test on the bench*, not a clinical fact.

Build order, tests and gates: `10-build-plan.md`. Once an amendment is signed off, copy it back into the original document so there is one place to read.

---

## 1. Conflicts found in the package, and the decision

| # | Conflict | Where | Decision |
|---|---|---|---|
| 1 | Pressure limits appear as 2/3/8/10, 2.5/3.0/8.5/9.0 and "block above 8 kPa" | ux-and-ia, user-stories, risk R-02, design | See §2. One table, used everywhere. |
| 2 | Battery warning at 15%, at 20%, and "block at 20%" | US-03, ux-and-ia, firmware | Warn below 20%, block new capture below 15%. |
| 3 | Three different disclaimer strings | security doc, PRD, prompts | One string, §3. |
| 4 | Baseline = "first measurement" (cahier UC7) vs "first 3" (ADR-003) vs "rolling" (FR-06) | cahier, ADR, SRS | Locked after 3 valid sessions. See §4. |
| 5 | Score called "Mahalanobis" but the API contract sends only means and stds (diagonal) | architecture, API | With 3 sessions and 3 features a covariance matrix is singular. Use a diagonal z-score distance. See §4. |
| 6 | Alert threshold 2.5σ on a 3-feature distance flags about 10% of normal sessions | PRD, API example | Default raised, plus persistence rule. See §4. |
| 7 | Bench sessions need a patient: `BenchSession` requires a `Measurement`, and `Measurement` requires `patientId` | Prisma | Add `source` and make `patientId` nullable. See §6. |
| 8 | Perceived-thrill options differ: ERD (4 values), persona (4 other words), OpenAPI (4 other values), UI (4 other labels) | ERD, personas, OpenAPI, prompts | One enum, §5. |
| 9 | Endpoint names differ: `/measurements/start` + `upload-raw` (data doc) vs `/measurements/process` (OpenAPI) | data doc, OpenAPI | Two-step flow, §7. |
| 10 | "Buffer 50 sessions in flash" does not fit. One raw session is about 180 KB at 16-bit; ESP32-C3 boards usually have 4 MB flash | NFR-02 | See §8. |
| 11 | Device streams to web over BLE *and* over WebSocket via Nest, in different docs | sequence, firmware | Canonical path: Wi-Fi to Nest WebSocket relay. BLE is V2. |
| 12 | Admin role and `/settings/clinical` do not exist in the cahier; threshold changes are Néphrologue-only in the security doc but "Administrateur" in prompts | cahier, security, prompts | Admin kept as an extension. Clinical thresholds: Néphrologue publishes. Admin handles devices only. |
| 13 | The sequence diagram cites "Message 16" and the ADR cites a "2026 Nature Communications" paper | architecture, ADR-002 | The cahier cites the paper too. Add the full reference before sign-off. |
| 14 | Reference firmware hard-codes a Wi-Fi password | embedded reference | Removed. Credentials come from provisioning. |
| 15 | Sign-off package ends with "PART 4" code intro and the PRD file starts with a stray path line | 08, 02-PRD | Cosmetic; leave until packaging. |

---

## 2. Pressure and quality gate (canonical)

| Zone | kPa | Behavior |
|---|---|---|
| Insufficient | below 2.5 | Capture blocked. "Appui insuffisant, repositionner le capteur" |
| Tolerated low | 2.5 to 3.0 | Allowed, amber note "appui faible" |
| **Recommended** | **3.0 to 8.5** | Green. Capture allowed. |
| Tolerated high | 8.5 to 9.0 | Allowed, amber note "appui élevé" |
| Compression risk | above 9.0 | Capture blocked. "Risque de compression de la FAV" |

Rules:
- The gate needs **1.0 s of continuous valid pressure** before the start button enables (prevents flicker).
- During capture, any second outside 2.5 to 9.0 kPa is marked **invalid** for that second, same as a motion epoch.
- Motion epoch: LIS2DW12 above **0.08 g RMS** in a 1 s epoch (50% overlap).
- Reject the measurement if **clean time is under 12 s**. Result: `REJECTED_QUALITY`, with reason `ARTIFACT` or `PRESSURE`.
- UC3 retry loop: up to **3 repositioning attempts**, then mark "non exploitable" and stop (cahier UC3 alternative).
- Recorded duration: **25 s default**, configurable 20 to 30 s.

## 3. The one disclaimer

> Aide à la décision uniquement : la décision d’un examen écho-Doppler reste médicale.

Shown on every screen that displays a measurement, in PDF exports, and in the API `disclaimer` field. Never shortened, never hidden behind a tooltip.

## 4. Baseline and deviation logic (canonical)

**Features used (3):** RMS, stenosis ratio (E 100 to 350 Hz / E 20 to 80 Hz), dominant frequency.

**Lifecycle**
1. Sessions 1 to 3 that pass the quality gate: state `BUILDING` ("1/3 mesures de référence"). **No alert is ever raised while building.**
2. After the 3rd valid session: baseline **locks** (mean and std per feature). State `ACTIVE`.
3. Re-baseline only by a Néphrologue, with a written reason, creating an audit event (typical case: after angioplasty or surgical revision). The old baseline is archived, never overwritten.
4. Rejected sessions never enter the baseline.

**Score:** `deviation = sqrt( z_rms² + z_ratio² + z_fpeak² )`, where `z = (x − mean) / max(std, std_floor)`.
- `std_floor` = 5% of the baseline mean for that feature. Three samples give a very unstable std; without a floor a quiet baseline makes every session look abnormal.
- The explanation text always names the feature that moved most (largest |z|) with its percent change.

**Threshold (project policy, to be fixed on the bench)**
- With 3 features, a threshold of 2.5 flags about **10%** of perfectly normal sessions (chi-square, 3 degrees of freedom, 2.5² = 6.25). At 3 sessions a week that is roughly one false flag per patient per month.
- Proposed default: **3.4** (about 1% false-flag rate) and **"Évolution inhabituelle" shown after 2 consecutive sessions above threshold**; a single session above shows "À confirmer à la prochaine séance".
- The value stays configurable in `/settings/clinical`, with the false-flag estimate shown beside the field.

**Status values:** `NORMAL`, `TO_CONFIRM`, `UNUSUAL_EVOLUTION`, `REJECTED_QUALITY`, `BASELINE_BUILDING`.

**Calibration offset:** applied by the API before baseline comparison, per device. RMS does not add linearly with noise, so store a **gain ratio** measured on the bench at 400 mL/min rather than an additive g value. Tolerance between two units is "à définir"; draft 3%.

## 5. Enumerations

- `UserRole`: NURSE, NEPHROLOGIST, INTERN, ADMIN.
- `PerceivedThrill`: `CONTINUOUS_SOFT` (Thrill continu doux), `SYSTOLIC_ROUGH` (Renforcement systolique rugueux), `WEAK_DAMPENED` (Faible, amorti), `HYPERPULSATILE` (Hyperpulsatile), `ABSENT` (Absent). Five values; the UI shows all five.
- `MeasurementSource`: PATIENT, BENCH.
- `SyncState`: SYNCED, SYNCING, QUEUED_OFFLINE, FAILED.

## 6. Data model additions (on top of `appendices/prisma-schema-reference.md`)

- `Measurement.source` (`MeasurementSource`), `patientId` **nullable** (bench has none), `rejectReason` (`ARTIFACT | PRESSURE | NONE`), `cleanDurationSec`, `status` (AlertStatus above), `deviceGain` snapshot used for the comparison, `configVersionId`.
- `Measurement.device` relation by **uuid** `deviceId`, matching the ERD (the Prisma file uses `serialNumber`; pick uuid, keep serial unique).
- `BaselineVersion` (patientId, mean/std per feature, lockedAt, lockedBy, archivedAt, reason).
- `ClinicalNote` (patientId, measurementId?, authorId, text, createdAt). Append-only.
- `FollowUpIntent` (patientId, measurementId, authorId, createdAt): records "orienter vers écho-Doppler"; **does not create an order**.
- `ConfigVersion` (status `DRAFT | IN_REVIEW | ACTIVE | ARCHIVED`, values JSON, authorId, reviewerId, reason, createdAt, publishedAt).
- `AuditEvent` (actorId, action, entity, before JSON, after JSON, at). Append-only, covers config, baseline, role, calibration, sync overrides.
- `SyncQueueItem` (deviceId, idempotencyKey, state, attempts, lastError).
- `BenchSession`: `perceivedThrill` becomes the enum in §5; add `perceivedIntensity` (1 to 5), `expectedProfile`, `concordanceBreakdown` JSON.

## 7. API surface (canonical, extend `openapi.yaml` to match)

Auth: `POST /auth/login`, `POST /auth/refresh`, `POST /auth/logout`, `GET /me`.

Capture (two-step so the session exists before the stream and can be resumed):
- `POST /measurements` (idPseudo, deviceId) returns `measurementId`, state `INIT`.
- WebSocket `/ws/capture/{measurementId}`: pressure, battery, downsampled preview, gate state.
- `PUT /measurements/{id}/raw` (**binary**, `application/octet-stream`, int16 interleaved + header; not JSON float arrays, which are about 1.5 MB per session) returns the full result object.
- `POST /measurements/{id}/abandon` (reason).

Review:
- `GET /queue` (today's triage: filters status, device, operator).
- `GET /patients` (list with baseline state, last status), `GET /patients/{idPseudo}/history`, `GET /measurements/{id}` (full inspector payload incl. spectrogram).
- `POST /patients/{idPseudo}/notes`, `POST /patients/{idPseudo}/follow-up-intents`, `POST /patients/{idPseudo}/rebaseline` (NEPHROLOGIST only).

Fleet:
- `GET /devices`, `GET /devices/{id}` (with audit), `POST /devices/{id}/calibration`, `POST /devices/sync` (idempotent, returns per-item result), `POST /sync-queue/{id}/retry`.

Bench:
- `POST /bench/sessions` (settings), `POST /bench/sessions/{id}/palpation` (locks the subjective answer), `POST /bench/sessions/{id}/capture` (reveals objective data only if palpation exists), `GET /bench/sessions`.

Config:
- `GET /config/active`, `GET /config/versions`, `POST /config/versions` (draft), `POST /config/versions/{id}/submit`, `POST /config/versions/{id}/publish` (NEPHROLOGIST, reviewer must differ from author), `POST /config/versions/{id}/restore`.

Every error body: `{ code, message_fr, retryable, field? }` so the UI can show the recovery action next to the failed operation.

## 8. Offline and storage (open risk, needs a number)

- Raw session at 16-bit: ADXL355 25 s × 1000 Hz × 3 axes × 2 B = 150 KB, LIS2DW12 25 s × 200 Hz × 3 × 2 B = 30 KB, about **180 KB** per session.
- 4 MB flash with a 2 MB data partition holds about **10 sessions**, not 50.
- Recommended: the **web client** (tablet at the chair) holds the stream in IndexedDB and is the main offline buffer (50 sessions is easy there); the device keeps about 8 sessions as a last resort and refuses new captures when full, with a visible count.
- Never overwrite an unsynced session. Full buffer means "capture blocked, sync first".
- Sync is idempotent (`idempotencyKey` per measurement).

## 9. Concordance score for the training bench (draft, to validate with Pr. El Moumni)

The package has no definition of the score. Proposed, clearly labeled "indicateur pédagogique":
- 60%: sensation category vs the expected profile for the bench setting (distance on an ordered scale, exact match 1.0, adjacent 0.5, otherwise 0).
- 25%: perceived intensity (1 to 5) vs the measured RMS relative to the unit's 0% stenosis reference at the same flow.
- 15%: the intern's own free-text note present (completion, not scored for content).
- Expected profiles per clamp setting (0, 30, 50, 75%) are a **table to be filled from real bench measurements**, not from this document. Until then the screen shows "profil attendu : à calibrer".
- Every bench record carries "Simulation sur banc, pas de donnée patient".

## 10. Roles and permissions

| Action | Infirmier | Néphrologue | Interne | Admin |
|---|---|---|---|---|
| Capture patient measurement | yes | no | no | no |
| View queue and patient history | yes (read) | yes | no | no |
| Clinical notes, follow-up intent, re-baseline | no | yes | no | no |
| Bench training | no | read | yes | no |
| Device list, start calibration | view | view | no | yes |
| Publish clinical config | no | yes (reviewer ≠ author) | no | draft only |
| Audit log | no | yes | no | yes |

## 11. Canonical flows

### 11.1 Routine measurement

```mermaid
flowchart TD
    A[Login: Infirmier] --> B[/capture: choisir idPseudo/]
    B -->|ID inconnu| B2[Confirmer la création d'un nouvel historique]
    B2 --> C
    B --> C{Batterie}
    C -->|moins de 15%| C1[Bloqué: recharger]
    C -->|15 à 20%| C2[Avertissement, capture permise]
    C -->|20% ou plus| D
    C2 --> D{Appui valide 1 s}
    D -->|non| D1[Repositionner, tentative 1 à 3]
    D1 --> D
    D1 -->|3 échecs| X[Marquer non exploitable]
    D -->|oui| E[Acquisition 25 s]
    E -->|seconde invalide| E1[Marquée invalide, masque violet]
    E --> F{Durée propre 12 s ou plus}
    F -->|non| R[REJECTED_QUALITY: Recommencer]
    F -->|oui| G[Envoi binaire, analyse moins de 1,5 s]
    G -->|réseau coupé| Q[File hors ligne, position affichée]
    G --> H{Baseline}
    H -->|BUILDING| H1[Résultat: Mesure correcte, n/3 références]
    H -->|ACTIVE, sous le seuil| H2[Mesure correcte]
    H -->|ACTIVE, 1re fois au-dessus| H3[À confirmer à la prochaine séance]
    H -->|ACTIVE, 2e fois de suite| H4[Évolution inhabituelle]
    H4 --> N[Néphrologue: /dashboard puis /patients/idPseudo]
```

### 11.2 Training bench

Configurer le banc → décrire la palpation (verrouillée à la validation) → capturer → révéler les signaux et le score → enregistrer ou recommencer. The reveal endpoint refuses to return objective data if no palpation exists for that session.

### 11.3 Config change

Brouillon → soumettre → relecture par une autre personne (diff avant/après, motif obligatoire) → publier (nouvelle version active, audit) → restauration possible vers une version archivée (nouvelle version, jamais d'écrasement).

### 11.4 Sync failure

Échec → la session reste en file (`FAILED`, jamais supprimée) → Réessayer (idempotent) → si échec persistant, exporter la session pseudonymisée pour récupération manuelle → l'incident reste visible jusqu'à résolution.

## 12. Screens (final inventory)

| # | Route | Role | Source |
|---|---|---|---|
| 01 | `/login` | all | new |
| 02 | `/capture` | Infirmier | cahier UC1 to UC5, UC13 |
| 03 | `/dashboard` | Infirmier, Néphrologue | UC8, UC9 |
| 04 | `/patients` | Néphrologue, Infirmier | **new, was missing** (nav pointed nowhere) |
| 05 | `/patients/[idPseudo]` | Néphrologue | UC6 to UC9 |
| 06 | `/training-bench` | Interne | UC10, UC11 |
| 07 | `/devices` | Admin, view for others | UC12, UC13 |
| 08 | `/settings/clinical` | Néphrologue (publish), Admin (draft) | extension |

Tablet note: `/capture` is used standing next to a dialysis chair. Design it for **1024×768 landscape touch first**, desktop second.

## 13. Open decisions for the supervisor (the cahier leaves these "à définir")

1. Alert threshold and persistence rule (§4).
2. Inter-device tolerance (§4, draft 3%).
3. Recharge time (FC3).
4. Expected sensation per clamp setting and the concordance weights (§9).
5. Applicable standards list for FC1 (electrical safety, risk management, medical-device software, data protection). Needs the exact references before any clinical use.
6. Whether the Admin role and `/settings/clinical` stay in scope.
7. Flash size of the chosen ESP32-C3 board (§8).
