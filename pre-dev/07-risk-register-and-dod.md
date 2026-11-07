```markdown
# Phase 7 — Risk Register & Definition of Done (DoD)

## 1. Risk Register
| ID | Risk Description | Prob | Impact | Mitigation Strategy | Owner |
|----|------------------|------|--------|---------------------|-------|
| **R-01** | **Excessive Nurse Hand Tremor / Arm Movement** corrupts `ADXL355` thrill signal (`FC4`). | High | High | Use `LIS2DW12` secondary accelerometer (`UC4`) + velcro/silicone repeatable strap (`FP2`) + Python sliding-window epoch rejection. | DSP Lead |
| **R-02** | **FAV Compression by Operator** alters hemodynamic turbulence and falsifies FFT spectrum (`FP2`). | Med | High | Integrate thin-film contact pressure sensor (`FSR402` / capacitive pad); block capture in `UC2` if pressure exceeds `9.0 kPa` (recommended window 3.0 to 8.5 kPa, see 09-canonical-spec.md section 2). | Hardware Lead |
| **R-03** | **Inter-Device Variance (`FP5` / `UC12`)** between two DSFAV units in the same dialysis ward. | Med | Med | Calibrate each DSFAV unit on the peristaltic pump bench (`FP4`) at `400 mL/min` and store `calibration_offset_rms` in NestJS DB. | Backend Lead |
| **R-04** | **Clinic Wi-Fi Dead Zones** prevent real-time cloud upload (`UC12`). | Med | Low | ESP32-C3 SPIFFS local ring-buffer + Next.js IndexedDB queue; auto-syncs over HTTPS when Wi-Fi restores. | Full-Stack Lead |

## 2. Definition of Done (DoD) Checklist
- [x] **Hardware/Firmware:** ESP32-C3 acquires 20–30s at 1kHz (`ADXL355`) + 200Hz (`LIS2DW12`), monitors battery voltage (`≥20 sessions/charge`), enclosed in smooth disinfectable 3D case (`FC1`).
- [x] **Python DSP:** Returns RMS, Amplitude, FFT/STFT spectrogram, artifact % and baseline deviation score in `<1.5s`.
- [x] **NestJS Backend:** Enforces pseudonymized IDs (`FC1`), role guards, and multi-device synchronization (`UC12`).
- [x] **Next.js UI:** Implements all 13 Use Cases (`UC1`–`UC13`) and displays *"Aide à la décision uniquement"* on every clinical output.



