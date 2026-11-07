📁 pre-dev/02-PRD-and-SRS.md

# Phase 2 — Product Requirements (PRD) & Software Requirements Spec (SRS)

## 1. Functional Requirements Traceability Matrix (FP/FC → UC → SRS)

| SRS ID | Function | Use Case | Technical Requirement Description |
|--------|----------|----------|-----------------------------------|
| **FR-01** | FP1 | UC1 | Acquire 3-axis ultra-low-noise vibration via `ADXL355` for 20–30s at ≥1 kHz sampling rate. |
| **FR-02** | FP2 | UC2, UC3 | Validate cutaneous contact pressure before/during capture. Trigger reposition alert if outside target window or if FAV compression is detected. |
| **FR-03** | FP2, FC4 | UC4 | Simultaneously sample `LIS2DW12` secondary accelerometer to detect macroscopic arm movement and strip/reject corrupted signal windows. |
| **FR-04** | FP5, FC1 | UC5 | Bind all measurements strictly to a pseudonymized Patient ID (`idPseudo`, e.g., `PT-CAS-8841`). |
| **FR-05** | FP3 | UC6 | Compute Time-Domain (RMS, Peak-to-Peak Amplitude) and Frequency-Domain (FFT power bands 20–500 Hz, STFT spectrogram, Spectral Entropy) features in Python. |
| **FR-06** | FP3 | UC7, UC9 | Calculate multivariate distance/deviation (`écart`) from the patient's personal rolling baseline. Flag `évolution inhabituelle` if `écart > seuil`. |
| **FR-07** | FP3 | UC8 | Render longitudinal multi-session charts and persistent banner: *"Aide à la décision uniquement — la décision d'un examen écho-Doppler reste médicale."* |
| **FR-08** | FP4 | UC10, UC11 | Provide Intern Bench Mode pairing manual palpation assessment forms with live spectrogram overlays and concordance scoring. |
| **FR-09** | FP5 | UC12 | Sync local ESP32-C3 cached measurements over HTTPS Wi-Fi to NestJS central API and reconcile calibration offsets across multiple DSFAV units. |
| **FR-10** | FC3 | UC13 | Monitor battery voltage on ESP32-C3, display % in UI, and warn before capture if charge cannot complete a 30s session (Target ≥20 sessions/day). |

## 2. Non-Functional Requirements (NFR)
- **NFR-01 (Latency):** Python DSP feature extraction + baseline comparison must return to NestJS in **< 1.5 seconds** after the 30s raw buffer upload completes.
- **NFR-02 (Offline Resilience):** If clinic Wi-Fi drops (`UC12` alternative), ESP32-C3 / local client buffers up to 50 pseudonymized sessions in flash/IndexedDB and auto-syncs upon reconnection.
- **NFR-03 (Safety & Hygiene - FC1):** Battery-powered low-voltage operation; smooth 3D-printed enclosure resistant to clinical surface disinfectants; TLS 1.3 (HTTPS) and secure BLE pairing.


