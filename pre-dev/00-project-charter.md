
# Phase 0 — Project Charter: DSFAV

## 1. Problem Statement
Arteriovenous fistulas (AVF/FAV) are the primary vascular access for hemodialysis patients, yet suffer a ~23% primary failure rate and ~60% patency at 1 year due to stenosis or thrombosis. Current routine monitoring relies on subjective manual palpation of the vascular vibration ("thrill"), while gold-standard Duplex Doppler ultrasound is too expensive and resource-heavy to repeat before every dialysis session (3x/week). Clinics need a fast (20–30s), objective, non-invasive, and low-cost routine screening tool to track longitudinal changes against a patient's personal baseline.

## 2. Business Objectives & KPIs
- **Objective 1 (Clinical Efficiency):** Standardize pre-dialysis thrill acquisition in **20–30 seconds** per patient.
- **Objective 2 (Cost Accessibility):** Achieve a prototype BOM of **900–1,500 MAD**, target device price of **2,000–3,000 MAD**, and amortized cost of **0.50–1.00 MAD/measurement**.
- **Objective 3 (Reliability):** Ensure device autonomy of **≥ 20 measurements/day** per charge and cross-device consistency across clinic units.
- **Objective 4 (Educational Value):** Provide medical interns with an objective acoustic/vibrational benchmark on a peristaltic pump test bench.

## 3. Stakeholder & RACI Matrix
| Stakeholder | Role | Charter / Spec | Routine Acquisition (UC1) | Clinical Triage (UC8) | Bench Training (UC10) |
|-------------|------|----------------|---------------------------|-----------------------|-----------------------|
| **Pr. S. EL MOUMNI** | Project Supervisor | **A** | I | I | **A** |
| **IDMS Engineering Team** | System Architects / Devs | **R** | C | C | **R** |
| **Nephrologist** | Clinical Decision Maker | C | I | **A / R** | C |
| **Dialysis Nurse** | Primary Operator | C | **R** | I | I |
| **Medical Intern** | Trainee Operator | I | I | I | **R** |
| **Patient** | Physical Subject (FAV) | I | I (Passive) | I | N/A |

## 4. Scope Definition
### In-Scope
- Embedded firmware (ESP32-C3) interfacing with ADXL355 (primary vibration), LIS2DW12 (arm motion artifact), and contact pressure sensor.
- NestJS Central Backend orchestrating multi-platform REST/WebSocket APIs, device synchronization, and RBAC.
- Python DSP & AI Microservice computing RMS, Amplitude, FFT/STFT spectral energy, artifact rejection, and baseline deviation scores.
- Next.js Web Platform (Nurse Station, Nephrologist Longitudinal Dashboard, Intern Training Bench UI).

### Explicitly Out-of-Scope (Non-Goals)
- **Automated Medical Diagnosis:** DSFAV is strictly a clinical decision-support tool (*Aide à la décision uniquement*). It never replaces Echo-Doppler or medical judgment.
- **Direct Patient Home-Purchase Hardware:** The device is owned and sanitized by the dialysis center (0 MAD cost to patient).
- **Invasive / Subcutaneous Sensing:** Contact is strictly cutaneous via a smooth, disinfectable 3D-printed housing.


