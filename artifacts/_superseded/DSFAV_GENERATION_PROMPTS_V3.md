# DSFAV: UI Generation Prompts v3

How to use:
1. Paste the **Shared block** first, then **one** screen prompt. Never several screens in one request.
2. Generate each screen's **state frames** as separate requests (listed under every screen). The old prompts only produced the happy path, which is why pages looked fake and incomplete.
3. Real data comes from [`DSFAV_FIXTURE.md`](./DSFAV_FIXTURE.md). Rules and numbers come from [`../pre-dev/09-canonical-spec.md`](../pre-dev/09-canonical-spec.md). Full tokens: [`DSFAV_DESIGN.md`](./DSFAV_DESIGN.md).
4. Image generators do not understand OKLCH, so the Shared block gives approximate hex. For code generators (Claude, v0, Stitch) paste the `:root` block from the design file too.
5. Generate with a French UI. Review every output against the **checklist at the end**.

---

## Shared block (paste before every screen)

```text
You are designing one screen of DSFAV, a clinical web app used in hemodialysis centers to record a 25-second vibration measurement ("thrill") of a patient's arteriovenous fistula and compare it with that same patient's own history. It is decision support only. All interface text is in French. Patients appear only as pseudonyms like PT-CAS-8841.

SCENE: bright ward lighting, a nurse standing next to a dialysis chair with a tablet, or a nephrologist at a desk reviewing months of data. Time is short, a misread has consequences. The design must read in three seconds and look like serious clinical software, closer to a laboratory instrument panel or a good electronic health record than to a startup dashboard.

STYLE: light theme. Restrained palette. Cool near-white canvas (#F8F9FC), white panels (#FFFFFF) with a 1px border (#DDE1E8) and 12px radius, table headers #F1F3F7. Text ink #1B2230, secondary #454E5E, labels #5E6778. ONE action color, indigo #3C49B5, used only for the primary button, links, selection and focus. Status colors carry meaning only: green text #1F6B45 on #E6F5EC (valid), amber text #7A5A12 on #FBF1D8 (attention), red text #A8321F on #FBE9E5 (failed measurement or compression risk), violet #6A3FB0 on #F0EBF9 (motion artifact removed). Signal traces: ADXL355 thrill in deep blue-ink #24506F, LIS2DW12 movement in violet. Font: Inter for all text; JetBrains Mono only for IDs, serial numbers, timestamps and measured values with units. All numbers tabular. Type sizes 12, 14, 16, 20, 28 only. Sentence case. Spacing on a 4px grid. Icons: one consistent outline set (Lucide style), never emoji.

STRUCTURE: persistent left navigation rail, a compact top command bar holding the context and the single primary action, one dominant work area, and a right inspector drawer where the screen needs evidence. Use split panes, ruled tables, tabs and drawers. Do NOT use a grid of equal metric tiles, cards inside cards, or decorative hero numbers.

EVERY STATUS = icon + text + tint, never color alone. Charts have labeled axes with units (s, g, Hz, kPa), a visible legend, and a "Afficher les données" link for a table version. Disabled buttons have a visible reason next to them.

CLINICAL RULES: show measured evidence and quality before any interpretation. Never write "diagnostic", "sténose confirmée", "thrombose" or "danger". The wording for a flagged patient is "Évolution inhabituelle". Every screen that shows a measurement has this footer, always visible, static: « Aide à la décision uniquement : la décision d’un examen écho-Doppler reste médicale. »

NEVER: gradients, glass/blur, drop-shadow cards, colored left-border stripes on alerts, dark mode, neon, stock photos, 3D renders, real faces, emoji, big gradient numbers, an "AI score" without evidence next to it, a generic SaaS dashboard look, lorem ipsum, English text, patient names.
```

---

## Screen 01: `/login`

```text
[Shared block above]

Frame: desktop 1440×900. Screen: sign-in for DSFAV.

LAYOUT: two regions on the canvas, no hero. Left region (about 40%, white, ruled border on its right): small DSFAV wordmark (a simple custom mark of a single pulse line inside a rounded square, in indigo), the heading « Surveillance objective de la FAV », and a numbered list of the real 3-step workflow: « 1. Mesurer en 25 secondes » « 2. Vérifier la qualité du signal » « 3. Suivre l’évolution du patient ». Below, a plain statement: « Aucune donnée nominative n’est enregistrée. Les patients sont identifiés par un code. » and the standard disclaimer.
Right region (60%, canvas): a 400px form panel vertically centered. Fields with visible labels: « Identifiant ou e-mail de la clinique », « Mot de passe » with a « Afficher » toggle. Primary button « Se connecter » (full width). Under a thin divider: secondary button « Ouvrir le mode démonstration ». Below the form, a small text line in mono: « Centre d’hémodialyse Casablanca · environnement de démonstration ».

DEMO MODE: after clicking, the panel swaps to four selectable rows (radio list, each with role name + one-line description + destination): Infirmier → Acquisition ; Néphrologue → Tableau de bord ; Interne → Banc d’entraînement ; Administrateur → Flotte. Button « Continuer en tant que Néphrologue ».

STATE FRAMES to generate separately:
a) default, b) loading: button disabled « Connexion en cours… » with inline progress, c) wrong credentials: inline error under the form « Identifiant ou mot de passe incorrect. Vérifiez et réessayez. » (does not say which one), d) network down: inline amber message « Impossible de joindre le serveur de la clinique. Aucun accès n’a été accordé. » with buttons « Réessayer » and « Voir les diagnostics de connexion », e) session expired: banner above the form « Votre session a expiré après 15 minutes d’inactivité. Reconnectez-vous. », fields empty, f) demo role picker.

EXCLUDE: social login, "mot de passe oublié" marketing copy, illustrations of doctors, any patient data.
```

---

## Screen 02: `/capture` (tablet first)

```text
[Shared block above]

Frame: tablet landscape 1024×768, touch (48px minimum targets). Also generate a desktop 1440×900 variant as a second request. Screen: nurse acquisition station, the most important screen in the product.

LAYOUT (tablet): collapsed 64px icon rail on the left. Top command bar (56px): patient selector showing « PT-CAS-8841 » in mono with « FAV radio-céphalique gauche » beneath; device chip « DSFAV-UNIT-01 · En ligne » ; battery « 86 % · environ 24 mesures » ; then the ONE primary button on the right. Under the bar, a 4-step stepper: « Patient », « Appui », « Acquisition », « Résultat » (current step marked and announced). Main area is a single column that changes by step. An inspector bottom sheet (collapsed to a 56px strip showing « RMS · Fréquence · Artéfacts · Appui ») expands on tap.

STEP "Appui" (screen to generate first): a horizontal pressure scale 0 to 12 kPa, with five labeled zones: « Insuffisant » (0 to 2,5, red tint), « Faible toléré » (2,5 to 3,0, amber), « Recommandé 3,0 à 8,5 » (green, visually widest), « Élevé toléré » (8,5 to 9,0, amber), « Risque de compression » (above 9,0, red). A thin needle with a large mono readout « 4,8 kPa ». Above it a plain instruction in 20px: « Posez le capteur sur la peau, au-dessus de la fistule, sans appuyer fort. » A status row: green check « Appui valide depuis 1,0 s ». Primary button « Démarrer la mesure » enabled. Right of the scale a simple line illustration of a left forearm with the fistula path and ONE marked sensor position (no color gradients).

STEP "Acquisition": the dual trace panel fills the area. Top trace « ADXL355, vibration du thrill (g) » 1000 Hz; below, « LIS2DW12, mouvement du bras (g) » 200 Hz, same time axis 0 to 25 s, labeled gridlines. One violet band across both traces from 10,0 to 12,0 s labeled « Artéfact écarté · 2,0 s ». A large stable timer « 18,4 s / 25,0 s » in mono, a linear progress bar under the traces, and counters « Durée propre 16,4 s · minimum requis 12 s ». Primary button now « Arrêter l’acquisition » (secondary style, not red). Pressure stays visible as a small live readout « 4,6 kPa ».

STEP "Résultat": top: status chip « Mesure correcte » or the matching status, then in this order: (1) Qualité: durée propre 22,9 s sur 25,0 s, artéfacts 8,2 %, appui moyen 4,6 kPa, conforme. (2) Signal: RMS 0,089 g, crête à crête 0,412 g, fréquence dominante 184 Hz. (3) Comparaison à la référence du patient: référence 0,145 g, mesure 0,089 g, écart 3,8, seuil 3,4, one sentence of explanation citing the numbers. Then buttons « Mesure suivante » (primary) and « Voir le dossier ». Disclaimer footer.

STATE FRAMES to generate separately:
a) Appui, pressure 1,8 kPa: needle in red zone, readout « 1,8 kPa », message « Appui insuffisant, repositionner le capteur », button disabled with reason « Le bouton s’active à partir de 2,5 kPa ».
b) Appui, 10,2 kPa: message « Risque de compression de la FAV. Relâchez la pression. »
c) Acquisition with pressure lost at 14 s: trace paused, inline message « Appui perdu. Repositionnez le capteur (tentative 1 sur 3). », the timer frozen.
d) Résultat rejected: chip « Mesure à refaire », « Durée propre 9,8 s, minimum requis 12 s. Cause : mouvement du bras pendant 15,2 s. », button « Recommencer la mesure ».
e) Résultat "Évolution inhabituelle" (amber) and f) "Référence 2/3" (neutral, no comparison, text « Cette mesure sert à construire la référence du patient. »).
g) Upload in progress: « Analyse du signal en cours… » with skeleton result.
h) Offline: amber inline « Connexion perdue. La mesure est enregistrée sur cette tablette. En attente : 3. » with button « Réessayer l’envoi ».
i) Low battery 17 %: banner « Batterie à 17 %. Rechargez avant le prochain patient. », capture still allowed. j) Battery 12 %: capture blocked, « Batterie à 12 %. Rechargez l’appareil pour continuer. » k) Device not found: « DSFAV-UNIT-01 est introuvable. Vérifiez qu’il est allumé et sur le Wi-Fi de la clinique. » « Réessayer ».
l) Unknown ID entered: confirm panel « Ce code n’a pas d’historique. Créer un nouvel historique pour PT-CAS-9277 ? ».

EXCLUDE: a countdown ring, a spinning gauge, a 2×2 metric grid, animated shaking on errors, red buttons for normal actions.
```

---

## Screen 03: `/dashboard`

```text
[Shared block above]

Frame: desktop 1440×900. Screen: ward triage for nephrologist and nurse, « Triage de la vacation ».

LAYOUT: 216px rail. Command bar: title « Triage de la vacation », « mardi 3 novembre 2026 · matin », clinic name, « Dernière synchronisation il y a 12 s » with a refresh icon button, filter controls (Statut, Appareil, Opérateur) as compact dropdowns. Under it, ONE sentence of summary in 16px, no tiles: « 68 mesures réalisées · 3 à examiner · 2 à refaire · 5 sessions en attente de synchronisation ». 
Main (about 72%): a dense table, 40px rows, sticky header. Columns: Patient (mono pseudonym), Dernière mesure (time), Qualité (chip), Écart (value with a small bar against threshold 3,4), Appareil, Opérateur (initials), Action. Group rows under three collapsible headings with counts: « À examiner (3) », « Mesure à refaire (2) », « Stable (63) » (collapsed). Use the fixture rows. PT-CAS-8841 shows « Évolution inhabituelle » with écart 3,8.
Right (28%): a narrow operations rail with three ruled sections: « Appareils » (4 lines: serial, state, battery; UNIT-04 shows 12 % with a red "bloquée" note), « File hors ligne » (« 5 sessions en attente » with a link « Voir la file »), « Incidents » (« UNIT-03 : en attente hors ligne depuis 26 min »).
Selecting a row opens an inline detail drawer from the right, replacing the operations rail: écart 3,8 vs seuil 3,4, RMS −38 %, fréquence 68 → 184 Hz, artéfacts 8,2 %, appui 4,6 kPa, raison de la porte qualité, buttons by role.

ROLE VARIANTS (separate frames): Néphrologue sees « Voir le dossier » (primary) and « Marquer pour suivi »; Infirmier sees « Relancer une mesure » (opens /capture with the pseudonym filled) and no review actions; Admin sees fleet-first ordering.

STATE FRAMES: a) loading skeleton of the same table; b) empty « Aucune mesure aujourd’hui. Les patients apparaissent ici dès qu’une mesure est enregistrée. » with a button « Démarrer une mesure » for nurses; c) empty review group « Rien à examiner. Un patient apparaît ici quand deux séances de suite dépassent son seuil. »; d) error « Le tableau n’a pas pu être chargé. Dernières données affichées : 07:52. » « Réessayer »; e) filters active with a removable chip row and « Effacer les filtres ».

EXCLUDE: KPI tiles, donut charts, pie charts, a "trend of measurements" sparkline, decorative illustrations.
```

---

## Screen 04: `/patients`

```text
[Shared block above]

Frame: desktop 1440×900. Screen: patient list. The navigation previously pointed here but no screen existed.

LAYOUT: rail with « Patients » active. Command bar: search field « Rechercher un code (PT-CAS-…) », filters (État de la référence, Statut, Type de fistule), sort control. Single full-width table: Patient (mono), Fistule, Séances, Référence (« Active » or « 2/3 » with a tiny step indicator), Dernière mesure, Statut (chip), « Ouvrir » link. Fixture rows (6). Row click opens /patients/[idPseudo].
Empty states: « Aucun patient ne correspond à ces filtres. » and for a new clinic « Aucun patient enregistré. Un patient est créé à sa première mesure. ».
Privacy note in the footer area: « Seuls des codes pseudonymisés sont affichés. La correspondance avec l’identité reste dans le dossier de l’établissement. »

EXCLUDE: avatars, photos, names, cards.
```

---

## Screen 05: `/patients/[idPseudo]`

```text
[Shared block above]

Frame: desktop 1440×900. Screen: longitudinal review for PT-CAS-8841, nephrologist.

LAYOUT: rail (Patients active). Breadcrumb « Patients / PT-CAS-8841 ». Patient header as a single ruled line, not a card: code in mono, « FAV radio-céphalique gauche », « 42 séances », « Référence active depuis le 14/05/2026 », « Dernière mesure 03/11 07:52 », status chip « Évolution inhabituelle », a quiet button « Réinitialiser la référence ».
Split pane: LEFT 58% evidence, RIGHT 42% inspector.
LEFT, top: tabs « Chronologie » · « Spectre » · « Données ». In « Chronologie », three vertically aligned tracks over the same date axis (last 8 sessions, 03/09 to 03/11): RMS (g), rapport haute/basse fréquence, fréquence dominante (Hz). Each shows the baseline as a light shaded band, the threshold as a thin dashed line with its value, session markers (straight line segments, no smoothing), artifact sessions as hollow markers, the selected session as a filled marker with a vertical guide across all tracks. Toggles above: « Référence », « Seuil », « Artéfacts ». Range control: 7 jours, 30 jours, 3 mois, Tout.
LEFT, bottom: anatomy strip, a clean line illustration of the left forearm with the radial artery, cephalic vein, anastomosis, and ONE labeled measurement point « Point de mesure ». No glow, no pins linked to charts.
RIGHT inspector (scrolling sections with sticky titles): « Qualité » (durée propre 22,9 s, artéfacts 8,2 %, appui 4,6 kPa conforme) → « Signal » (RMS, crête à crête, fréquence dominante, énergie 20 à 80 Hz, énergie 100 à 350 Hz, rapport; as a two-column label/value list with units) → « Comparaison à la référence » (a compact table: référence, mesure, écart par indicateur; then global écart 3,8 vs seuil 3,4) → « Ce qui a changé » (the fixture sentence, citing numbers) → « Notes » (existing note with author and time, field « Ajouter une note », button « Enregistrer la note ») → footer with the disclaimer and button « Documenter une orientation vers un examen écho-Doppler » (secondary; helper text « Enregistre votre intention. Aucune demande d’examen n’est envoyée. »).
« Spectre » tab: STFT heatmap, single-hue light-to-dark scale with color bar, y 0 to 500 Hz, x time 0 to 25 s, masked window hatched; beside it the FFT curve for the session versus the baseline curve.
« Données » tab: the full table of sessions.

STATE FRAMES: a) baseline building « Référence 1/3 » : charts show markers only, no band or threshold, explanatory text « Les comparaisons commencent après 3 mesures valides. » ; b) no history « Aucun historique. Réalisez une première mesure pour démarrer la référence. » ; c) status « À confirmer » (one session above) ; d) all stable « Mesure stable par rapport à la référence personnelle » ; e) rebaseline confirmation modal with required reason field and « La référence actuelle sera archivée, pas supprimée. » ; f) loading skeleton ; g) data error with retry ; h) data-table drawer open.

EXCLUDE: 2×2 metric grids, gradient area charts, big red alarm banners, the word « sténose » as a conclusion (it may only appear as a measured band name « rapport haute/basse fréquence »).
```

---

## Screen 06: `/training-bench`

```text
[Shared block above]

Frame: desktop 1440×900. Screen: simulation laboratory for medical interns, « Banc d’entraînement ».

LAYOUT: rail. Permanent label in the command bar in a neutral tint: « Simulation sur banc, pas de donnée patient ». Command bar: intern initials « M.B. », « Banc pompe péristaltique n°02 », a link « Historique des séances ». Horizontal stepper with 3 real steps: « 1. Configurer le banc », « 2. Décrire la palpation », « 3. Comparer les signaux ».
Three regions: left setup inspector (280px), central workspace, right results inspector (320px).
LEFT: « Débit de la pompe » numeric stepper in mL/min (450); « Rétrécissement » segmented control with four options 0 %, 30 %, 50 %, 75 % (50 % selected, keyboard operable); a simple technical line diagram of silicone tube with clamp position and one sentence « Simulation : rétrécissement à 50 %, débit à 450 mL/min. »
CENTER (step 2, blind): objective data is hidden and a neutral placeholder says « Les signaux sont masqués jusqu’à la validation de votre observation. » Form: five radio options « Thrill continu doux », « Renforcement systolique rugueux », « Faible, amorti », « Hyperpulsatile », « Absent »; « Intensité perçue » 1 to 5 stepper; text field « Votre note »; button « Valider mon observation » (enabled only when sensation + intensity chosen, reason shown when disabled).
CENTER (step 3, reveal): split view: left « Votre observation » (locked, read-only), right « Mesure objective » with the ADXL355 waveform (axes labeled), the FFT curve with a marker at 165 Hz, and the STFT heatmap with its color bar; accessible table beneath « Afficher les données ».
RIGHT: « Concordance » as a plain number « 92 % » with the label « Indicateur pédagogique » and a three-row breakdown (Catégorie de sensation 55/60, Intensité 22/25, Note renseignée 15/15), then « Pourquoi ? » with 2 sentences explaining that narrowing increases turbulence and high-frequency content, labeled « Interprétation pédagogique, pas un diagnostic ». Buttons « Enregistrer la séance » (primary), « Recommencer », « Exporter la fiche ».

STATE FRAMES: a) step 1; b) step 2 with the submit disabled and reason; c) step 3 reveal; d) capture rejected « Mesure inutilisable : mouvement trop important. Recommencez la capture. » ; e) low concordance 38 % with the message « Écart important entre votre sensation et la mesure. Refaites la palpation puis la mesure. » ; f) history drawer listing earlier sessions; g) expected profile not calibrated: « Profil attendu : à calibrer. Score indisponible. ».

EXCLUDE: badges, confetti, streaks, stars, game language, circular score gauges, patient imagery.
```

---

## Screen 07: `/devices`

```text
[Shared block above]

Frame: desktop 1440×900. Screen: fleet and synchronization, « Flotte DSFAV ».

LAYOUT: rail. Command bar: « Flotte DSFAV », clinic, « Dernière synchronisation serveur il y a 12 s », filters (État, Batterie, Firmware, Calibration). One sentence summary: « 4 appareils · 3 en ligne · 5 sessions en attente · 1 appareil bloqué (batterie) ».
Main: a table, one row per device with fixture data. Columns: Série (mono), État (chip with text: « En ligne », « Synchronisation en cours », « En attente hors ligne », « Échec de synchronisation »), Dernier contact, Batterie (number + thin bar + « Bloqué sous 15 % » note where relevant), Firmware, Écart de gain (value vs tolerance 3 %, with an out-of-tolerance chip for UNIT-04), File locale (count), action menu.
Right rail, « À traiter », groups: « Synchronisation » (UNIT-03: 3 sessions locales, bouton « Réessayer »), « Batterie » (UNIT-04 12 %), « Calibration » (UNIT-04 +3,9 % hors tolérance, bouton « Lancer la calibration » for admins only). Selecting a device opens an inline drawer: identity, adresse MAC (partielle), historique d’audit (table: date, acteur, action), sessions en file with per-item state and « Réessayer » / « Exporter la session ».
Below the table: « Continuité du patient » event feed keyed by pseudonym: « PT-CAS-8841 · 28/10 UNIT-03 · 02/11 UNIT-01 · référence rapprochée automatiquement ».

PERMISSIONS FRAMES: Admin (calibration button enabled); Infirmier (status only, buttons absent with note « Réservé à l’administration »).
STATE FRAMES: a) sync failed with explicit message « Échec de l’envoi de 3 sessions. Elles restent sur l’appareil et ne sont pas perdues. » and retry; b) offline buffer full « Mémoire pleine (8/8). Synchronisez avant la prochaine mesure. » ; c) calibration running with progress and cancel; d) calibration failed with rollback « Revenir au réglage précédent » ; e) loading skeleton; f) empty « Aucun appareil enregistré. ».

EXCLUDE: KPI tiles, world maps, Wi-Fi passwords or secrets, gauges, patient names.
```

---

## Screen 08: `/settings/clinical`

```text
[Shared block above]

Frame: desktop 1440×900. Screen: auditable clinical and signal-processing configuration.

LAYOUT: rail. Left settings navigation (200px): « Acquisition », « Porte qualité », « Traitement du signal », « Référence et alertes », « Politique des appareils », « Journal d’audit ». Center: a form for the selected group with ruled field rows. Right (320px): « Version active v7 », author, date, status, and the « Changements » diff list.
Each field row: label, current value input with unit, « Plage autorisée », « Valeur recommandée », one-line rationale. Examples (Référence et alertes): « Seuil d’écart » 3,4 (plage 2,0 à 5,0, recommandé 3,4) with live helper « Environ 1 % de fausses alertes sur des séances normales » ; « Séances consécutives requises » 2 ; « Séances de référence » 3 (verrouillé). Porte qualité: appui recommandé 3,0 à 8,5 kPa, toléré 2,5 à 9,0, artefact 0,08 g RMS, durée propre minimale 12 s.
Sticky footer: « Enregistrer comme brouillon », « Soumettre pour validation », and, only when a different reviewer approved, « Publier la configuration ». Link « Restaurer la version précédente ».
Publish flow: a modal with the before/after diff, required field « Motif de la modification », checkbox « J’ai relu les changements », buttons « Annuler » and « Publier la configuration ».

STATE FRAMES: a) pristine; b) edited with diff in the right rail; c) invalid value (« 7,0 est hors plage (2,0 à 5,0). La configuration ne peut pas être enregistrée. ») ; d) in review waiting for another user « En attente de relecture par un autre utilisateur » ; e) publish modal ; f) restore confirmation creating a new version ; g) read-only view for Admin (« Seul un néphrologue peut publier une configuration clinique ») ; h) audit log tab with rows (date, acteur, champ, ancienne valeur, nouvelle valeur, version).

SAFETY LINE (visible): « Modifier un seuil ne pose pas de diagnostic. Chaque changement est versionné et audité. Aucun réglage n’est modifié automatiquement. »
EXCLUDE: patient data, secrets, API keys, auto-tune toggles, sliders without numeric input.
```

---

## Asset prompts (use sparingly)

```text
A) Forearm anatomy line illustration, for /capture and /patients/[idPseudo]: flat vector, single 1.5px neutral ink stroke (#454E5E), white background, left forearm and hand in side-top view, radial artery and cephalic vein as two clean paths, anastomosis as a small labeled junction, one small circle marking the sensor position. No gradients, no shading, no glow, no skin tone fill. Transparent background SVG.
B) Bench diagram: technical line drawing, silicone tube with an adjustable clamp, peristaltic pump block, one flow arrow, labels in French « Pompe », « Tube silicone », « Pince de rétrécissement ». Same stroke style as A.
C) Device drawing for documentation only (not UI): handheld sensor, matte white shell, two labeled internal parts in a cutaway (« ADXL355 sur la zone de contact », « LIS2DW12 sur le boîtier »), neutral background. Product-style line render, no hands, no patient.
```

---

## Review checklist (apply to every generated screen)

Data and logic
- [ ] Numbers match `DSFAV_FIXTURE.md` and the pressure zones match `09-canonical-spec.md` §2.
- [ ] No alert appears while the baseline is building.
- [ ] The disclaimer string is exact and visible on every screen with a measurement.
- [ ] No forbidden words (diagnostic, sténose confirmée, thrombose, danger).
- [ ] Only pseudonyms; no names or photos.

Design
- [ ] No equal-size tile grid, no gradients, no glass, no side-stripe alerts, no shadows on panels.
- [ ] One primary button per view; its label is verb + object.
- [ ] Every status has icon + text.
- [ ] Charts: axes with units, legend, "Afficher les données".
- [ ] Capture screen works at 1024×768 with 48px targets.
- [ ] A disabled control shows why.

States
- [ ] Loading, empty, error and offline frames exist for the screen, not just the default.
