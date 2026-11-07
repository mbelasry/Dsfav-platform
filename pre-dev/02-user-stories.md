📁 pre-dev/02-user-stories.md (Gherkin Acceptance Criteria for UC1–UC13)

# Phase 2 — User Stories & Gherkin Acceptance Criteria

## Epic 1: Routine Point-of-Care Thrill Acquisition (Infirmier — FP1, FP2, FC3, FC4)

### US-01: Standardized 20–30s Thrill Capture (`UC1`, `UC2`, `UC3`)
**As a** Dialysis Nurse, **I want to** verify my sensor contact pressure before recording a 20–30s thrill signal **so that** variations in the signal reflect the patient's fistula rather than how hard I press.
- **Given** the nurse has selected pseudonymized patient `PT-CAS-8841` (`UC5`) and placed the DSFAV on the skin above the FAV
- **When** the contact pressure sensor reads between `3.0 kPa` and `8.5 kPa` (no FAV compression)
- **Then** the UI displays `"Mesure correcte"` in emerald green and starts the 20–30s countdown (`UC2`)
- **But when** the contact pressure is `< 2.5 kPa` or `> 9.0 kPa` (risk of FAV compression)
- **Then** the system pauses acquisition and displays `"Repositionner le capteur sans comprimer la FAV"` (`UC3`).

### US-02: Real-Time Arm Motion Artifact Rejection (`UC4`)
**As a** Dialysis Nurse, **I want** the secondary accelerometer (`LIS2DW12`) to automatically detect and mask patient arm movements **so that** slight involuntary movements do not corrupt the measurement.
- **Given** a 25-second acquisition is in progress (`UC1`)
- **When** the `LIS2DW12` detects arm motion `> 0.08g RMS` for a 2-second window
- **Then** the Python DSP service strips those 2 seconds (`écarterArtefacts()`) and computes features on the remaining 23 clean seconds
- **But when** clean duration falls below `12 seconds`
- **Then** the measurement is rejected and `UC3` prompts a retry.

### US-03: Battery Autonomy Check (`UC13` / `FC3`)
**As a** Dialysis Nurse, **I want** to see the real-time battery percentage and remaining measurement capacity **so that** the device never dies mid-session (target ≥20 measurements/day).
- **Given** the DSFAV is powered on
- **When** battery drops below `15%`
- **Then** a pre-measurement warning banner alerts the nurse to recharge before starting a new patient.

---

## Epic 2: Longitudinal Clinical Triage (Néphrologue — FP3)

### US-04: Personal Baseline Deviation & Alerting (`UC6`, `UC7`, `UC8`, `UC9`)
**As a** Nephrologist, **I want** each measurement's RMS, FFT peak frequency, and STFT high-frequency stenosis ratio compared against the patient's own baseline **so that** I am alerted to unusual vascular evolution (`UC9`) while retaining full medical authority.
- **Given** patient `PT-CAS-8841` has an established baseline (`0.145g RMS`, `68 Hz` dominant frequency)
- **When** a new measurement yields a multivariate deviation `écart > seuil` (e.g., `+3.8σ`)
- **Then** the system flags the record as `"Évolution inhabituelle"` (`UC9`) and highlights the anastomosis zone on the dashboard (`UC8`)
- **And** appends the mandatory notice: *"Aide à la décision uniquement : la décision d'un examen écho-Doppler reste médicale."*

---

## Epic 3: Intern Hemodynamic Phantom Bench (`UC10`, `UC11` — FP4)

### US-05: Palpation vs. Objective Spectral Concordance (`UC10`, `UC11`)
**As a** Medical Intern, **I want** to configure a peristaltic pump bench with controlled stenosis (`0%`, `30%`, `50%`, `75%`), log what I feel with my fingers, and compare it to the DSFAV spectrogram **so that** I can train my clinical palpation skills.
- **Given** the intern sets the bench clamp to `50% stenosis` at `450 mL/min` (`UC10`)
- **When** the intern records their subjective sensation and runs a DSFAV capture
- **Then** the UI displays the STFT turbulence peak alongside a concordance score (`UC11`).

---

## Epic 4: Multi-Device Clinic Synchronization (`UC12` — FP5, FC1)

### US-06: Cross-Device Fleet Sync (`UC12`)
**As a** Dialysis Center Operator, **I want** any DSFAV unit in the clinic to sync measurements via HTTPS Wi-Fi using pseudonymized IDs **so that** a patient can be measured with `DSFAV-01` on Monday and `DSFAV-02` on Wednesday without losing baseline continuity.


