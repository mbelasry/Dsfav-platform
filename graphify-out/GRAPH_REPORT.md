# Graph Report - dsfav  (2026-11-07)

## Corpus Check
- Corpus is ~23,336 words - fits in a single context window. You may not need a graph.

## Summary
- 284 nodes · 712 edges · 11 communities
- Extraction: 94% EXTRACTED · 5% INFERRED · 1% AMBIGUOUS · INFERRED: 36 edges (avg confidence: 0.8)
- Token cost: 484,217 input · 0 output

## Community Hubs (Navigation)
- API Contract & Endpoints
- Baseline & Clinical Insight UI
- Service Architecture & Build Plan
- Capture Acquisition & Device
- Privacy & Fleet Sync
- DSP Filtering & Motion Gate
- Training Bench
- Canonical Thresholds
- Infrastructure & Fleet
- Signal Features & Golden Tests
- Business Case

## God Nodes (most connected - your core abstractions)
1. `UC1 Thrill acquisition 20-30 s` - 26 edges
2. `NestJS API Gateway (central backend)` - 25 edges
3. `DSFAV unit (ESP32-C3 hardware)` - 23 edges
4. `UC4 Arm motion artifact rejection` - 21 edges
5. `UC6 Feature extraction (RMS, FFT, STFT, HF/BF)` - 21 edges
6. `UC9 Unusual evolution alert` - 21 edges
7. `UC7 Baseline construction (inferred from baseline states)` - 20 edges
8. `Cahier des charges v3 (FP, FC, UC source)` - 20 edges
9. `UC2 Contact pressure control` - 19 edges
10. `UC8 Longitudinal history and baseline comparison` - 18 edges

## Surprising Connections (you probably didn't know these)
- `UC13 Battery management` --references--> `Battery: warn below 20%, block new capture below 15%`  [AMBIGUOUS]
  artifacts/implementation-reference/embedded-and-runtime-reference.md → pre-dev/09-canonical-spec.md
- `Patient (FAV, physical secondary actor)` --references--> `UC1 Thrill acquisition 20-30 s`  [EXTRACTED]
  DSFAV_cahier_des_charges_FINAL_v3.pdf → artifacts/DSFAV_PRODUCT_CONTEXT.md
- `Cahier des charges v3 (FP, FC, UC source)` --cites--> `UC8 Longitudinal history and baseline comparison`  [EXTRACTED]
  artifacts/DSFAV_PRODUCT_CONTEXT.md → pre-dev/05-api-contracts/openapi.yaml
- `Screen 04 /patients list` --implements--> `UC8 Longitudinal history and baseline comparison`  [EXTRACTED]
  artifacts/DSFAV_PRODUCT_CONTEXT.md → pre-dev/05-api-contracts/openapi.yaml
- `FAV stenosis and thrombosis failure modes` --rationale_for--> `UC9 Unusual evolution alert`  [INFERRED]
  pre-dev/00-project-charter.md → artifacts/DSFAV_PRODUCT_CONTEXT.md

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **Nurse capture pipeline** — screen_capture, component_pressure_gate, component_dual_oscilloscope, mech_motion_curtain, uc4 [INFERRED 0.85]
- **Docker Compose service stack** — docker_compose, service_web_nextjs, service_api_nestjs, service_dsp_python, db_timescaledb [EXTRACTED 1.00]
- **Device to server measurement upload** — device_esp32c3, firmware_main, endpoint_measurements_process, schema_measurement_upload, service_dsp_python [INFERRED 0.85]
- **Python DSP signal pipeline** — dsp_bandpass_filter, dsp_artifact_gate, dsp_rms_features, dsp_stft_features, dsp_mahalanobis_deviation [EXTRACTED 1.00]
- **Nurse capture flow (UC1 to UC4, UC13)** — uc1, uc2, uc3, uc4, uc13 [EXTRACTED 1.00]
- **Pseudonymization chain** — id_pseudo, adr_004_pseudonymization, fc1, uc5, c4_prisma_data_service [INFERRED 0.75]
- **Routine capture flow (UC1 with its included and extended cases)** — uc1, uc2, uc4, uc5, uc6, uc7, uc9 [EXTRACTED 1.00]
- **STRIDE threat model for DSFAV** — stride_spoofing, stride_info_disclosure, stride_tampering, stride_elevation, security_privacy_06 [EXTRACTED 1.00]
- **DSP golden test suite gating M2** — golden_g1, golden_g2, golden_g3, golden_g4, golden_g5, golden_g6, golden_g7, golden_g8, golden_g9, milestone_m2 [INFERRED 0.85]

## Communities (11 total, 0 thin omitted)

### Community 0 - "API Contract & Endpoints"
Cohesion: 0.08
Nodes (34): POST /auth/login (plus refresh, logout, GET /me), GET /patients/{idPseudo}/history (UC8), POST /config/versions/{id}/publish (NEPHROLOGIST, reviewer differs from author), POST /devices/sync (idempotent per item, UC12), POST /measurements (idPseudo, deviceId, returns INIT), POST /patients/{idPseudo}/rebaseline (NEPHROLOGIST only), 09 Canonical Spec (amendments for sign-off), 05 Data and API (ERD and OpenAPI summary) (+26 more)

### Community 1 - "Baseline & Clinical Insight UI"
Cohesion: 0.10
Nodes (31): End-to-end UC1 to UC9 sequence flow, BaselineDeviationScorer, Forearm anatomy callout map, Baseline comparison bars, Mandatory decision-support disclaimer footer, Signal Explainer card, Vital card with sparkline and delta, Design tokens :root block (+23 more)

### Community 2 - "Service Architecture & Build Plan"
Cohesion: 0.09
Nodes (29): POST dsp-service /internal/v1/process-thrill, PUT /measurements/{id}/raw (binary int16 upload), WebSocket /ws/capture/{measurementId} (pressure, battery, preview, gate state), Complete technology stack, 10 Build Plan and Workflow, FleetSyncService, C4 Level 1 system context, C4 Level 2 container diagram (+21 more)

### Community 3 - "Capture Acquisition & Device"
Cohesion: 0.14
Nodes (28): Patient (FAV, physical secondary actor), MeasurementsController, DsfavWebSocketGateway, Cahier des charges v3 (FP, FC, UC source), POST /measurements/process, FC3 Battery autonomy target (20 measurements per day), FP1 Timed 20-30 s acquisition, FP2 Pressure positioning control (+20 more)

### Community 4 - "Privacy & Fleet Sync"
Cohesion: 0.13
Nodes (20): Autre DSFAV (system actor), PrismaDataService, Cahier des charges fonctionnel DSFAV v3 (authority), Discovery and personas index, POST /devices/sync, FC1 Pseudonyms only, identity stays in hospital system, FC2 Amortized cost per measurement (0.50 to 1.00 DH), FP5 Multi-device fleet synchronization (+12 more)

### Community 5 - "DSP Filtering & Motion Gate"
Cohesion: 0.12
Nodes (15): ADR index README, BandpassFilterStage, MotionArtifactGate, SpectralFeatureExtractor, Dual oscilloscope (ADXL355 teal and LIS2DW12 violet traces), FC4 Arm motion artifact, G3 Short motion burst (epochs 10-11 masked), G4 Heavy motion over 15 s (rejected, ARTIFACT) (+7 more)

### Community 6 - "Training Bench"
Cohesion: 0.19
Nodes (18): POST /bench/sessions/{id}/capture (objective data only after palpation), POST /bench/sessions/{id}/palpation (locks subjective answer), Bench stenosis presets 0/30/50/75 percent, TrainingBenchService, Charter stakeholder RACI matrix, Shared mock data fixture, POST /bench/evaluate, FP4 Intern training bench (+10 more)

### Community 7 - "Canonical Thresholds"
Cohesion: 0.15
Nodes (15): Pressure gate bar (0 to 12 kPa zones), Active clinical configuration v7, Canonical spec (pre-dev/09-canonical-spec.md), Clean duration (durée propre), ESP32-C3 firmware main.cpp, Artifact threshold 0.08 g RMS, Baseline lock after 3 valid measurements, Battery block threshold 15 percent (+7 more)

### Community 8 - "Infrastructure & Fleet"
Cohesion: 0.23
Nodes (12): Bearer JWT security scheme, PostgreSQL with TimescaleDB clinical database, Docker Compose stack (5 services), Fleet mock in UI code (3 units), Fleet units DSFAV-UNIT-01 to 04 (fixture), DSFAV OpenAPI 3.1 contract, Administrateur (clinic administrator), Screen 07 /devices fleet and sync (+4 more)

### Community 9 - "Signal Features & Golden Tests"
Cohesion: 0.18
Nodes (8): Dominant frequency from FFT peak (Hz), HF/BF spectral ratio, RMS vibration energy (g), STFT spectrogram (0 to 500 Hz), G1 Normal signal matches baseline, G2 Stenotic shift (dominant 184 Hz), G8 Too short payload (8 s, refused), UC6 Feature extraction (RMS, FFT, STFT, HF/BF)

### Community 10 - "Business Case"
Cohesion: 0.40
Nodes (5): BOM, device price and per-measurement cost targets, Business case go/no-go gate, Charter business objectives and KPIs, Competitive analysis research worklist, Market opportunity (TAM/SAM/SOM, open research)

## Ambiguous Edges - Review These
- `UC11 Palpation vs objective concordance` → `Shared mock data fixture`  [AMBIGUOUS]
  artifacts/implementation-reference/ui-logic-reference.md · relation: conceptually_related_to
- `UC13 Battery management` → `Battery: warn below 20%, block new capture below 15%`  [AMBIGUOUS]
  DSFAV_cahier_des_charges_FINAL_v3.pdf · relation: references
- `simulate_dsfav_device.py virtual device simulator` → `Baseline deviation alert threshold 3.4`  [AMBIGUOUS]
  artifacts/implementation-reference/embedded-and-runtime-reference.md · relation: conceptually_related_to
- `Fleet units DSFAV-UNIT-01 to 04 (fixture)` → `Fleet mock in UI code (3 units)`  [AMBIGUOUS]
  artifacts/implementation-reference/ui-logic-reference.md · relation: conceptually_related_to
- `Dialysis Center Admin / fleet persona` → `Decision: Admin role and /settings/clinical kept as extension`  [AMBIGUOUS]
  DSFAV_cahier_des_charges_FINAL_v3.pdf · relation: references
- `Dialysis Center Admin / fleet persona` → `NestJS API Gateway (central backend)`  [AMBIGUOUS]
  pre-dev/09-canonical-spec.md · relation: references
- `End-to-end UC1 to UC9 sequence flow` → `MeasurementsController`  [AMBIGUOUS]
  pre-dev/03-architecture-overview.md · relation: references

## Knowledge Gaps
- **17 isolated node(s):** `Infirmier (dialysis nurse)`, `Interne (medical intern)`, `Administrateur (clinic administrator)`, `Screen 01 /login`, `Forearm anatomy callout map` (+12 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 21 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `UC1 Thrill acquisition 20-30 s` connect `Capture Acquisition & Device` to `Baseline & Clinical Insight UI`, `Service Architecture & Build Plan`, `Privacy & Fleet Sync`, `DSP Filtering & Motion Gate`, `Training Bench`, `Signal Features & Golden Tests`, `Business Case`?**
  _High betweenness centrality (0.144) - this node is a cross-community bridge._
- **Are the 3 inferred relationships involving `UC4 Arm motion artifact rejection` (e.g. with `Clean duration (durée propre)` and `Artifact threshold 0.08 g RMS`) actually correct?**
  _`UC4 Arm motion artifact rejection` has 3 INFERRED edges - model-reasoned connections that need verification._
- **What connects `Infirmier (dialysis nurse)`, `Interne (medical intern)`, `Administrateur (clinic administrator)` to the rest of the system?**
  _17 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `API Contract & Endpoints` be split into smaller, more focused modules?**
  _Cohesion score 0.07624113475177305 - nodes in this community are weakly interconnected._
- **Why does `Cahier des charges v3 (FP, FC, UC source)` connect `Capture Acquisition & Device` to `Baseline & Clinical Insight UI`, `Privacy & Fleet Sync`, `DSP Filtering & Motion Gate`, `Training Bench`, `Signal Features & Golden Tests`?**
  _High betweenness centrality (0.111) - this node is a cross-community bridge._

### Low-confidence Hints
_AMBIGUOUS edges — the extractor was unsure. Verify before acting on these._

- **What is the exact relationship between `UC11 Palpation vs objective concordance` and `Shared mock data fixture`?**
  _Edge tagged AMBIGUOUS (relation: conceptually_related_to) - confidence is low._
- **What is the exact relationship between `UC13 Battery management` and `Battery: warn below 20%, block new capture below 15%`?**
  _Edge tagged AMBIGUOUS (relation: references) - confidence is low._