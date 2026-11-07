# DSFAV — Modern UI Generation Prompts

These prompts supersede the earlier card-heavy prompt set. Each block is
copy-ready and standalone. Generate a clinical product interface, not a
marketing page or generic AI dashboard. All visible interface copy must be in
French.

## Shared design direction

```text
Use a modern clinical operations console for DSFAV, not a decorative SaaS dashboard. The physical scene is a dialysis nurse or nephrologist working at a bright clinic workstation with limited time and high consequences for misunderstanding a measurement.

Use a restrained neutral system: near-white neutral canvas, cool slate navigation and tool surfaces, solid ink text, and one indigo action color. Use emerald, amber, red, and violet only as semantic statuses. Do not use gradients, glassmorphism, neon, dark cyberpunk, oversized hero numbers, or repeated identical card grids.

Use one highly legible sans-serif family such as Inter, Geist, or IBM Plex Sans. Use a mono face only for serials, IDs, units, timestamps, and measurements. Use a compact 8px spacing rhythm, 12–16px panel radii, thin borders, and shallow shadows only where elevation communicates hierarchy.

Favor a persistent left navigation rail, a compact command bar, split-pane workspaces, dense data tables, evidence timelines, inline drawers, tabs, and progressive disclosure. The primary view should have one dominant task and one clear next action. Use Lucide or another consistent SVG icon set, never emoji icons.

Interaction rules: every control has default, hover, focus, active, disabled, loading, and error states; buttons are verb plus object; loading uses skeletons; errors appear next to the failed operation; offline work is never silently discarded; transitions are 150–250ms and communicate state only; support prefers-reduced-motion.

Accessibility: WCAG 2.2 AA, keyboard navigation, visible focus rings, minimum 44px targets for touch controls, color plus text/icon status, chart data tables or accessible summaries, labels connected to fields, and usable layout at 200% zoom.

Clinical guardrail: show measured evidence and quality context before interpretation. Never claim that stenosis or thrombosis is confirmed. Always show: “Aide à la décision uniquement : la décision d’un examen écho-Doppler reste médicale.”
```

## Prompt 01 — Authentication and role routing

```text
Create a high-fidelity French authentication screen for DSFAV at /login, 1440x900. Apply the shared modern DSFAV design direction above.

Design a quiet, compact sign-in workspace rather than a marketing hero. Use a centered authentication panel with a narrow contextual column: DSFAV mark, “Surveillance objective de la FAV”, a three-step operational summary “Mesurer, vérifier, suivre”, and the decision-support disclaimer. Keep the form primary.

The form contains labeled clinic identifier/email, password, “Se connecter”, a secondary “Ouvrir le mode démonstration” action, and a visible environment label such as “Clinique Casablanca · environnement de démonstration”. Role selection appears only after demo mode is chosen. Do not show patient content.

Logic:
- Loading disables submission and shows “Connexion en cours…”.
- Invalid credentials show a specific inline error without revealing whether an account exists.
- Network failure shows retry and connection diagnostics.
- Role routing: Infirmier -> /capture, Néphrologue -> /dashboard, Interne -> /training-bench, Administrateur -> /devices.
- Session expiry later returns here with a clear reason and preserves no sensitive form values.
```

## Prompt 02 — Nurse live capture station

```text
Create a high-fidelity French clinical acquisition workspace for DSFAV at /capture, 1440x900. Apply the shared modern DSFAV design direction above.

Use a three-region operations layout: a 216px navigation rail, a wide acquisition workspace, and a 320px evidence/context drawer. Do not use a 2x2 card dashboard.

The top command bar contains patient pseudonym selector “PT-CAS-8841”, device “DSFAV-01”, connection state, battery, and one primary action that changes from “Démarrer la mesure” to “Arrêter l’acquisition”. The main workspace is a staged flow with a visible stepper: Patient, Appui, Acquisition, Résultat.

Before acquisition, show a large pressure quality gate with an actual numeric readout and a clear instruction. Use:
- below 2.5 kPa: “Appui insuffisant, repositionner le capteur”
- 2.5–9.0 kPa: eligible, with the recommended 3.0–8.5 kPa zone emphasized
- above 9.0 kPa: “Risque de compression de la FAV”
The start action stays disabled until pressure is valid.

During acquisition, make the dual signal the visual anchor: a calibrated ADXL355 thrill trace above a LIS2DW12 movement trace, with a stable 25.0s timer and labeled axes. Motion epochs above 0.08 g RMS become violet masked regions with a text explanation, never a decorative animation.

The right evidence drawer shows RMS, peak-to-peak, dominant frequency, artifact percentage, average pressure, battery, and a short “Pourquoi cette mesure est-elle valide ?” explanation. Keep raw evidence visually primary and interpretation secondary.

Logic:
- If fewer than 12 clean seconds remain, reject and offer “Recommencer la mesure”.
- If network drops, save a pseudonymized session to an offline queue and show its queue position.
- On success, show quality result first, then baseline comparison, then the disclaimer.
- Make error recovery inline, not modal-first.
```

## Prompt 03 — Ward triage dashboard

```text
Create a high-fidelity French ward triage workspace for DSFAV at /dashboard, 1440x900. Apply the shared modern DSFAV design direction above.

Design this as a shift-management console. Use a compact top command bar with date, clinic, “Dernière synchronisation”, and filters. Below it, place a short operational summary line and a dense primary table, not a row of decorative KPI cards.

The table columns are: patient pseudonym, latest measurement, quality, deviation, device, operator, and next action. Each row has a status chip with text and icon. Use expandable rows or an inline side drawer to reveal RMS delta, frequency shift, artifact percentage, and the exact quality-gate reason.

The left side of the main workspace is the patient queue, ordered by next action: “À revoir”, “Mesure à refaire”, “Mesure stable”. The right side is a narrow live operations rail with device availability, offline queue count, and sync incidents.

Logic:
- A deviation above the patient-specific threshold is “Évolution inhabituelle”, not a diagnosis.
- A failed pressure or artifact gate is “Mesure à refaire”.
- Selecting “Voir le dossier” opens /patients/[idPseudo].
- Selecting “Relancer une mesure” opens /capture with the pseudonym preselected.
- Nurses see operational actions; nephrologists see review actions; admins see fleet details.
- Empty states teach the user what generates a queue item.
- Filters, loading skeletons, and retryable errors must be designed explicitly.
```

## Prompt 04 — Nephrologist longitudinal insights

```text
Create a high-fidelity French longitudinal clinical review workspace for DSFAV at /patients/[idPseudo], 1440x900. Apply the shared modern DSFAV design direction above.

Replace the old “many rounded cards” pattern with an evidence-first split pane:
- left 58%: patient header, measurement timeline, baseline comparison chart, and an anatomical FAV map
- right 42%: selected-measurement inspector with quality evidence, signal metrics, and interpretation

The header identifies only “PT-CAS-8841”, fistula side/type, number of sessions, baseline maturity, and latest measurement date. Include a clear breadcrumb back to “Patients”.

The main chart is a time-series evidence view with selectable sessions. Plot RMS and high/low frequency ratio as separate aligned tracks with the patient baseline band, threshold line, and artifact markers. Provide a chart table alternative. Do not use a gradient area chart.

Below the chart, show an anatomical vector map with one restrained callout for the measurement zone. The selected-measurement inspector contains:
- quality: clean seconds, artifact percentage, pressure compliance
- signal: RMS, peak-to-peak, dominant frequency, 20–80 Hz energy, 100–350 Hz energy, ratio
- comparison: baseline value, current value, delta, deviation score
- interpretation: a short evidence-linked explanation

The interpretation must say what changed and cite the measurements, for example “La fréquence dominante est passée de 68 Hz à 184 Hz sur la séance sélectionnée.” Never say “sténose confirmée”. Use amber for “Évolution inhabituelle” and keep medical follow-up as a clinician action: “Documenter une orientation vers un examen écho-Doppler”.

Interactions:
- select a session from the timeline
- toggle baseline, threshold, artifact masks, FFT, and STFT
- open a data table drawer
- add a clinician note with author and timestamp
- show empty baseline-building states such as “1/3 mesures de référence”
- retain the disclaimer in the inspector footer
```

## Prompt 05 — Intern training bench

```text
Create a high-fidelity French simulation laboratory workspace for DSFAV at /training-bench, 1440x900. Apply the shared modern DSFAV design direction above.

Design a teaching flow with three explicit phases in a horizontal stepper: Configurer le banc, Décrire la palpation, Comparer les signaux. Use a left setup inspector, a central tactile-observation workspace, and a right results inspector. Avoid game-like badges and confetti.

The setup inspector controls pump flow in mL/min and stenosis clamp percentage: 0%, 30%, 50%, 75%. Show the silicone tube and clamp diagram with a short explanation of the simulated condition.

During blind palpation, hide the objective signal. Ask the intern to choose a tactile description, set perceived intensity, and write a note. The reveal action becomes available only after submission.

After reveal, show the ADXL355 waveform, FFT curve, and STFT heatmap with a clear legend. The right inspector explains concordance between the subjective entry and objective simulated signal, with a score plus evidence, for example “92%, fréquence dominante cohérente à 165 Hz”.

Logic:
- label every record “Simulation sur banc, pas de donnée patient”
- preserve the blind-palpation step
- reject or annotate captures with poor pressure/motion quality
- show an accessible table beneath the charts
- allow reset, save session, and review prior training sessions
```

## Prompt 06 — Device fleet and synchronization

```text
Create a high-fidelity French device operations workspace for DSFAV at /devices, 1440x900. Apply the shared modern DSFAV design direction above.

Design a fleet console with a compact summary header, a dense device table, and a persistent incident rail. Do not use four identical KPI cards.

The table shows serial number, last seen, Wi-Fi state, battery, firmware, RMS calibration offset, queued measurements, and next action for DSFAV-UNIT-01 through 04. Use text-first statuses: “En ligne”, “Synchronisation en cours”, “En attente hors ligne”, “Échec”.

The incident rail groups attention items by sync failure, battery below policy, and calibration outside tolerance. Selecting a device opens an inline detail drawer with audit history, not a decorative modal.

Logic:
- show battery warning below the configured policy threshold
- never silently discard offline pseudonymized sessions
- show patient baseline continuity as an event feed keyed only by pseudonym
- allow authorized admins to start calibration
- nurses can view device state but cannot change clinical thresholds
- show explicit retry and rollback paths for failed sync/configuration
```

## Prompt 07 — Clinical and DSP configuration

```text
Create a high-fidelity French configuration workspace for DSFAV at /settings/clinical, 1440x900. Apply the shared modern DSFAV design direction above.

This is an auditable settings tool for an authorized clinical supervisor, not a generic admin dashboard. Use a left settings navigation, a central form with grouped sections, and a right “Version active” change-summary rail.

Groups:
- Acquisition: ADXL355 1000 Hz, LIS2DW12 200 Hz, capture duration
- Quality gate: pressure window, motion threshold 0.08 g RMS, minimum clean duration 12 seconds
- Signal processing: bandpass 15–450 Hz, spectral bands 20–80 Hz and 100–350 Hz
- Baseline and alerting: patient-specific threshold, baseline maturity rule
- Device policy: battery warning, calibration tolerance, offline queue behavior

Every field shows unit, allowed range, current value, recommended project value, and rationale. Use restrained input controls with visible labels. Show a before/after diff in the right rail.

Logic:
- clinical threshold changes require elevated authorization, reason, review, and audit event
- invalid values cannot be saved
- use “Enregistrer comme brouillon”, “Soumettre pour validation”, “Publier la configuration”, and “Restaurer la version précédente”
- show active version, author, timestamp, and rollback
- no hidden auto-tuning and no threshold changes based only on model output
- never expose secrets or patient data
```

## Global negative prompt

```text
Do not generate a generic AI SaaS dashboard, excessive nested rounded cards, repeated 2x2 metric grids, neon gradients, glassmorphism, dark cyberpunk styling, giant hero metrics, decorative waveform animation, unexplained AI scores, fake diagnoses, patient names, real patient photography, emoji icons, tiny low-contrast labels, modal-first workflows, or silent offline/error states.
```
