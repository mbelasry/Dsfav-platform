# DSFAV — Production AI UI Prompts & Asset Prompts

## 1. Master Context Prompt
> You are a Principal Medical UI/UX Designer creating high-fidelity production screens for **DSFAV**, a clinical hemodialysis vascular access (arteriovenous fistula / FAV) monitoring web application built with Next.js. The visual style fuses **DocuVerse** (airy daylight alabaster canvas `#F3F6F8`, white rounded Bento cards `20px` radius, surgical emerald `#10B981` health indicators, anatomical vector diagrams with glowing physiological zones, and horizontal baseline range sliders) with **SynthCare** (royal indigo `#4F46E5` active navigation pills, anatomical callout pins connected to diagnostic cards, and a right-hand AI Clinical Signal Explainer panel). All text is in crisp clinical French. Never use dark cyberpunk themes or generic stock photos.

---

## 2. Page-by-Page AI UI Generation Prompts

### Screen 01: Nurse Point-of-Care Live Capture Station (`/capture` — UC1, UC2, UC3, UC4, UC5, UC13)
```text
High-fidelity medical web app UI screenshot (16:9 desktop, 1440x900) for "DSFAV — Acquisition du Thrill en Routine", inspired by DocuVerse and SynthCare clean daylight bento aesthetics.

LAYOUT & SHELL:
- Left Sidebar (240px, white card): DSFAV logo with emerald vascular pulse icon. Navigation items: "Acquisition (Actif - Indigo pill #4F46E5)", "Patients & Historique", "Banc d'Essai Internes", "Flotte DSFAV". Bottom hardware status card showing connected device "DSFAV-01 (ESP32-C3)", green Wi-Fi synced badge, and battery gauge at "86% • ~24 mesures restantes (UC13)".
- Top Bar: Pseudonymized patient selector pill "Patient ID: PT-CAS-8841 (Pseudonymisé - FC1)" | Fistula type badge "FAV Radio-Céphalique Gauche" | Status pill "Prêt pour dialyse".

CENTER WORKSPACE (2-Row Bento):
- Top Center Card (Pressure & Position Quality Gate - UC2/UC3): Horizontal precision gauge titled "Contrôle Qualité d'Appui & Positionnement". Shows a segmented bar with 3 zones: "Appui Faible", central green active zone "Zone Optimale Sans Compression (4.8 kPa)", and red right zone "Risque Compression FAV". A glowing emerald badge reads "Mesure correcte — Maintenir immobile". (Show a subtle dismissible amber toast preview above it showing how UC3 looks: "Alerte UC3 : Repositionner le capteur").
- Main Center Card (Live 20-30s Dual Waveform Acquisition - UC1 & UC4): Circular progress timer at top right showing "18.4s / 25.0s". Two synchronized high-resolution medical oscilloscope traces on a clean white grid:
  1. Primary Trace "Capteur Principal ADXL355 — Vibration du Thrill (g)": Crisp teal-emerald pulsatile systolic-diastolic wave.
  2. Secondary Trace "Capteur Secondaire LIS2DW12 — Mouvement du Bras (UC4)": Flat baseline with one highlighted 1.5-second violet shaded zone labeled "Artéfact de mouvement écarté automatiquement".

RIGHT COLUMN:
- Top Right Card: Interactive SVG illustration of a human forearm showing the arteriovenous fistula anastomosis with a glowing emerald target ring indicating exact sensor placement on the skin.
- Bottom Right Card: Real-time pre-computed metrics preview: "RMS Courant: 0.142 g", "Fréquence Dominante: 68 Hz", "Taux d'Artéfacts: 4.1% (Faible)" and a persistent muted footer badge: "Aide à la décision uniquement — La décision d'un examen écho-Doppler reste médicale."

Screen 02: Nephrologist Longitudinal Patient Insights (/patients/[idPseudo] — UC6, UC7, UC8, UC9)

High-fidelity medical dashboard UI screenshot (16:9 desktop, 1440x900) for "DSFAV — Suivi Longitudinal & Analyse Néphrologique", directly blending the DocuVerse anatomical insights layout and SynthCare diagnostic callout cards.

LEFT SIDEBAR:
- Clean white navigation rail with "Patients & Historique" active. Bottom card titled "Aide à la Décision KDOQI" with a clean mini waveform graphic.

CENTER COLUMN (DocuVerse-style Anatomical + Baseline Comparison):
- Breadcrumb: "Patients < ID Pseudonymisé : PT-CAS-8841".
- Header: "Évolution de la Fistule (FAV)" with large metric callouts on the left: "Écart Baseline: +3.8 σ" and "Ratio Sténose HF/BF: 1.44".
- Central Interactive Visual: Detailed medical vector illustration of an upper limb vascular tree (radial artery, cephalic vein, anastomosis zone) with a glowing amber-yellow zone over the juxta-anastomotic venous segment and two SynthCare-style callout pins:
  - Pin 1: "Zone Anastomotique — Fréquence pic passée de 65 Hz à 185 Hz (STFT)"
  - Pin 2: "Énergie RMS — Baisse de -38% sur les 4 dernières séances"
- Bottom Center Card (DocuVerse-style Horizontal Comparison Bars - UC7):
  - Title: "Comparaison à la Baseline Personnelle du Patient (UC7)" with an amber status pill "• Évolution inhabituelle (UC9)".
  - Slider 1: "Baseline Patient (Moyenne des 3 premières mesures)" -> marker at "0.145 g RMS".
  - Slider 2: "Mesure Actuelle (Séance du jour)" -> gradient bar shifting from emerald to amber with marker at "0.089 g RMS (Seuil dépassé)".

RIGHT COLUMN (2x2 Vital Sparklines + SynthCare Signal Explainer):
- Top Pseudonymized Profile Card: Avatar placeholder icon (no real photo for privacy FC1), "ID: PT-CAS-8841", "Néphrologue: Dr. S. El Moumni", "Accès: FAV Radio-Céphalique", "Séances suivies: 42".
- 2x2 Bento Grid of Signal Features (UC6):
  1. "Énergie RMS (g)" — `0.089 g` with red/amber downward sparkline.
  2. "Spectre FFT (Hz)" — `184 Hz` with dual-curve frequency shift graph.
  3. "Spectrogramme STFT" — Mini time-frequency heatmap showing bright high-frequency systolic bands.
  4. "Pression d'Appui" — `4.6 kPa` (Reproductible - FP2) with green flat sparkline.
- Bottom Right Card (SynthCare AI/DSP Explainer): Header "Interprétation Objective du Signal (FP3)" with bullet points explaining the spectral shift and a prominent indigo button "Prescrire Examen Écho-Doppler de Contrôle", underscored by the badge "Aide à la décision uniquement".

Screen 03: Intern Hemodynamic Phantom Training Bench (/training-bench — UC10, UC11, FP4)

High-fidelity educational medical web UI screenshot (16:9 desktop, 1440x900) for "DSFAV — Mode Formation Internes (Banc d'Essai Hémodynamique)", designed in the clean DocuVerse/SynthCare bento style.

OBJECTIVE:
Allow medical interns to correlate their manual finger palpation of a simulated FAV (peristaltic pump + silicone tube + adjustable stenosis clamp) with objective ADXL355 FFT/STFT measurements (UC10, UC11).

LAYOUT:
- Top Header: "Laboratoire de Simulation FAV — Formation des Internes (FP4)" | Active Intern: "Interne M. Belasry" | Session: "Banc Pompe Péristaltique #02".
- Left Card (Bench Hardware Parameters - UC10): Interactive controls showing current physical bench setup:
  - "Débit de la Pompe" gauge at `450 mL/min`.
  - "Rétrécissement Contrôlé (Sténose)" segmented selector with `0%`, `30%`, `50% (Actif - Indigo)`, `75%` alongside a vector diagram of a Venturi tube constriction.
- Center Split Card (Blind Palpation vs Objective DSP Reveal - UC11):
  - Left Half "1. Sensation Palpatoire Notée par l'Interne": Interactive checklist where the intern selected "Thrill continu doux" vs "Renforcement systolique rugueux (Sélectionné)" and perceived intensity slider.
  - Right Half "2. Mesure Objective DSFAV (ADXL355)": High-resolution STFT Spectrogram heatmap + FFT curve showing a clear turbulence peak at `165 Hz` caused by the 50% clamp narrowing.
- Right Column (Concordance Score & Pedagogical Feedback):
  - Large circular radial gauge showing "Score de Concordance Palpation / Mesure : 92% (Excellent)".
  - Educational breakdown card explaining why a 50% tube constriction increases Reynolds turbulence and produces a high-frequency vibration between 120–250 Hz felt under the fingers.

Screen 04: Multi-DSFAV Fleet Synchronization & Clinic Triage Hub (/devices — UC12, UC13, FP5)

High-fidelity clinical operations web UI screenshot (16:9 desktop, 1440x900) for "DSFAV — Synchronisation Multi-Dispositifs & État du Parc (FP5, FC3)", clean white and alabaster bento layout.

LAYOUT:
- Top Summary KPI Row (4 Bento Cards):
  1. "Dispositifs DSFAV Actifs" — `4 / 4 Unités en ligne (Wi-Fi HTTPS)`
  2. "Mesures du Jour" — `68 Mesures (Moy. 24s / patient)`
  3. "Alertes Évolution Inhabituelle (UC9)" — `3 Patients à vérifier` (Amber badge)
  4. "Coût Amorti / Mesure (FC2)" — `0.65 DH / mesure` (Emerald efficiency badge)
- Center Main Card (Multi-Device Fleet & Calibration Matrix - UC12):
  - Table of 4 handheld units (`DSFAV-UNIT-01` to `04`) showing ESP32-C3 MAC address, Battery level bars (`92%`, `78%`, `64%`, `18% - Avertissement Recharge UC13`), Inter-device RMS calibration offset (`±0.002 g` — within tolerance), and HTTPS central server sync status (`Synchronisé il y a 12s`).
- Right Column (Live Cross-Device Patient Continuity Feed - FP5):
  - Timeline showing how patient `PT-CAS-8841` was measured on Monday by `DSFAV-UNIT-01` and Wednesday by `DSFAV-UNIT-03` with automatic baseline reconciliation via the NestJS central API.

3. Asset & Diagram Prompts

  - Asset 1 (3D Isometric DSFAV Handheld Hardware Render):
    Clean studio product render on a pure white background of a compact,
    ergonomic 3D-printed medical handheld sensor ("DSFAV") resting gently on a
    silicone forearm model. Smooth matte white medical-grade disinfectable
    shell, subtle emerald LED status ring on top, internal cutaway ghost view
    showing an ESP32-C3 chip, ADXL355 accelerometer at the skin contact pad, and
    LIS2DW12 motion sensor. Daylight clinical lighting, high-trust medical
    industrial design.
  - Asset 2 (Interactive Forearm FAV Vector SVG):
    Flat clean medical UI vector illustration of a human forearm in soft slate
    outlines (#94A3B8) on a white background, highlighting the radial artery,
    cephalic vein, and arteriovenous fistula anastomosis in gradients of
    surgical emerald (#10B981) and amber (#F59E0B), matching the DocuVerse
    anatomical style.


---

