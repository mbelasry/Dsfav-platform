📁 pre-dev/01-discovery-and-personas.md

# Phase 1 — Discovery, Personas & Business Logic

## 1. User Personas & Application Logic

### Persona 1: Dialysis Nurse (Infirmier) — *Primary Operator*
- **Context:** High-turnover dialysis ward; manages multiple patients per shift before cannulation.
- **Core Logic & Needs (FP1, FP2, FC3):**
  1. Selects patient via pseudonymized ID (`UC5`).
  2. Places DSFAV on the skin above the FAV.
  3. Receives immediate real-time feedback on contact pressure (`UC2`). If pressure is too high (compressing the FAV) or too low, UI triggers `UC3` ("Repositionner le capteur").
  4. Holds for 20–30s while `LIS2DW12` monitors arm movement (`UC4`).
  5. Views instant pass/alert status and battery health (`UC13`).

### Persona 2: Nephrologist (Néphrologue) — *Clinical Decision Maker*
- **Context:** Reviews patient charts across weeks/months to spot progressive stenosis before thrombosis occurs.
- **Core Logic & Needs (FP3):**
  1. Opens longitudinal patient dashboard (`UC8`).
  2. Inspects time-series trends of RMS energy, peak frequency (FFT), and time-frequency spectrograms (STFT) compared against the **patient's own initial baseline** (`UC7`), rather than a generic population average.
  3. Reviews flagged anomalies (`UC9`: `écart > seuil`) and orders a confirmatory Echo-Doppler exam if clinically warranted.

### Persona 3: Medical Intern (Interne) — *Trainee*
- **Context:** Learning vascular access examination on a physical phantom bench (pump + silicone tubing + adjustable clamp stenosis).
- **Core Logic & Needs (FP4):**
  1. Sets pump flow rate and stenosis clamp percentage (`UC10`).
  2. Palpates the tube manually and logs subjective sensation (Normal, Weak, Hyperpulsatile, Systolic reinforcement).
  3. Captures DSFAV measurement and compares subjective notes side-by-side with objective FFT/STFT spectral shifts (`UC11`).

### Persona 4: Dialysis Center Admin / Fleet System (`Autre DSFAV`)
- **Core Logic & Needs (FP5, FC2):**
  1. Multiple DSFAV units in the same clinic synchronize over Wi-Fi (`UC12`) via the NestJS server so a patient can be measured by *any* handheld unit while preserving baseline continuity.


