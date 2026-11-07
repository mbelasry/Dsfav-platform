# DSFAV: UI Generation Prompts v4 (DocuVerse + SynthCare bento)

This version keeps the original look from the source file and fixes what made the old prompts produce weak pages: no exact card contents, inconsistent numbers, no states.

How to use
1. Paste the **Shared block**, then **one** screen prompt. One screen per request.
2. Then generate that screen's **state frames** as separate requests with the same Shared block.
3. Numbers come from [`DSFAV_FIXTURE.md`](./DSFAV_FIXTURE.md). Rules from [`../pre-dev/09-canonical-spec.md`](../pre-dev/09-canonical-spec.md). Tokens: [`DSFAV_DESIGN.md`](./DSFAV_DESIGN.md).
4. If your tool is a code generator, also paste the `:root` block from the design file.

---

## Shared block

```text
Design one screen of DSFAV, a clinical web app for hemodialysis centers that records a 25-second vibration measurement ("thrill") of an arteriovenous fistula (FAV) and compares it with that same patient's own history. Decision support only. All interface text in French. Patients appear only as pseudonyms like PT-CAS-8841.

LOOK (follow exactly): airy daylight clinical workspace. Page canvas soft alabaster #F3F6F8. Everything sits on crisp white cards (#FFFFFF) with 20px radius, a 1px #E2E8F0 border and a very soft shadow (0 4px 20px -2px rgba(15,23,42,0.05)). Inside cards, nested wells are #F8FAFC with 16px radius and a hairline border. Primary text #0F172A, secondary #475569, labels #64748B. Active navigation is a rounded indigo (#4F46E5) pill with white text, and the single primary button per view is indigo too. Normal/valid states use surgical emerald #10B981 (text #047857 on #ECFDF5), warning amber #F59E0B (text #92400E on #FFFBEB), compression or failed measurement red #EF4444 (text #B91C1C on #FEF2F2), motion artifact violet #8B5CF6 (text #6D28D9 on #F5F3FF). Arterial flow and the main vibration trace use teal #0D9488. Fonts: Plus Jakarta Sans for UI, JetBrains Mono with tabular numerals for every measured value, ID and timer. Calm, precise, high-trust, readable in three seconds.

SIGNATURE ELEMENTS (use those that fit the screen): (1) a 240px white left rail with an emerald rounded-square logo holding a pulse icon, role badge, nav links, and at the bottom a small device card (serial, Wi-Fi icon, battery % with a thin emerald bar) and an emerald-tinted "Protocole" card; (2) an anatomical forearm vector map with radial artery, cephalic vein and anastomosis, a soft glowing amber or emerald zone, and white callout pins joined by thin leader lines to small label chips; (3) vital cards with label, large mono value, colored delta line and an 8-point sparkline with a dashed baseline; (4) horizontal baseline comparison bars on rounded tracks; (5) a right-hand "Signal Explainer" card in plain French with bullet findings, an indigo follow-up button and the badge « Aide à la décision uniquement ».

RULES: every status shows icon + text + tint, never color alone. Charts have labeled axes with units (s, g, Hz, kPa) and a visible legend. Disabled buttons show the reason in text beside them. Interpretation always cites the numbers behind it. Never write "diagnostic", "sténose confirmée", "thrombose" or "danger". A flagged patient is « Évolution inhabituelle ». Footer on every screen that shows a measurement, static and always visible: « Aide à la décision uniquement : la décision d’un examen écho-Doppler reste médicale. »

NEVER: dark theme, neon, cyberpunk, stock photos, real faces, emoji, patient names, English text, lorem ipsum, 3D renders, an AI score without evidence beside it.
```

---

## Screen 01: `/capture` Nurse live capture

```text
[Shared block]

1440×900 desktop (also generate a 1024×768 tablet landscape version as a second request, rail collapsed to icons, 48px targets). Screen title « Acquisition du thrill en routine ».

GRID: left rail 240px, then a stack of three white bento cards.

LEFT RAIL: logo DSFAV. Role badge « Infirmier ». Nav: « Acquisition » (ACTIVE indigo pill), « Tableau de bord », « Patients », « Banc d’essai », « Flotte DSFAV ». Bottom: device card « DSFAV-UNIT-01 », green Wi-Fi icon « Synchronisé », battery « 86 % · environ 24 mesures » with emerald bar. Under it the emerald-tinted card « Protocole » : « Contact cutané seul, sans comprimer la FAV. 20 à 30 secondes. Boîtier désinfecté entre chaque patient. »

HEADER CARD (full width of the main area): indigo rounded-square icon, title « Acquisition du thrill en routine », subtitle « Capteurs : ADXL355 (thrill) + LIS2DW12 (mouvement) ». Right side: a well with label « Patient (code pseudonymisé) » and « PT-CAS-8841 » in mono with a small chevron, a chip « FAV radio-céphalique gauche », and a green battery chip « 86 % ».

CARD 1 « 1. Contrôle de l’appui et du positionnement »: subtitle « Garantit une mesure reproductible sans comprimer la FAV ». A 12px segmented bar from 0 to 12 kPa with five labeled zones: « Insuffisant » (0 to 2,5, amber), « Toléré » (2,5 to 3,0, light amber), « Recommandé 3,0 à 8,5 » (emerald, widest), « Toléré » (8,5 to 9,0), « Risque de compression » (above 9,0, red). A dark rounded needle sits at 4,8 kPa with a large mono readout « 4,8 kPa » above it. Below, a full-width emerald status strip with a check icon: « Mesure correcte : appui conforme et sans compression » and on the right in mono « Prêt pour acquisition ».

CARD 2 « 2. Flux en temps réel : vibration du thrill et mouvement du bras »: subtitle « ADXL355 1000 Hz · LIS2DW12 200 Hz · rejet automatique des segments perturbés ». Top right of the card: secondary button « Recommencer » and the primary indigo button « Arrêter l’acquisition ». Inside a #FAFBFD oscilloscope well with a faint light grid: two stacked traces on one shared time axis 0 to 25 s (labeled every 5 s). Top trace teal « Voie 1 : ADXL355, thrill vasculaire (g) », pulsatile with a visible systolic envelope. Bottom trace violet « Voie 2 : LIS2DW12, mouvement du bras (g) », nearly flat, with one burst between 10,0 s and 12,0 s. A translucent violet curtain (18% opacity) covers 10,0 to 12,0 s across BOTH traces with the pill « Artéfact mouvement écarté · 2,0 s ». Large mono timer top center « 18,4 s / 25,0 s » and a thin progress bar under the traces. Under the well, four inline readouts in mono: « RMS 0,142 g », « Fréquence dominante 68 Hz », « Artéfacts 4,1 % », « Durée propre 16,4 s (minimum 12 s) ».

FOOTER STRIP inside card 2: shield icon + the disclaimer, and on the right a green Wi-Fi icon « Synchronisation HTTPS active ».

STATE FRAMES (separate requests)
a) Pressure 1,8 kPa: needle in the amber-red zone, strip becomes amber « Appui insuffisant, repositionner le capteur », start button disabled in slate with the text « S’active à partir de 2,5 kPa ».
b) Pressure 10,2 kPa: strip red « Risque de compression de la FAV. Relâchez la pression. » plus a red pill « Acquisition bloquée ».
c) Acquisition paused at 14,0 s because pressure was lost: trace frozen, amber strip « Appui perdu. Repositionnez le capteur (tentative 1 sur 3). ».
d) Result, quality passed, normal: replace card 2 with a result card: chip « Mesure correcte », then Qualité (durée propre 22,9 s sur 25,0 s, artéfacts 8,2 %, appui moyen 4,6 kPa), Signal (RMS 0,142 g, crête à crête 0,38 g, fréquence dominante 68 Hz), Comparaison à la baseline (référence 0,145 g, mesure 0,142 g, écart 0,2). Buttons « Mesure suivante » (primary) and « Voir le dossier ».
e) Result unusual: same card with amber pill « Évolution inhabituelle », RMS 0,089 g, fréquence 184 Hz, écart 3,8, seuil 3,4, one sentence citing the numbers.
f) Result building baseline: neutral pill « Référence 2/3 », text « Cette mesure sert à construire la baseline du patient. Aucune comparaison avant 3 mesures valides. ».
g) Rejected: red pill « Mesure à refaire », « Durée propre 9,8 s, minimum requis 12 s. Cause : mouvement du bras. » button « Recommencer la mesure ».
h) Uploading: « Analyse du signal en cours… » with skeleton placeholders. i) Offline: amber strip « Connexion perdue. La mesure est enregistrée sur cette tablette. En attente : 3. » with « Réessayer l’envoi ».
j) Battery 17 %: amber banner « Batterie à 17 %. Rechargez avant le prochain patient. » k) Battery 12 %: red banner, capture blocked « Batterie à 12 %. Rechargez l’appareil pour continuer. » l) Device not found with « Réessayer ». m) Unknown ID: confirmation « Ce code n’a pas d’historique. Créer un nouvel historique pour PT-CAS-9277 ? ».
```

---

## Screen 02: `/patients/[idPseudo]` Nephrologist longitudinal insights

```text
[Shared block]

1440×900. Page « Analyse longitudinale de la FAV » for PT-CAS-8841. This is the hero screen: follow the reference 12-column grid: left rail 2 cols, center 6 cols, right 4 cols.

LEFT RAIL: logo, role badge « Néphrologue », nav « Acquisition », « Patients » (ACTIVE indigo pill), « Banc d’essai », « Flotte DSFAV ». Bottom: device card « DSFAV-UNIT-01 · 86 % » and the emerald « Protocole standardisé » card.

CENTER, CARD A (anatomy): breadcrumb « Patients / PT-CAS-8841 » in label color. Title « Analyse longitudinale de la FAV ». Top right amber pill with triangle icon « Évolution inhabituelle ». Inside, a 12-col row: left 4 cols two stacked wells: (1) label « Écart à la baseline », value « +3,8 σ » in 24px mono amber-text, caption « Seuil d’alerte 3,4 σ · 2 séances de suite »; (2) label « Capteurs », value « ADXL355 » mono, caption in emerald « + LIS2DW12 anti-artéfact ». Right 8 cols: a #F8FAFC well (min-height 270px) with a clean anatomical vector of a left forearm lying horizontally: soft slate outline (#94A3B8) with a light slate fill, a teal radial artery line, an indigo cephalic vein line looping at the anastomosis, and over the juxta-anastomotic segment a soft amber glow ring with a solid amber dot. TWO callout pins with leader lines to white label chips: Pin 1 at the anastomosis « Zone anastomotique · pic 68 → 184 Hz (STFT) » ; Pin 2 at the vein « Énergie RMS −38 % sur 4 séances ». Under the map, a row: left caption « Point de mesure : zone anastomotique », right an emerald mono chip « Appui 4,6 kPa · aucune compression ».

CENTER, CARD B (baseline bars): title « Comparaison à la baseline personnelle du patient », subtitle « Suivi individuel, détection de dérive énergétique et fréquentielle », right chip « Durée 25,0 s ». Two horizontal bars on 12px rounded tracks. Bar 1 « Baseline patient (verrouillée le 14/05/2026) » slate fill at 72%, value right « 0,145 g · 68 Hz ». Bar 2 « Mesure du jour, séance 42 » fill from emerald to amber at 44%, value right in amber-text « 0,089 g (−38 %) · 184 Hz ». Below, a compact line chart « Historique des 8 dernières séances » with RMS on the Y axis (g), dates on X, a light baseline band, a dashed threshold line, straight segments between sessions, the last point highlighted, and a link « Afficher les données ».

RIGHT COLUMN, CARD C (profile): small indigo-tinted rounded square with « ID », « Patient pseudonymisé », « PT-CAS-8841 » mono, « FAV radio-céphalique gauche »; right side « Néphrologue référent · Dr S.E.M. » and in emerald « 42 mesures suivies ».
CARD D (2×2 vital cards, each with label, mono value, delta, 8-point sparkline with dashed baseline): « Énergie RMS » 0,089 g amber ↓ −38 % vs baseline ; « Pic spectral FFT » 184 Hz indigo « Bande 100 à 350 Hz » ; « Pression d’appui » 4,6 kPa emerald « Reproductible » ; « Artéfacts bras » 8,2 % violet « Filtrés via LIS2DW12 ». Optionally a thin STFT mini heatmap strip below the grid labeled « Spectrogramme STFT, 0 à 500 Hz ».
CARD E (Signal Explainer): stethoscope icon + « Synthèse objective du signal ». A well with two bullets: « Glissement fréquentiel : composante haute fréquence à 184 Hz, contre 68 Hz en baseline. » and « Amortissement énergétique : RMS de 0,145 g à 0,089 g malgré une pression de pose reproductible (4,6 kPa). » Full-width indigo button « Documenter une orientation vers un examen écho-Doppler », helper text « Enregistre votre intention. Aucune demande d’examen n’est envoyée. ». Divider, then shield icon + the disclaimer. Under it a short « Notes » row: « Dr S.E.M., 02/11 09:14 : à revoir à la prochaine séance » and a field « Ajouter une note ».

STATE FRAMES
a) Baseline building « Référence 1/3 »: pill neutral, bars show only today’s value, explainer says « Les comparaisons commencent après 3 mesures valides. » no threshold.
b) No history: map shown without glow, text « Aucun historique. Réalisez une première mesure pour démarrer la baseline. » c) « À confirmer »: amber-light pill, text « Première séance au-dessus du seuil. À confirmer à la prochaine séance. »
d) Stable: emerald pill « Mesure stable par rapport à la baseline personnelle », bar 2 emerald only.
e) Loading skeletons. f) Error card with « Réessayer ». g) Data-table drawer open. h) Re-baseline confirmation modal with required reason and « La baseline actuelle sera archivée, pas supprimée. »
```

---

## Screen 03: `/dashboard` Ward triage

```text
[Shared block]

1440×900. Page « Triage de la vacation ». Same rail (Néphrologue, « Tableau de bord » ACTIVE).

HEADER CARD: title « Triage de la vacation », subtitle « mardi 3 novembre 2026 · matin · Centre d’hémodialyse Casablanca ». Right: sync chip « Dernière synchronisation il y a 12 s » with refresh icon, filter dropdowns « Statut », « Appareil », « Opérateur ».
KPI ROW of 4 white cards (vary content, not just numbers): « Mesures réalisées » 68 with a thin progress bar toward 72 prévues ; « Évolutions inhabituelles » 3 with an amber pill and three tiny mono codes ; « Mesures à refaire » 2 with red pill ; « Appareils en ligne » 3 / 4 with four tiny battery ticks.
MAIN LEFT (8 cols) white card « Patients de la vacation »: sortable table. Columns: Patient (mono), Heure, Qualité (pill), Écart (value + tiny bar vs threshold 3,4), Appareil, Opérateur (initials), Action. Rows grouped under collapsible headings « À examiner (3) », « Mesure à refaire (2) », « Stable (63) » collapsed. Use fixture rows; PT-CAS-8841 amber « Évolution inhabituelle » écart 3,8 with button « Voir le dossier ».
MAIN RIGHT (4 cols): card « Alertes à traiter » grouped: « À revoir », « Mesure à refaire », « Synchronisation en attente » ; below it a card « Appareils » listing 4 units with battery bars (UNIT-04 12 % with red « Bloquée sous 15 % ») and « File hors ligne : 5 sessions ». Clicking a row opens a detail card replacing « Alertes » : écart 3,8 vs 3,4, RMS −38 %, fréquence 68 → 184 Hz, artéfacts 8,2 %, appui 4,6 kPa, raison de la porte qualité, buttons « Voir le dossier » (nephrologist) or « Relancer une mesure » (nurse).

STATES: a) loading skeleton; b) empty « Aucune mesure aujourd’hui. Les patients apparaissent ici dès qu’une mesure est enregistrée. » ; c) empty alerts « Aucune alerte à examiner. » ; d) error « Le tableau n’a pas pu être chargé. Dernières données : 07:52. » « Réessayer » ; e) nurse variant without review actions; f) filters active with removable chips.
```

---

## Screen 04: `/patients` Patient list

```text
[Shared block]

1440×900. Rail with « Patients » ACTIVE. Header card: title « Patients », search field « Rechercher un code (PT-CAS-…) », filters « Baseline », « Statut », « Fistule ». One white table card: Patient (mono), Fistule, Séances, Baseline (« Active » or « 2/3 » with three small dots), Dernière mesure, Statut (pill), sparkline of last 8 RMS values, link « Ouvrir le dossier ». Six fixture rows. Footer note with shield icon: « Seuls des codes pseudonymisés sont affichés. La correspondance avec l’identité reste dans le dossier de l’établissement. » States: empty filter result, empty clinic « Un patient est créé à sa première mesure. », loading, error.
```

---

## Screen 05: `/training-bench` Intern phantom bench

```text
[Shared block]

1440×900. Rail with « Banc d’essai » ACTIVE, role « Interne ». Header card: indigo rounded-square slider icon, title « Banc d’essai hémodynamique : formation des internes », subtitle « Pompe péristaltique + tube silicone + rétrécissement contrôlé », right pill « Simulation sur banc, pas de donnée patient » and indigo-tint pill « Interne M.B. · Banc n°02 ». Under the header a 3-step indicator: « 1. Configurer le banc », « 2. Décrire la palpation », « 3. Comparer les signaux ».
GRID 4 / 8.
LEFT CARD (4 cols) « 1. Réglage du banc »: pump flow slider 200 to 800 mL/min at 450 with mono value in indigo ; label « Rétrécissement contrôlé » with four segmented buttons « 0 % », « 30 % », « 50 % » (selected indigo), « 75 % » ; a small technical line drawing of a silicone tube with a clamp narrowing it and a flow arrow ; below, a well « 2. Votre sensation palpatoire » with five radio rows: « Thrill continu doux », « Léger frémissement systolique », « Renforcement systolique rugueux » (selected), « Thrill très faible », « Hyperpulsatile », an intensity stepper 1 to 5 (4) and a note field. Button « Valider mon observation ».
RIGHT CARD (8 cols) « 3. Comparaison palpation et mesure objective »: top right concordance pill emerald « Concordance 92 % · indicateur pédagogique ». Left half well « Votre observation » (locked, read-only). Right half well « Mesure objective ADXL355 »: waveform, FFT curve with a marker « 178 Hz », STFT heatmap with color bar, three mono readouts « RMS 0,094 g », « Pic FFT 178 Hz », « Rapport HF/BF 1,42 ». Under them an indigo-tinted well « Explication hémodynamique » : « Avec un rétrécissement de 50 % et un débit de 450 mL/min, la vitesse du jet augmente (effet Venturi) et l’énergie se déplace vers la bande 100 à 350 Hz, pic à 178 Hz. Interprétation pédagogique, pas un diagnostic. » plus the breakdown « Catégorie 55/60 · Intensité 22/25 · Note 15/15 » and buttons « Enregistrer la séance » (primary), « Recommencer », « Exporter la fiche ».

STATES: a) step 1 only; b) step 2 blind: right card shows « Les signaux sont masqués jusqu’à la validation de votre observation. » with button disabled and reason « Choisissez une sensation et une intensité » ; c) reveal (above); d) capture rejected « Mesure inutilisable : mouvement trop important. Recommencez la capture. » ; e) low concordance 38 % amber « Écart important entre votre sensation et la mesure. Refaites la palpation puis la mesure. » ; f) history drawer; g) 75 % setting with the 75 % values from the fixture.
No confetti, stars, badges or game wording.
```

---

## Screen 06: `/devices` Fleet and sync

```text
[Shared block]

1440×900. Rail with « Flotte DSFAV » ACTIVE. Header card: title « Flotte DSFAV et synchronisation », subtitle « Cohérence entre appareils du centre · API HTTPS », primary indigo button « Forcer la synchronisation » (admin).
KPI ROW (4 white cards, each with a different micro-visual): « Appareils connectés » 3 / 4 with four small dots ; « Autonomie moyenne » 24 mesures par charge, caption « Cible ≥ 20 par jour » with a thin bar ; « Sessions en attente » 5 with amber pill ; « Coût amorti par mesure » 0,65 DH, caption « Cible 0,50 à 1,00 DH » in emerald.
TABLE CARD: columns Appareil (mono), Adresse MAC (partielle, mono), État (pill: « En ligne », « Synchronisation en cours », « En attente hors ligne », « Échec de synchronisation »), Dernier contact, Batterie (value + bar; UNIT-04 « 12 % · bloquée sous 15 % » red-text), Écart de gain (value vs tolérance 3 %; UNIT-04 +3,9 % amber « Hors tolérance »), File locale, menu d’actions. Fixture rows.
RIGHT FEED (below or right): « Continuité du patient » timeline: PT-CAS-8841 · 28/10 mesuré par UNIT-03 · 02/11 mesuré par UNIT-01 · « baseline rapprochée automatiquement ».
Selecting a row opens an inline detail card with audit history and « Réessayer », « Exporter la session », and for admins « Lancer la calibration ».

STATES: a) failed sync « Échec de l’envoi de 3 sessions. Elles restent sur l’appareil et ne sont pas perdues. » with « Réessayer » ; b) buffer full « Mémoire pleine (8/8). Synchronisez avant la prochaine mesure. » ; c) calibration running with progress and « Annuler » ; d) calibration failed with « Revenir au réglage précédent » ; e) nurse view with action buttons absent and « Réservé à l’administration » ; f) loading ; g) empty.
```

---

## Screen 07: `/login`

```text
[Shared block]

1440×900. Canvas #F3F6F8, one centered white two-column card (width 980px, 20px radius). Left column (tinted #F8FAFC): emerald logo, « DSFAV », title « Surveillance objective de la FAV », three steps with small indigo numbered circles: « Mesurer en 25 secondes », « Vérifier la qualité du signal », « Suivre l’évolution du patient » ; a decorative but quiet forearm vector with one emerald dot (no glow clutter) ; the sentence « Aucune donnée nominative n’est enregistrée. » and the disclaimer. Right column: « Connexion », fields « Identifiant ou e-mail de la clinique » and « Mot de passe » with « Afficher », indigo button « Se connecter », divider, secondary « Ouvrir le mode démonstration », mono footer « Centre d’hémodialyse Casablanca · environnement de démonstration ».
STATES: loading « Connexion en cours… » ; wrong credentials « Identifiant ou mot de passe incorrect. Vérifiez et réessayez. » ; network down amber « Impossible de joindre le serveur de la clinique. Aucun accès n’a été accordé. » « Réessayer » ; session expired banner « Votre session a expiré après 15 minutes d’inactivité. » ; demo role picker with four rows (Infirmier → Acquisition, Néphrologue → Tableau de bord, Interne → Banc d’essai, Administrateur → Flotte) and button « Continuer en tant que Néphrologue ».
```

---

## Screen 08: `/settings/clinical`

```text
[Shared block]

1440×900. Rail with « Paramètres » ACTIVE. Layout: inner settings nav card (200px: « Acquisition », « Porte qualité », « Traitement du signal », « Baseline et alertes », « Politique des appareils », « Journal d’audit »), center form card, right card « Version active v7 » (auteur Dr S.E.M., 28/10/2026 14:05, statut Active) with a « Changements » diff list (before → after in mono).
Form rows: label, input with unit, « Plage autorisée », « Valeur recommandée », one-line rationale. Baseline et alertes: « Seuil d’écart » 3,4 (plage 2,0 à 5,0) with helper « Environ 1 % de fausses alertes sur des séances normales », « Séances consécutives requises » 2, « Séances de baseline » 3 (verrouillé). Porte qualité: appui recommandé 3,0 à 8,5 kPa, toléré 2,5 à 9,0, artéfact 0,08 g RMS, durée propre minimale 12 s.
Buttons: « Enregistrer comme brouillon », « Soumettre pour validation », « Publier la configuration » (enabled only after another reviewer approved), link « Restaurer la version précédente ». Safety line: « Modifier un seuil ne pose pas de diagnostic. Chaque changement est versionné et audité. »
STATES: invalid value « 7,0 est hors plage (2,0 à 5,0). Impossible d’enregistrer. » ; waiting review ; publish modal with diff, required « Motif de la modification », checkbox « J’ai relu les changements » ; restore confirmation ; read-only admin view « Seul un néphrologue peut publier une configuration clinique » ; audit log table.
```

---

## Asset prompts

```text
A) Forearm anatomy vector (for capture, patient detail, login): flat clean medical UI vector, left forearm and hand lying horizontally, soft slate outline #94A3B8 with a light slate fill, radial artery in teal #0D9488 (5px stroke, rounded), cephalic vein in indigo #4F46E5 (6px) looping at the anastomosis, a soft glowing ring at the anastomosis in emerald or amber, white background, SVG-friendly, no skin tones, no photo.
B) Bench diagram: technical line drawing of pump block, silicone tube with adjustable clamp narrowing it, flow arrow, labels « Pompe », « Tube silicone », « Pince de rétrécissement ». Same slate/indigo palette.
C) Documentation render only: compact matte-white handheld medical sensor on a silicone forearm model, subtle emerald LED ring, ghost cutaway showing ESP32-C3, ADXL355 at the contact pad and LIS2DW12 in the shell, clean white studio background.
```

---

## Review checklist

- [ ] Looks like the reference: alabaster canvas, 20px white cards, indigo pill nav, emerald/amber states.
- [ ] Anatomy map with callout pins on the patient screen; sparkline vital cards; baseline bars; Signal Explainer.
- [ ] Numbers match `DSFAV_FIXTURE.md`; pressure zones match the canonical spec.
- [ ] No alert while baseline is building. Exact disclaimer visible. No diagnosis words.
- [ ] Every status has icon + text. Charts have axes, units and a data link.
- [ ] Disabled buttons show why. State frames exist for the screen.
