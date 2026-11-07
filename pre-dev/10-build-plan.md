# DSFAV: Build Plan and Workflow

Scope: how to go from the pre-dev package to a working system, in an order that never blocks the team and proves each use case with a test. It follows `07-execution-blueprint.md` (DB/Nest, DSP, firmware + simulator, Next.js) and adds gates, tests and a vertical-slice order.

Trust model: the pre-dev documents and the cahier are the authority. `09-canonical-spec.md` is a list of **amendments proposed for sign-off**, used only where the documents contradict each other or cannot be implemented as written. Anything not amended is built exactly as the pre-dev files say.

---

## 1. Principles

1. **Contract first.** `openapi.yaml`, the Prisma schema and shared types are frozen before feature code (M1). A mock server lets the frontend start without the backend.
2. **Simulator before hardware.** A virtual device speaks the same protocol as the firmware. Every layer is testable with no board on the desk (the hardware lead's lead time is the biggest schedule risk, R-01 to R-03).
3. **One vertical slice at a time.** Simulator, API, DSP, DB, web result, working end to end, then widen. Never finish a layer in isolation.
4. **Golden tests for the DSP.** Synthetic signals with known answers (§5) decide whether the math is right. No clinical claim is made from synthetic data.
5. **Every use case has a named test** (§4). A UC is done when its test passes in CI, not when its screen exists.
6. **Defaults unblock decisions.** Open values from the cahier ("à définir") get a configurable default now and are fixed later from bench data (M9).

## 2. Two tracks

| Track | Owners (from the risk register) | Runs |
|---|---|---|
| Software | Backend Lead, DSP Lead, Full-Stack Lead | M0 → M7, M9 |
| Hardware | Hardware Lead | H0 → H3 in parallel from day 1, joins at M8 |

Hardware track (starts immediately, because parts and bring-up take longest):
- **H0** Order parts, confirm BOM against 900 to 1 500 MAD (FC2), **confirm the flash size of the ESP32-C3 board** (drives the offline buffer, canonical spec §8).
- **H1** Bring-up: ADXL355 over SPI at 1 kHz, LIS2DW12 over I2C at 200 Hz, battery ADC, FSR pressure ADC. Log raw data to serial, check noise floor.
- **H2** Calibrate pressure sensor (kPa vs known weights) and battery curve (voltage to % under load).
- **H3** Binary framing over Wi-Fi WebSocket matching the simulator protocol; offline ring buffer; credentials from provisioning (never in source).

## 3. Milestones

Size: S under 1 week, M 1 to 2 weeks, L 2 to 4 weeks, for a small team working part time.

### M0: Bootstrap (S)
- Monorepo from `07-execution-blueprint.md` (`apps/`, `firmware/`, `packages/shared-types`, `pre-dev/`, `artifacts/`).
- `docker compose up` brings up Postgres(+Timescale), Redis, MinIO, api, dsp, web, each with a **health endpoint** and a healthcheck.
- `.env.example` for every service; real secrets only in a local `.env` that is git-ignored. No password or key in any tracked file.
- CI (GitHub Actions or similar): lint, type-check, unit tests per app, OpenAPI validation, container build.
- Done when: a fresh clone starts the stack with one command and CI is green on an empty test suite.

### M1: Contract freeze (M)
- Update `openapi.yaml` and `prisma-schema-reference.md` to the agreed shapes (canonical spec §5 to §7 if signed off, otherwise the existing ones plus the missing endpoints: login, start/upload, queue, devices list, bench history).
- Generate `shared-types` from the OpenAPI file; run a mock server (Prism or similar) so the web app can render against fake data.
- Prisma migrations created and applied in CI against a clean database.
- Done when: OpenAPI validates, types compile in api and web, mock server serves every documented route.

### M2: DSP engine (L) **gate for everything clinical**
- Pure Python library `dsfav_dsp` (no web code) plus the FastAPI wrapper `/internal/v1/process-thrill` from the blueprint.
- Pipeline per `03-architecture-overview.md`: magnitude, 4th-order Butterworth 15 to 450 Hz zero-phase, 1 s epoch artifact gate with LIS2DW12 above 0.08 g RMS, features (RMS, peak-to-peak, Welch dominant frequency, 20 to 80 and 100 to 350 Hz energies, ratio, STFT Hann 256 ms 75% overlap), baseline comparison.
- Golden tests G1 to G9 (§5) and a performance test: **under 1.5 s for a 25 s payload (NFR-01)** on the target container.
- Done when: all golden tests pass, coverage on the DSP library above 90%, benchmark recorded.

### M3: Backend core (L)
- Auth (JWT), roles guard (`@Roles`), seed users for the four roles.
- Patients (UC5: find, or create after confirmation), baseline lifecycle (§6 below), measurements pipeline calling the DSP service, persistence of **both accepted and rejected** attempts, audit events on baseline and config changes.
- Integration tests run the real DSP container (testcontainers or compose).
- Done when: UC5, UC6, UC7, UC8, UC9 tests pass through the HTTP API; role guard tests prove an intern or nurse cannot change a baseline.

### M4: Simulator and capture path, **Slice A** (M)
- Virtual device (`scripts/simulate_dsfav_device`) implementing the device protocol: handshake, pressure and battery stream, chunked raw frames, completion, offline mode, fault injection flags (low pressure, high pressure, motion burst, drop connection, low battery).
- WebSocket relay in Nest: device to web preview, web start/stop to device.
- Done when: running the simulator produces a stored measurement visible through the API, for each scenario in §5, with no UI.

### M5: Web, **Slice B** (L)
- Screens in this order: capture (UC1 to UC5, UC13), patient detail (UC6 to UC9), dashboard, patients list, login.
- Playwright end-to-end tests drive the simulator: normal flow, low pressure, motion rejected, unusual evolution, baseline building.
- Done when: the demo script (§8) runs from a clean database on the simulator.

### M6: Fleet, sync, offline (L)
- Device registry, `POST /devices/sync` idempotent per measurement, per-device calibration gain, offline queue in the web client (IndexedDB), fault tests: drop the connection mid-upload, restart the API mid-sync, duplicate delivery.
- Done when: UC12 tests pass and **no scenario loses a stored session** (the property test in §4).

### M7: Training bench (M)
- Bench sessions, the blind-then-reveal rule enforced **on the server** (objective data is not returned before the palpation is saved), concordance scoring using the bench presets from the source file.
- Done when: UC10 and UC11 tests pass, including the test that tries to read results before submitting palpation and gets refused.

### M8: Real hardware integration (L)
- Firmware replaces the simulator behind the same protocol. Parity test: record a real capture, replay it through the DSP, compare with expected ranges.
- Done when: a real device completes UC1 to UC4 and UC13 against the running stack on clinic-like Wi-Fi.

### M9: Bench study and sign-off (M)
- Calibrate devices on the pump bench at 400 mL/min (R-03), fix the "à définir" values (alert threshold, inter-device tolerance, recharge time) from data, update config defaults, finish the standards list for FC1, collect signatures (`08-sign-off-package.md`).

## 4. Use case to test traceability

| UC | Proven by | Level | Milestone |
|---|---|---|---|
| UC1 Mesurer le thrill | G1, E2E "capture normale" with simulator | DSP + e2e | M2, M5 |
| UC2 Vérifier l'appui | Unit test of gate table (every zone and boundary), E2E low/high pressure | unit + e2e | M2, M5 |
| UC3 Repositionnement | E2E retry loop, 3 failures ends as non exploitable | e2e | M5 |
| UC4 Mouvement du bras | G3, G4 | DSP golden | M2 |
| UC5 ID pseudonymisé | API test: unknown ID asks confirmation; DB scan finds no PII columns | integration | M3 |
| UC6 Caractéristiques | G1, G2, G8 | DSP golden | M2 |
| UC7 Baseline | G6, G7, lifecycle tests (§6) | unit + integration | M2, M3 |
| UC8 Historique | API history test, E2E patient page, empty history | integration + e2e | M3, M5 |
| UC9 Évolution inhabituelle | G7, E2E unusual evolution | golden + e2e | M2, M5 |
| UC10 Banc | Bench session API tests | integration | M7 |
| UC11 Palpation vs mesure | Reveal-refused test, concordance unit tests | integration | M7 |
| UC12 Échange multi-appareils | Sync idempotency, cross-device baseline continuity, fault injection | integration | M6 |
| UC13 Batterie | Simulator low battery, firmware ADC check | e2e + hardware | M5, M8 |

Cross-cutting tests that must exist:
- **No-loss property:** under random connection drops and duplicate sends, the number of stored sessions equals the number of accepted captures (NFR-02).
- **Pseudonymization scan:** schema and API responses contain no name, CIN or birth-date fields (FC1).
- **Disclaimer test:** every clinical API response and every page with a measurement contains the exact disclaimer string.
- **Authorization matrix:** one test per row of the roles table.

## 5. DSP golden tests

Synthetic generator (replaces the blueprint simulator's single sine, which does not hit the documented numbers):

For target RMS `R`, target high/low energy ratio `ρ`, low frequency `f_low`, high frequency `f_high`, envelope `1 + 0.5 sin(2π·1.2 t)`:
- `P_total = R²`, `P_low = R² / (1 + ρ)`, `P_high = R²·ρ / (1 + ρ)`
- amplitude for a component with power `P`: `a = sqrt(2·P / 1.125)` (1.125 is the mean square of the envelope)
- signal `= env · ( a_low·sin(2π f_low t) + a_high·sin(2π f_high t) )`, plus small noise on all axes.

Why: with the blueprint simulator, the "normal" signal (0.145 amplitude) has an RMS of about 0.109 g and almost no energy in 100 to 350 Hz, so it would score far from the stored baseline (0.145 g, ratio 0.30) and flag itself as abnormal. The generator above makes the signal match its stated features.

| ID | Case | Signal | Expected |
|---|---|---|---|
| G1 | Normal, matches baseline | R 0.145, ρ 0.32, 68 Hz / 180 Hz | RMS 0.145 ±5%, ratio 0.32 ±10%, dominant 68 Hz ±2, deviation under 1, not unusual |
| G2 | Stenotic shift | R 0.089, ρ 1.44, 68 Hz / 184 Hz | dominant 184 Hz ±3, ratio 1.44 ±10%, deviation above threshold |
| G3 | Short motion burst | G1 + 2 s burst at 10 to 12 s on both sensors | artifact epochs 10 and 11 (and only those, ±1), clean 23 s, accepted |
| G4 | Heavy motion | burst over 15 s | clean under 12 s, rejected, reason ARTIFACT |
| G5 | Pressure out of range | average 1.8 kPa, and 10.2 kPa | rejected, reason PRESSURE, message distinguishes low and high |
| G6 | No baseline | G1 with no baseline | accepted, status baseline-building, **no deviation, no alert** |
| G7 | Threshold boundary | feature vector placed exactly at the threshold, just below, just above | status flips only above; equality is not unusual |
| G8 | Too short | 8 s payload | refused with the "signal trop court" message |
| G9 | Determinism | G1 run twice | identical output |

Property tests: scaling the input by a gain `k` scales RMS by `k` and leaves ratio and dominant frequency unchanged; zero-padding does not change the dominant frequency; output never contains NaN.

Performance: 25 s payload (about 25 000 ADXL samples, 5 000 LIS samples) end to end in the DSP container under 1.5 s.

## 6. Baseline lifecycle (as documented, made testable)

ADR-003 and the cahier agree on a personal baseline from the first 3 validated measurements. The tests below pin that behavior:
- Measurements 1 to 3 that pass the gate: stored as baseline material, status "référence n/3", **no alert**.
- After the third: baseline vector stored once and `baselineLocked = true`.
- Rejected measurements never count toward the 3.
- Only a Néphrologue can reset, with a reason; the old baseline is archived and an audit event is written.
- A new measurement never changes a locked baseline.

Note on math: with 3 baseline points the covariance of 3 features is singular, and the API contract passes only means and standard deviations. So the deviation is a **z-score distance** over the feature set, with a floor on each standard deviation so a tight baseline cannot inflate the score. The reference code already works this way (it uses RMS and ratio, weighted equally); decide whether dominant frequency joins the score and write it down in the ADR.

## 7. Defects in the reference code to fix when promoting it

Found by reading the source blueprint against the pre-dev documents:

| # | Where | Problem | Fix |
|---|---|---|---|
| 1 | DSP | `np.trapz` is removed in NumPy 2.x | Use `np.trapezoid` (or pin NumPy below 2) |
| 2 | DSP | Epochs are non-overlapping; the architecture doc says 50% overlap | Pick one, write it in the ADR, test it |
| 3 | DSP | Pressure judged on the mean only; the user story says out-of-window moments invalidate the capture | Evaluate per second, count invalid seconds toward the clean total |
| 4 | DSP | Default `threshold_sigma = 2.5` with an RMS-of-z score | Make it configuration, default fixed at M9 |
| 5 | DSP | Returns early on rejection with no reason code | Return `reason: ARTIFACT or PRESSURE` |
| 6 | Nest | Rejected attempts are not stored, so "Mesure à refaire" cannot appear on the dashboard | Persist every attempt with its status |
| 7 | Nest | Baseline is never built or locked: `baselineVector` is only read | Implement §6 |
| 8 | Nest | Unknown patient is silently created with hard-coded type and side | UC5 says ask confirmation; take type and side from the request |
| 9 | Nest | `durationSec` stores clean duration; the schema comment says capture duration | Store both |
| 10 | Nest | `measurement_id` for the DSP is made up (`MEAS-<time>`) and never matches the saved id | Create the row first, pass its id |
| 11 | API | Raw upload is JSON float arrays (about 1.5 MB per capture) | Binary int16 body for the upload route |
| 12 | Simulator | Posts straight to the DSP service, skipping Nest, auth and storage | Send through the public API; values from §5 |
| 13 | Firmware | Acquisition is a `delay(25000)` placeholder | Implement sampling and framing in H1 and H3 |
| 14 | Firmware | Wi-Fi password was compiled in | Provisioned credentials (already removed from the reference) |
| 15 | Compose | `version:` key obsolete, `--reload` and exposed DB port suit development only | Separate `docker-compose.override.yml` for dev; no published DB port in the base file |

## 8. Demo script (end of Slice B, for the supervisor)

1. Clean database, seed 4 users, 3 patients (one with an established baseline, one building, one empty).
2. Nurse: capture PT with an established baseline, normal signal, result "Mesure correcte".
3. Same patient, low pressure first: blocked with the repositioning message, then correct.
4. Inject a 2 s motion burst: epochs masked, result accepted.
5. Inject 15 s of motion: rejected, retry.
6. Stenotic signal twice: first "À confirmer" or "Évolution inhabituelle" per the agreed rule.
7. Nephrologist opens the patient: history, baseline comparison, disclaimer visible.
8. Drop the connection mid-capture: session stored locally, then synced, nothing lost.

## 9. Change workflow for the documents

1. A requirement changes: edit `09-canonical-spec.md` (or the pre-dev file if it is a pure fix) with the reason.
2. Update `openapi.yaml` and the Prisma schema in the **same** change.
3. Regenerate shared types; the compiler then shows every place to touch.
4. Add or update the golden or traceability test that proves it.
5. Note the change in `PROGRESS.md`.

## 10. Gates and blocking decisions

| Gate | Needed before | Default if undecided |
|---|---|---|
| Alert threshold and persistence rule | M2 sign-off | Configurable, start with the pre-dev value and revisit at M9 |
| Flash size of the board | M8 and the offline design | Assume 4 MB, device buffer about 10 sessions, web client is the main buffer |
| Baseline weights (is dominant frequency in the score) | M2 | RMS and ratio only, as in the blueprint |
| Admin role and settings screen in scope | M6 | Out of scope until confirmed; thresholds live in a config file with audit |
| Inter-device tolerance | M6 | 3% gain difference, configurable |
| Standards list for FC1 | M9 | none before clinical use |

Risk mapping: R-01 (motion) is tested at M2 (G3, G4); R-02 (compression) at M2 (G5) and H2; R-03 (inter-device variance) at M6 and M9; R-04 (Wi-Fi dead zones) at M6 (no-loss property).

## 11. Next actions (first week)

1. Hardware lead: H0, order parts and confirm the flash size.
2. Backend lead: M0 skeleton and CI.
3. DSP lead: write the generator and tests G1 to G9 **before** the pipeline (test-first).
4. Everyone: answer the gate table in §10 with the supervisor.
