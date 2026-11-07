# DSFAV — Complete Copy-Ready UI Generation Prompts

Each prompt below is standalone. Copy one complete block into your UI generation tool.
All interface copy must be in French. Use realistic clinical mock data, but do not
present mock data as validated medical evidence.

---

## Prompt 01 — Authentication and Role Router

```text
Design a high-fidelity desktop web application screen for DSFAV, a clinical arteriovenous fistula monitoring platform used in hemodialysis centers. Create the French login and role-routing screen at /login, 1440x900.

VISUAL SYSTEM:
- Airy clinical daylight canvas #F3F6F8, white Bento cards, 20px radius, subtle #E2E8F0 borders, soft shadow.
- Primary action royal indigo #4F46E5.
- Normal state emerald #10B981, warning amber #F59E0B, critical red #EF4444, motion-artifact violet #8B5CF6.
- Typography: Inter or Plus Jakarta Sans for UI; JetBrains Mono for IDs, percentages, Hz, kPa, and timers.
- Use a calm, high-trust medical aesthetic inspired by DocuVerse and SynthCare. Do not use dark cyberpunk styling, generic stock photography, or decorative hospital clichés.

SCREEN OBJECTIVE:
Authenticate a clinic user and route them to the correct workspace based on role. The screen must clearly distinguish Infirmier, Néphrologue, Interne, and Administrateur without exposing patient identity.

LAYOUT:
- Centered two-column card.
- Left side: DSFAV logo, emerald vascular pulse mark, title “Monitoring objectif de la FAV”, short explanation that DSFAV is decision support only.
- Right side: email or clinic identifier field, password field, “Se connecter” indigo button, “Mode démonstration” secondary button, and role selection only for demo mode.
- Show a small clinic/device status footer: “Serveur clinique sécurisé”, “Aucune donnée patient nominative”.
- Include a visible disclaimer: “Aide à la décision uniquement — la décision d’un examen écho-Doppler reste médicale.”

LOGIC AND STATES:
- Loading: disable the submit button and show “Connexion en cours…”.
- Invalid credentials: inline red error without revealing whether the identifier exists.
- Network unavailable: amber offline message with retry action; never silently authenticate.
- Successful role routing:
  - Infirmier -> /capture
  - Néphrologue -> /dashboard
  - Interne -> /training-bench
  - Administrateur -> /devices
- Keep patient IDs pseudonymized, for example PT-CAS-8841.
- Do not show patient names, CIN, birth dates, or real photos.

ACCESSIBILITY:
- Visible labels, keyboard navigation, strong contrast, clear focus rings, and error messages associated with their fields.
- Do not rely on color alone for role or status.

EXCLUDE:
- No diagnosis, prescription, or autonomous clinical decision.
- No real patient data.
- No social login, marketing dashboard, or unrelated analytics.
```

---

## Prompt 02 — Nurse Live Capture Station

```text
Design a high-fidelity 1440x900 French clinical web app screen for DSFAV at /capture: “Acquisition du Thrill en Routine”. The target user is a dialysis nurse preparing a 20–30 second pre-dialysis measurement.

VISUAL SYSTEM:
- #F3F6F8 canvas, white 20px Bento cards, #0F172A primary text, #475569 secondary text.
- Indigo #4F46E5 for active navigation and primary actions; teal #0D9488 for vascular waveform; emerald #10B981 for compliant measurement; amber #F59E0B for warnings; red #EF4444 for FAV compression risk; violet #8B5CF6 for motion artifacts.
- Inter/Plus Jakarta Sans UI and JetBrains Mono for live numerical values.
- Daylight clinical clarity, no dark cyberpunk UI, no stock photos.

LAYOUT:
- Fixed 240px left rail: DSFAV logo, active “Acquisition”, links to “Tableau de bord”, “Patients”, “Banc d’essai”, and “Flotte DSFAV”. Bottom device card: DSFAV-01, Wi-Fi synchronisé, battery 86%, approximately 24 measurements remaining.
- Top bar: pseudonymized patient selector “PT-CAS-8841”, fistula badge “FAV radio-céphalique gauche”, device status, and operator role.
- Center top card: “Contrôle qualité d’appui et positionnement” with a segmented pressure gauge.
- Center main card: dual real-time waveform canvas with 25-second circular countdown.
- Right column: forearm FAV placement illustration, live metrics, and clinical disclaimer.

AI AND DSP WIDGETS:
- Pressure gate widget:
  - below 2.5 kPa: amber “Appui insuffisant — repositionner le capteur”
  - 2.5–9.0 kPa acceptable operating window; visually emphasize optimal 3.0–8.5 kPa
  - above 9.0 kPa: red “Attention : ne pas comprimer la FAV”
  - only enable recording while pressure is compliant
- Dual waveform widget:
  - ADXL355 primary thrill trace in teal/emerald, sampled at 1000 Hz
  - LIS2DW12 arm-motion trace in violet, sampled at 200 Hz
  - shade motion epochs with a translucent violet mask and label “Artéfact mouvement écarté”
- Live metric widgets: RMS energy, dominant frequency, artifact percentage, average pressure, battery percentage.
- Show state “Mesure correcte” only after the quality gate passes.

BEHAVIOR:
- Nurse selects only a pseudonymized ID.
- Start button remains disabled until the pressure gate is valid.
- Capture runs for 20–30 seconds and displays a stable timer.
- If arm motion exceeds 0.08 g RMS, mark the affected one-second epoch as rejected.
- If fewer than 12 clean seconds remain, reject the capture and show “Mesure non conforme : repositionner le capteur”.
- After capture, show “Mesure correcte” or “Évolution inhabituelle” only as a decision-support result.
- Include retry, cancel, and sync status actions.

STATES:
- Idle: “Prêt pour acquisition”
- Handshake/loading: “Connexion au DSFAV-01…”
- Pressure invalid: amber/red repositioning state
- Motion artifact: violet masked segment
- Uploading: “Analyse du signal en cours…”
- Offline: queue a pseudonymized session and show the pending count
- Success: metrics summary and mandatory disclaimer
- Error: explicit error and retry action; never show a false success state

ACCESSIBILITY AND SAFETY:
- Do not rely only on color; include icons and text.
- Never display a diagnosis or tell the nurse to treat the patient.
- Persistent footer: “Aide à la décision uniquement — la décision d’un examen écho-Doppler reste médicale.”
```

---

## Prompt 03 — Dialysis Ward Triage Dashboard

```text
Design a high-fidelity French clinical operations dashboard for DSFAV at /dashboard, 1440x900. The target users are nephrologists and dialysis nurses reviewing the current ward shift.

VISUAL SYSTEM:
- Airy #F3F6F8 clinical canvas, white rounded 20px Bento cards, subtle borders and soft shadows.
- Indigo #4F46E5 active controls, emerald #10B981 normal, amber #F59E0B unusual evolution, red #EF4444 critical device/quality issue, violet #8B5CF6 motion-artifact category.
- Inter or Plus Jakarta Sans; JetBrains Mono for IDs and measurements.
- Calm, precise, readable in three seconds. No dark ICU-monitor styling, no generic AI robot imagery.

SCREEN OBJECTIVE:
Give the ward team one operational view of today’s measurements, quality results, unusual-evolution alerts, device availability, and patients requiring nephrologist review.

LAYOUT:
- Left navigation rail with role badge and links to Acquisition, Dashboard, Patients, Training Bench, and Devices.
- Header: “Triage de la vacation — Aujourd’hui”, date, clinic selector, and refresh/sync status.
- KPI row:
  1. “Patients prévus”
  2. “Mesures réalisées”
  3. “Évolutions inhabituelles”
  4. “Dispositifs en ligne”
- Main left card: sortable patient/measurement table with pseudonymized ID, measurement time, nurse/device, quality status, deviation score, and next action.
- Main center card: alert queue grouped by “À revoir”, “Mesure à refaire”, and “Synchronisation en attente”.
- Right column: live device health summary, battery warnings, offline queue, and small trend chart of measurements completed.

AI AND DSP WIDGETS:
- Alert card shows baseline deviation score, for example “+3.8σ”, RMS delta, high/low spectral energy ratio, artifact percentage, and confidence/status label.
- Status logic:
  - deviation <= patient threshold: emerald “Mesure correcte”
  - deviation > patient threshold: amber “Évolution inhabituelle”
  - rejected quality gate: red/amber “Mesure à refaire”
- Never call an alert a diagnosis.
- “Voir le dossier” links to /patients/[idPseudo].
- “Relancer une mesure” links to /capture with the pseudonymized ID preselected.

INTERACTIONS:
- Filter by date, status, device, operator, and alert state.
- Sort by newest, highest deviation, or pending action.
- Selecting an alert opens a detail drawer with signal metrics and audit timestamp.
- Show explicit empty state: “Aucune alerte à examiner”.
- Show loading skeletons and explicit retry errors.
- Show offline state: “3 mesures locales en attente de synchronisation”.

PERMISSIONS:
- Nurse: see operational data and start/repeat captures.
- Nephrologist: review clinical signal summaries and mark an alert for medical follow-up.
- Admin: see fleet and audit information.
- Do not expose configuration editing in this dashboard.

MANDATORY DISCLAIMER:
“Aide à la décision uniquement — la décision d’un examen écho-Doppler reste médicale.”
```

---

## Prompt 04 — Nephrologist Longitudinal Patient Insights

```text
Design a high-fidelity French clinical dashboard for DSFAV at /patients/[idPseudo], 1440x900. The target user is a nephrologist reviewing longitudinal evolution of one pseudonymized arteriovenous fistula.

VISUAL SYSTEM:
- #F3F6F8 daylight canvas, white 20px Bento cards, #0F172A text, #475569 secondary labels.
- Indigo #4F46E5 for active timeline controls and actions; teal/emerald for physiological signal; amber for unusual evolution; red only for severe quality/safety warnings; violet for artifact masking.
- Inter/Plus Jakarta Sans plus JetBrains Mono for RMS, Hz, kPa, sigma, and dates.
- Use a clean anatomical vector illustration, not a patient photograph.

SCREEN OBJECTIVE:
Compare the current measurement with the patient’s own baseline and make spectral and quality changes understandable without making an autonomous diagnosis.

LAYOUT:
- Left rail with “Patients & Historique” active.
- Header breadcrumb: “Patients < PT-CAS-8841”.
- Patient card: pseudonymized ID, fistula side/type, number of sessions, baseline status, and last measurement date.
- Center upper: interactive forearm vascular map with radial artery, cephalic vein, anastomosis, and measurement callout pins.
- Center lower: baseline comparison chart and horizontal range sliders for RMS and high/low frequency ratio.
- Right column: 2x2 metric cards for RMS, FFT dominant frequency, STFT spectrogram, and pressure/artifact quality.
- Bottom-right “Synthèse objective du signal” card with concise French explanation and a clinician-controlled follow-up action.

AI AND DSP WIDGETS:
- Display RMS, peak-to-peak amplitude, dominant frequency, 20–80 Hz energy, 100–350 Hz energy, stenosis ratio, artifact percentage, and average pressure.
- Display patient-specific baseline values and threshold; never substitute a population threshold without labeling it.
- Calculate/display a multivariate deviation score, for example “3.8σ”.
- When above threshold, show “Évolution inhabituelle” in amber and explain which metrics moved.
- When below threshold, show “Mesure stable par rapport à la baseline personnelle”.
- STFT widget includes frequency axis, time axis, legend, and masked artifact windows.
- Clinical explainer must use wording such as “variation compatible avec une évolution inhabituelle” and must not claim “sténose confirmée”.

INTERACTIONS:
- Date-range selector: 7 days, 30 days, 3 months, all sessions.
- Hover/click a measurement to inspect raw metrics and quality gate details.
- Toggle baseline, current measurement, and artifact masks.
- Button “Orienter vers un examen écho-Doppler de contrôle” records an intended clinical follow-up action but does not place an order automatically.
- Empty state: “Aucun historique — réaliser une première mesure de baseline”.
- Baseline-building state: “1/3 mesures de référence”.
- Loading and API errors must be explicit and recoverable.

PRIVACY AND DISCLAIMER:
- Do not show patient names, CIN, birth dates, or real photos.
- Keep “Aide à la décision uniquement — la décision d’un examen écho-Doppler reste médicale.” permanently visible.
```

---

## Prompt 05 — Intern Hemodynamic Phantom Training Bench

```text
Design a high-fidelity French educational medical UI for DSFAV at /training-bench, 1440x900. The target user is a medical intern practicing fistula-thrill assessment on a peristaltic pump, silicone tube, and adjustable stenosis clamp.

VISUAL SYSTEM:
- Bright #F3F6F8 canvas, white Bento cards with 20px radius and subtle borders.
- Indigo #4F46E5 active selection, teal/emerald objective signal, amber training warning, violet artifact mask.
- Inter/Plus Jakarta Sans and JetBrains Mono for flow, percentages, frequency, and scores.
- Friendly but clinically precise. No gamified confetti, dark cyberpunk themes, or real patient imagery.

SCREEN OBJECTIVE:
Teach the relationship between manual palpation and objective ADXL355 vibration/FFT/STFT data without exposing the objective answer before the intern records their observation.

LAYOUT:
- Header: “Laboratoire de simulation FAV — Formation des internes”, intern identity, bench number, session timer.
- Left hardware card:
  - pump flow gauge, default 450 mL/min
  - stenosis selector: 0%, 30%, 50%, 75%
  - simple Venturi/tube illustration with clamp position
- Center blind-palpation card:
  - subjective sensation choices: “Thrill continu doux”, “Faible”, “Hyperpulsatile”, “Renforcement systolique rugueux”
  - perceived intensity slider
  - free-text notes
  - “Valider mon observation” button
- Center objective reveal card appears only after validation:
  - ADXL355 waveform
  - FFT curve
  - STFT heatmap
  - artifact mask legend
- Right feedback card:
  - circular concordance score from 0–100%
  - explanation of spectral change
  - session history and reset button

AI AND DSP WIDGETS:
- Objective features: RMS, peak-to-peak, dominant frequency, low/high spectral energy ratio, STFT.
- Concordance compares the intern’s selected sensation and intensity with the simulated bench condition and measured spectral pattern.
- Example output: “Score de concordance 92% — excellent”.
- Explain that narrowing can increase turbulence and high-frequency energy; label this as educational interpretation, not a patient diagnosis.
- Show quality-gate rejection if pressure or motion artifacts make the capture unusable.

BEHAVIOR:
- Hide objective DSP results until subjective palpation is submitted.
- Require pump flow and stenosis condition before capture.
- Support reset, retry, and session export as a training record.
- Explicitly label all data as phantom-bench simulation.

ACCESSIBILITY:
- Keyboard-operable segmented controls, text labels for gauges, and non-color status indicators.
- Provide readable frequency and score values beside every visualization.
```

---

## Prompt 06 — Multi-DSFAV Fleet and Synchronization Hub

```text
Design a high-fidelity French clinical operations UI for DSFAV at /devices, 1440x900. The target user is a dialysis-center administrator or authorized nurse responsible for DSFAV devices, calibration, battery, and synchronization.

VISUAL SYSTEM:
- #F3F6F8 daylight canvas, white 20px Bento cards, subtle #E2E8F0 borders.
- Indigo #4F46E5 active actions; emerald #10B981 online/healthy; amber #F59E0B low battery or pending sync; red #EF4444 device fault; violet #8B5CF6 diagnostic artifact category.
- Inter/Plus Jakarta Sans, JetBrains Mono for serials, MAC addresses, percentages, and calibration values.
- High-trust clinical operations style. No dark cyberpunk control-room aesthetic.

SCREEN OBJECTIVE:
Monitor all DSFAV units, preserve cross-device patient baseline continuity, identify offline queues, and supervise calibration without exposing patient identity.

LAYOUT:
- Header: “Flotte DSFAV et synchronisation”, clinic, last server sync, user role.
- KPI row:
  - units online
  - measurements today
  - pending sync sessions
  - average battery capacity
- Main fleet table:
  - device serial, pseudonymized hardware identity, Wi-Fi status, battery, last seen, calibration RMS offset, firmware version, sync queue, and action menu.
- Right continuity feed:
  - PT-CAS-8841 measured by DSFAV-01 Monday and DSFAV-03 Wednesday
  - automatic baseline reconciliation event
- Bottom calibration card with tolerance indicator and “Lancer une vérification” action.

AI AND DEVICE LOGIC:
- Battery warning below 20%; block a new capture only when the configured safety policy says the device cannot complete a session.
- Highlight calibration offsets outside tolerance, for example ±0.002 g target.
- Sync state values: “Synchronisé”, “En cours”, “En attente hors ligne”, “Échec — réessayer”.
- Show the count of pseudonymized sessions queued locally.
- Preserve patient baseline continuity by patient pseudonym, not by patient name.

INTERACTIONS AND PERMISSIONS:
- Filter by online/offline, battery state, firmware, and calibration.
- Open a device detail drawer with audit history.
- Allow authorized admin to start calibration; ordinary nurses can view status but cannot alter thresholds.
- Provide explicit retry and diagnostic actions for failed sync.
- Never silently discard an offline measurement.

SAFETY:
- Do not show secrets, Wi-Fi passwords, or private credentials.
- Do not allow this screen to edit clinical thresholds.
- Show the persistent disclaimer that measurements support, but do not replace, medical decisions.
```

---

## Prompt 07 — Clinical and DSP Configuration

```text
Design a high-fidelity French administrative configuration screen for DSFAV at /settings/clinical, 1440x900. The target user is an authorized clinical supervisor or system administrator. This is a configuration page, not a routine measurement page.

VISUAL SYSTEM:
- Use the DSFAV clinical daylight system: #F3F6F8 canvas, white 20px Bento cards, indigo #4F46E5 actions, emerald normal, amber warning, red critical, violet artifact state.
- Inter/Plus Jakarta Sans for UI and JetBrains Mono for technical values.
- Make this screen conservative, auditable, and easy to review. Avoid decorative AI imagery and avoid dark cyberpunk styling.

SCREEN OBJECTIVE:
Allow authorized users to review and safely configure DSP/device thresholds while making every change explicit, versioned, and auditable.

LAYOUT:
- Left settings navigation:
  - “Paramètres cliniques”
  - “Paramètres DSP”
  - “Appareils”
  - “Utilisateurs et rôles”
  - “Journal d’audit”
- Main content tabs:
  1. Acquisition and sensor settings
  2. Quality gate settings
  3. Baseline/anomaly settings
  4. Battery and synchronization policy
- Right summary card: active configuration version, last changed by, date/time, pending review status.

CONFIGURATION FIELDS:
- ADXL355 sampling rate: 1000 Hz
- LIS2DW12 sampling rate: 200 Hz
- bandpass filter: 15–450 Hz
- motion artifact threshold: 0.08 g RMS
- minimum clean duration: 12 seconds
- acceptable pressure window, with recommended operating window 3.0–8.5 kPa
- alert threshold, for example 2.5 sigma, clearly labeled as configurable project policy
- low battery warning: 15–20% policy range
- device calibration tolerance

LOGIC AND SAFETY:
- Show units, allowed ranges, recommended values, and a short rationale beside each field.
- Require reason for change and confirmation modal before saving.
- Require elevated role for clinical threshold changes.
- Display a diff preview before publishing.
- Create an audit event with previous value, new value, user, timestamp, and configuration version.
- Provide “Annuler”, “Enregistrer comme brouillon”, “Soumettre pour validation”, and “Publier” states.
- Never apply an invalid or partial configuration.
- Show explicit validation errors and rollback action.
- Include “Restaurer la version précédente” with confirmation.

AI/DSP EXPLANATION:
- Explain that these settings control signal quality gates, feature extraction, baseline comparison, and alerts.
- State clearly that changing thresholds does not create a diagnosis and must be reviewed by the clinical supervisor.

EXCLUDE:
- No patient records or personal identifiers.
- No hidden auto-tuning.
- No autonomous threshold changes based only on model output.
- No secret values, API keys, or passwords.
```

---

## Generation-wide exclusions

```text
Apply these exclusions to every DSFAV screen:
- Do not invent diagnoses or say that stenosis/thrombosis is confirmed.
- Do not use patient names, national IDs, birth dates, or real patient photos.
- Do not hide loading, offline, validation, or error states.
- Do not use color as the only status signal.
- Do not hardcode secrets or API keys.
- Keep the medical decision-support disclaimer visible wherever clinical measurements appear.
```
