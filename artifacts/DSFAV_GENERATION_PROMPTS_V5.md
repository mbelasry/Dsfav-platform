# DSFAV: UI Generation Prompts v5 ("Soft Bento", Medicare + Medkit look)

What changed from v4: v4 got the content right but produced a dense technical form (borders everywhere, mono numbers, gridded oscilloscope, four readouts per row). v5 keeps every number, state and rule, and moves the look to the two target references in [`design-references/`](./design-references/): airy borderless cards, big light numerals, icon chips, pill and hatched bar charts, teal pill navigation, calendar and timeline, one dark feature card, 3D anatomy with callouts.

How to use
1. Paste the **Shared block**, then **one** screen prompt. One screen per request.
2. If your tool accepts reference images, attach `design-references/01-target-medicare-teal-bento.png` and `02-target-medkit-soft-pills.png` and say « match this visual style, not this content ».
3. Then generate the screen's **state frames** as separate requests with the same Shared block.
4. Numbers: [`DSFAV_FIXTURE.md`](./DSFAV_FIXTURE.md). Rules: [`../pre-dev/09-canonical-spec.md`](../pre-dev/09-canonical-spec.md). Tokens: [`DSFAV_DESIGN.md`](./DSFAV_DESIGN.md).

---

## Shared block

```text
Design one screen of DSFAV, a web app for hemodialysis centers that records a 25-second vibration measurement ("thrill") of a patient's arteriovenous fistula (FAV) and compares it with that same patient's own history. Decision support only. All interface text in French. Patients appear only as pseudonyms like PT-CAS-8841.

LOOK, follow exactly: a calm, premium, consumer-grade health dashboard in the style of modern Dribbble healthcare apps (Medicare / Medkit). Very airy. Page canvas soft grey #F2F3F7. Content sits on WHITE CARDS WITH 28px RADIUS AND NO BORDER, almost no shadow; separation comes from 20px gaps of canvas. Inside cards, small tiles are #F5F6FA with 20px radius. Each card does ONE job: one big number or one chart, with at most three small facts.
Typography: Manrope (or Inter), one family. Page title 40px two-tone: first words near-black #16192C, the rest soft grey #8A8FA3 (example « Acquisition du thrill » with « du thrill » in grey). Measured values are BIG and LIGHT: 40-48px, weight 500, proportional font with tabular figures, the unit small and grey right after (« 4,8 kPa », « 0,142 g », « 68 Hz »). No monospace numbers. Decimal comma.
Color in small doses: deep teal #2B7A6F is the brand (active nav pill, primary pill buttons, the thrill waveform), mustard #F4C752 is the second data color, periwinkle #6F6CF2 is the third (arm-motion trace, artifact zones), cyan #3CC4E4 for small accents. States: normal green #23A26D (text #146C47 on #E7F6EF), warning amber #E9A621 (text #7A5200 on #FDF3DD), critical coral #E5484D (text #A8272C on #FDECEC), artifact periwinkle (text #4B47C9 on #EEEDFE).
Components: metric cards start with a 44px circular icon chip in a soft tint with a colored line icon; status pills are fully rounded, tinted, icon + word, no border; buttons are pills (primary filled teal with white text, secondary white); round 40px icon buttons; a dark round arrow button. Charts use FULLY ROUNDED PILL BARS: reference/baseline bars filled with a fine diagonal hatch, the current bar solid, the value written above the selected bar, a dotted average or threshold line with a small dark label chip. Progress and gauges are thick 14px pill bars with the remainder hatched light grey. Waveforms are smooth anti-aliased lines inside a soft #F5F6FA tile, no heavy grid, only a dotted zero line and light time ticks.
Sidebar (248px, like the Medicare reference): light panel #F7F8FA, logo (teal rounded square with a white pulse icon + « DSFAV »), a search pill « Rechercher » with ⌘K, group label « Menu », nav items with 20px line icons, the ACTIVE item is a filled teal pill with white text and a chevron on the right, group label « Autres », and at the bottom a user card: initials avatar in a tinted circle, name, role, chevron.
At most ONE dark feature card per screen: navy #141B34, 28px radius, white text, a soft glossy 3D ribbon shaped like a pulse wave in teal-to-periwinkle gradient in its lower-right corner, a round cyan arrow button.

RULES: status = icon + word + tint, never color alone. Charts have units (s, g, Hz, kPa) and a legend. Disabled buttons show the reason in text. Interpretation cites the numbers behind it. Never write "diagnostic", "sténose confirmée", "thrombose" or "danger"; a flagged patient is « Évolution inhabituelle ». On every screen that shows a measurement, a quiet static line with a shield icon: « Aide à la décision uniquement : la décision d’un examen écho-Doppler reste médicale. »

NEVER: borders around cards, monospace values, dense rows of four readouts, oscilloscope grids, dark full-page theme, neon, face photos or avatars with faces (use initials), emoji, patient names, English text, lorem ipsum, "upgrade / pro plan" or marketing cards, an AI score without the evidence beside it.
```

---

## Screen 01: `/capture` Nurse live capture

```text
[Shared block]

1440×900 desktop (also generate a 1024×768 tablet landscape version as a second request: sidebar collapsed to 80px icons, 48px touch targets). Role: Infirmier, standing at the dialysis chair.

SIDEBAR: Menu: « Acquisition » (ACTIVE teal pill), « Tableau de bord », « Patients ». Autres: « Banc d’essai », « Flotte DSFAV ». User card « IN · Infirmière N. · Infirmier ».

TOP BAR: two-tone title « Acquisition du thrill » (« du thrill » grey) with subtitle « Mesure de 25 s, sans comprimer la FAV ». Right: a white pill selector « PT-CAS-8841 ˅ » (code in mono 14px) with a small teal dot, a white pill « FAV radio-céphalique gauche », round icon buttons (bell, settings).

ROW 1 (three cards, 4 + 4 + 4):
- Card « Appui sur la FAV »: icon chip (gauge, green tint). Big value « 4,8 kPa ». A 14px pill gauge 0 to 12 kPa split in five soft zones (Insuffisant < 2,5 · Toléré · Recommandé 3,0 à 8,5 widest green · Toléré · Risque de compression > 9,0) with a white round knob ringed in teal at 4,8. Under it a green pill with check « Appui correct · prêt ».
- Card « Appareil » as the DARK feature card: « DSFAV-UNIT-01 » mono, « Synchronisé » with a cyan wifi icon, big « 86 % » with a thick pill battery bar, caption « environ 24 mesures », 3D pulse ribbon in the corner, round cyan arrow button.
- Card « Protocole » (mustard tint background #FDF6DF, no border): icon chip hand, three short lines with small check icons: « Contact cutané seul », « 20 à 30 secondes », « Boîtier désinfecté ».

ROW 2 (one wide card 8 + one card 4):
- Card « Signal en direct » (8 cols): top-left legend dots « Thrill · ADXL355 » teal and « Mouvement du bras · LIS2DW12 » periwinkle; top-right a huge timer « 18,4 s » with grey « / 25,0 s » and a thin teal pill progress bar. Inside a soft #F5F6FA tile: the teal thrill trace (pulsatile, visible systolic envelope) above a nearly flat periwinkle trace with one burst; between 10 s and 12 s a rounded hatched periwinkle band across both traces with a white pill « Artéfact écarté · 2,0 s ». Light time ticks 0 · 5 · 10 · 15 · 20 · 25 s. Bottom-right of the card: secondary pill « Recommencer » and primary teal pill « Arrêter l’acquisition ».
- Card « Qualité en cours » (4 cols): three stacked metric tiles each with icon chip, label and big value: « Durée propre 16,4 s » with a pill bar showing the 12 s minimum mark, « RMS 0,142 g », « Fréquence dominante 68 Hz ». A small periwinkle pill « Artéfacts 4,1 % ».

FOOTER LINE (quiet, inside the canvas): shield icon + disclaimer on the left, green wifi « Synchronisation sécurisée » on the right.

STATE FRAMES
a) Pressure 1,8 kPa: knob in the coral zone, pill coral « Appui insuffisant · repositionnez le capteur », the start pill greyed with the text « S’active à partir de 2,5 kPa ».
b) Pressure 10,2 kPa: knob in the coral zone at right, pill « Risque de compression · relâchez la pression », coral pill « Acquisition bloquée ».
c) Paused at 14,0 s, pressure lost: traces frozen and dimmed, amber pill « Appui perdu · tentative 1 sur 3 ».
d) Result normal: row 2 becomes a result card: green pill « Mesure correcte », three big metrics « RMS 0,142 g », « Fréquence 68 Hz », « Écart 0,2 », a small pill-bar chart baseline (hatched) vs today (solid green) for RMS, quality line « Durée propre 22,9 s · artéfacts 8,2 % · appui moyen 4,6 kPa », pills « Mesure suivante » (primary) and « Voir le dossier ».
e) Result unusual: amber pill « Évolution inhabituelle », big « Écart 3,8 » with dotted threshold chip « Seuil 3,4 », RMS 0,089 g (−38 %), fréquence 184 Hz, one sentence citing the numbers.
f) Result building baseline: neutral pill « Référence 2/3 » with three dots (two filled), text « Cette mesure construit la baseline du patient. Aucune comparaison avant 3 mesures valides. ».
g) Rejected: coral pill « Mesure à refaire », « Durée propre 9,8 s, minimum 12 s. Cause : mouvement du bras. », primary pill « Recommencer la mesure ».
h) Uploading: « Analyse du signal en cours… » with soft shimmer skeleton tiles.
i) Offline: amber card « Connexion perdue · mesure gardée sur cette tablette · en attente : 3 » with pill « Réessayer l’envoi ».
j) Battery 17 %: amber pill banner on the device card « Rechargez avant le prochain patient ».
k) Battery 12 %: coral banner, capture blocked « Rechargez l’appareil pour continuer ».
l) Device not found: empty card with a soft illustration of the handheld device and pill « Réessayer ».
m) Unknown ID: centered white modal « Ce code n’a pas d’historique. Créer un nouvel historique pour PT-CAS-9277 ? » with pills « Créer » and « Annuler ».
```

---

## Screen 02: `/patients/[idPseudo]` Nephrologist longitudinal insights

```text
[Shared block]

1440×900. This is the hero screen, closest to the Medicare « Diagnosis History » layout.

SIDEBAR: Menu: « Tableau de bord », « Patients » (ACTIVE teal pill), « Acquisition ». Autres: « Banc d’essai », « Flotte DSFAV », « Paramètres ». User card « SM · Dr S.E.M. · Néphrologue ».

TOP BAR: two-tone title « Suivi de la FAV » (« de la FAV » grey), subtitle « PT-CAS-8841 · FAV radio-céphalique gauche · 42 séances ». Right: amber pill « Évolution inhabituelle », white pill « 8 dernières séances ˅ », teal pill « Exporter ˅ ».

ROW 1:
- LEFT BIG CARD (8 cols) « Carte de la fistule »: a clean semi-realistic 3D render of a left forearm and hand lying horizontally on white, skin rendered as a neutral matte medical model (no real person), the radial artery in soft red and the cephalic vein in soft blue visible under a translucent surface, the anastomosis near the wrist with a soft amber glow; a pale ellipse shadow under it; « − » and « + » round zoom buttons. Three thin colored leader lines end in small white chips with colored text: « Zone anastomotique · 68 → 184 Hz » (amber), « Énergie RMS · −38 % » (coral), « Appui · 4,6 kPa · sans compression » (green). Top-right of the card a small round icon button (move).
- RIGHT COLUMN (4 cols), two cards stacked:
  · « Écart à la baseline »: icon chip, huge « 3,8 » with grey « σ », dotted chip « Seuil 3,4 », caption « 2 séances de suite au-dessus », amber pill « Évolution inhabituelle ».
  · The DARK feature card « Synthèse du signal »: two short bullets « Pic de fréquence 68 → 184 Hz » and « RMS 0,145 → 0,089 g avec un appui reproductible (4,6 kPa) », full-width cyan-outlined pill « Documenter une orientation écho-Doppler », helper « Enregistre votre intention, aucune demande n’est envoyée. », 3D pulse ribbon in the corner.

ROW 2:
- Card (5 cols) « RMS par séance »: legend dots « Baseline » (hatched grey) and « Séance » (teal); right a teal pill « Mois ˅ ». Pill-bar chart, 8 sessions with dates on X: baseline-range bars hatched, session bars solid, the last bar amber with « 0,089 » above it, a dotted line with dark chip « Baseline 0,145 g ». Link « Afficher les données ».
- Card (4 cols) 2×2 metric tiles each with icon chip, label, big value, delta and a tiny 8-bar pill sparkline: « Énergie RMS 0,089 g ↓ −38 % » coral, « Pic spectral 184 Hz » amber « bande 100 à 350 Hz », « Appui 4,6 kPa » green « reproductible », « Artéfacts 8,2 % » periwinkle « filtrés ».
- Card (3 cols) « Séances »: a compact month calendar « Novembre 2026 » with today in a teal circle and colored dots under session days, then a short vertical timeline « 02/11 Évolution inhabituelle » amber ring, « 30/10 À confirmer » mustard ring, « 28/10 Mesure correcte » green ring, « 26/10 Mesure correcte » green ring.

FOOTER LINE: disclaimer with shield icon. Under row 2 a slim notes card: « Dr S.E.M., 02/11 09:14 : à revoir à la prochaine séance » and a pill input « Ajouter une note ».

STATE FRAMES
a) Baseline building « Référence 1/3 »: neutral pill with three dots, the deviation card shows « Comparaison après 3 mesures valides », chart shows only session bars, no threshold line.
b) No history: forearm without glow or callouts, card « Aucun historique · réalisez une première mesure pour démarrer la baseline ».
c) To confirm: mustard pill « À confirmer à la prochaine séance », deviation 3,6 above threshold once.
d) Stable: green pill « Mesure stable », last bar green, deviation 0,6.
e) Loading: soft shimmer skeletons in the same card shapes.
f) Error: card « Données indisponibles » with pill « Réessayer ».
g) Data drawer open from the right with a clean table of the 8 sessions.
h) Re-baseline modal: required reason field, text « La baseline actuelle sera archivée, pas supprimée. », pills « Confirmer » and « Annuler ».
```

---

## Screen 03: `/dashboard` Ward triage

```text
[Shared block]

1440×900. Closest to the Medicare « Welcome back » dashboard.

SIDEBAR: Menu: « Tableau de bord » (ACTIVE), « Patients », « Acquisition ». Autres: « Banc d’essai », « Flotte DSFAV », « Paramètres ». User card « SM · Dr S.E.M. · Néphrologue ».

TOP BAR: two-tone title « Bonjour, Dr S.E.M. » with grey subtitle « Vacation du mardi 3 novembre · matin ». Right: round settings and bell buttons, white pill « Aujourd’hui ˅ », teal pill « Exporter ˅ ».

ROW 1 (three quick-action cards like Medicare, each a white card with a round tinted icon and two-line label): « Voir les 3 évolutions inhabituelles » (amber icon), « Relancer 2 mesures à refaire » (coral icon), « Synchroniser 5 sessions en attente » (periwinkle icon). To the right, the calendar card (spans rows 1 and 2, 4 cols): « Novembre 2026 » month view, today circled teal, dots under days with sessions, legend « Mesures » teal and « À revoir » mustard; under it « Chronologie de la vacation » timeline with ring nodes: « 07:40 PT-CAS-8841 · Évolution inhabituelle » amber, « 07:52 PT-CAS-6620 · Mesure à refaire » coral, « 08:05 PT-CAS-1203 · Mesure correcte » green, « 08:20 PT-CAS-4471 · Référence 2/3 » grey, each with initials of the operator.

ROW 2 (8 cols) card « Mesures de la semaine »: legend dots « Mesures réalisées » teal and « À revoir » mustard, teal pill « Semaine ˅ ». Paired pill bars per day (lun to sam), values above bars, like the Medicare medicine-dose chart. Small summary at top-left: big « 68 » « / 72 prévues ».

ROW 3 (8 cols) card « Patients à examiner », a clean table without vertical lines: Patient (initials circle + code mono), Heure, Statut (pill), Écart (value + small pill bar vs 3,4), Appareil, Action (« Voir le dossier » text link). Rows from the fixture, PT-CAS-8841 first with amber pill and 3,8.

FOOTER LINE: disclaimer.

STATE FRAMES
a) Loading skeletons in the same shapes.
b) Empty day: friendly empty card « Aucune mesure aujourd’hui. Les patients apparaissent ici dès la première mesure. »
c) No alerts: the quick-action cards show « Aucune évolution à examiner » with a green check.
d) Error: « Le tableau n’a pas pu être chargé · dernières données 07:52 » with pill « Réessayer ».
e) Nurse variant: greeting « Bonjour, Infirmière N. », quick actions « Nouvelle mesure », « Mesures à refaire », no review actions.
f) Filters active: removable pill chips « Statut : à revoir ✕ », « Appareil : UNIT-01 ✕ ».
```

---

## Screen 04: `/patients` Patient list

```text
[Shared block]

1440×900. Sidebar with « Patients » ACTIVE. Two-tone title « Patients suivis » (« suivis » grey), subtitle « 6 codes pseudonymisés ». Right: a wide search pill « Rechercher un code (PT-CAS-…) » with ⌘K, filter pills « Baseline ˅ », « Statut ˅ », « Fistule ˅ ».
ROW 1: three small metric cards with icon chips: « Baselines actives 4 », « En construction 2 » with three-dot indicator, « À revoir 1 » amber.
ROW 2: one large white card with a clean airy table (row height 64px, hairline dividers only): Patient (initials circle + mono code), Fistule, Séances, Baseline (« Active » green pill or « 2/3 » with dots), Dernière mesure, Statut (pill), « RMS 8 séances » as a tiny pill-bar sparkline, and a round arrow button to open. Six fixture rows.
Quiet footer line with shield: « Seuls des codes pseudonymisés sont affichés. La correspondance avec l’identité reste dans le dossier de l’établissement. »

STATE FRAMES
a) Empty search result: « Aucun code ne correspond » with pill « Effacer la recherche ».
b) Empty clinic: « Un patient est créé à sa première mesure. » with pill « Aller à l’acquisition ».
c) Loading skeleton rows.
d) Error with pill « Réessayer ».
```

---

## Screen 05: `/training-bench` Intern phantom bench

```text
[Shared block]

1440×900. Sidebar with « Banc d’essai » ACTIVE, user card « MB · Interne M.B. · Interne ». Two-tone title « Banc d’essai » with grey « hémodynamique », subtitle « Pompe péristaltique · tube silicone · rétrécissement contrôlé ». Right: periwinkle pill « Simulation sur banc · pas de donnée patient », white pill « Banc n°02 ».
Under the title, a pill stepper with three steps: « 1 Configurer » (done, teal check), « 2 Décrire la palpation » (done), « 3 Comparer » (active teal).

ROW 1:
- Card (4 cols) « Réglage du banc »: big « 450 mL/min » with a thick pill slider 200 to 800; a pill segmented control « 0 % · 30 % · 50 % · 75 % » with 50 % selected teal; a clean soft 3D illustration of a silicone tube with a clamp narrowing it and a flow arrow, on white.
- Card (4 cols) « Votre palpation » (locked): five pill options as a vertical list with « Renforcement systolique rugueux » selected (teal fill), intensity as five round dots (4 filled), the note in a soft tile, a small lock pill « Verrouillée ».
- DARK feature card (4 cols) « Concordance »: huge « 92 % » with a ring progress in cyan, caption « Indicateur pédagogique », breakdown chips « Catégorie 55/60 », « Intensité 22/25 », « Note 15/15 », 3D ribbon in the corner.

ROW 2:
- Card (8 cols) « Mesure objective »: smooth teal waveform tile, next to it a pill-bar spectrum (bands, the 100 to 350 Hz bars solid amber, others hatched) with « 178 Hz » above the peak. Three metric tiles: « RMS 0,094 g », « Pic 178 Hz », « Rapport HF/BF 1,42 ».
- Card (4 cols) « Pourquoi ce signal » in a mustard-tint tile: « Avec 50 % de rétrécissement et 450 mL/min, le jet accélère (effet Venturi) et l’énergie monte vers 100 à 350 Hz, pic à 178 Hz. Interprétation pédagogique, pas un diagnostic. » Pills « Enregistrer la séance » (primary), « Recommencer », « Exporter la fiche ».

STATE FRAMES
a) Step 1 only: rows 1 right cards replaced by a soft placeholder « Configurez le banc pour commencer ».
b) Step 2 blind: the objective card is blurred with a lock pill « Signaux masqués jusqu’à la validation de votre palpation », the validate pill disabled with « Choisissez une sensation et une intensité ».
c) Reveal: as above.
d) Capture rejected: coral pill « Mesure inutilisable · mouvement trop important » with « Recommencer la capture ».
e) Low concordance 38 %: amber ring and text « Écart important entre votre sensation et la mesure. Refaites la palpation puis la mesure. ».
f) History drawer with past sessions as a timeline.
g) 75 % setting with the 75 % values from the fixture.
No confetti, stars, trophies or game wording.
```

---

## Screen 06: `/devices` Fleet and sync

```text
[Shared block]

1440×900. Sidebar with « Flotte DSFAV » ACTIVE, user card « AD · Admin · Administrateur ». Two-tone title « Flotte DSFAV » with grey « et synchronisation ». Right: teal pill « Forcer la synchronisation », round refresh button.

ROW 1 (4 metric cards, each icon chip + big value + one caption + a different mini visual): « Connectés 3/4 » with four dots; « Autonomie 24 mesures » with a pill bar and caption « cible 20 par jour »; « En attente 5 sessions » amber pill; « Coût par mesure 0,65 DH » green caption « cible 0,50 à 1,00 DH ».
ROW 2:
- Card (8 cols) « Appareils »: airy table, rows 64px: Appareil (device glyph + mono serial), État (pill « En ligne », « Synchronisation », « Hors ligne », « Échec »), Dernier contact, Batterie (big % + thick pill bar; UNIT-04 « 12 % » coral with « bloquée sous 15 % »), Écart de gain (UNIT-04 « +3,9 % » amber « hors tolérance 3 % »), File locale, round « ⋯ » button.
- DARK feature card (4 cols) « DSFAV-UNIT-04 »: soft 3D render of the white handheld sensor with a teal LED ring, battery « 12 % » coral, « Calibration requise », cyan arrow button « Lancer la calibration ».
ROW 3 (12 cols) card « Continuité du patient »: horizontal timeline with ring nodes « 28/10 PT-CAS-8841 · UNIT-03 » → « 02/11 PT-CAS-8841 · UNIT-01 » → « baseline rapprochée automatiquement » green.

STATE FRAMES
a) Failed sync: coral card « Échec de l’envoi de 3 sessions. Elles restent sur l’appareil et ne sont pas perdues. » with pill « Réessayer ».
b) Buffer full: amber pill « Mémoire pleine 8/8 · synchronisez avant la prochaine mesure ».
c) Calibration running: dark card with a cyan ring progress and pill « Annuler ».
d) Calibration failed: pill « Revenir au réglage précédent ».
e) Nurse view: action pills hidden, quiet note « Réservé à l’administration ».
f) Loading skeleton.
g) Empty fleet: « Aucun appareil enregistré » with pill « Ajouter un appareil ».
```

---

## Screen 07: `/login`

```text
[Shared block]

1440×900. Canvas #F2F3F7. One centered white card 1040px wide, 28px radius, two columns.
Left column: the DARK feature panel (navy #141B34, 24px radius inside the card): logo, big white title « Surveillance objective de la FAV », three steps with small cyan numbered circles « Mesurer en 25 secondes », « Vérifier la qualité du signal », « Suivre l’évolution du patient », a large soft glossy 3D pulse-wave ribbon in teal-to-periwinkle at the bottom, small grey line « Aucune donnée nominative n’est enregistrée. ».
Right column: two-tone « Connexion » with grey « à DSFAV », pill inputs « Identifiant ou e-mail de la clinique » and « Mot de passe » with « Afficher », full-width teal pill « Se connecter », divider « ou », white pill « Ouvrir le mode démonstration », footer « Centre d’hémodialyse Casablanca · démonstration » and the disclaimer line.

STATE FRAMES
a) Loading: the teal pill shows a small spinner « Connexion en cours… ».
b) Wrong credentials: coral pill under the fields « Identifiant ou mot de passe incorrect. Vérifiez et réessayez. ».
c) Network down: amber card « Impossible de joindre le serveur de la clinique. Aucun accès n’a été accordé. » with « Réessayer ».
d) Session expired: amber pill banner « Votre session a expiré après 15 minutes d’inactivité. ».
e) Demo role picker: four large white option cards with icon chips (Infirmier → Acquisition, Néphrologue → Tableau de bord, Interne → Banc d’essai, Administrateur → Flotte), Néphrologue selected with a teal ring, pill « Continuer en tant que Néphrologue ».
```

---

## Screen 08: `/settings/clinical`

```text
[Shared block]

1440×900. Sidebar with « Paramètres » ACTIVE, user card « SM · Dr S.E.M. · Néphrologue ». Two-tone title « Paramètres » with grey « cliniques ». Right: version pill « Version active v7 », teal pill « Soumettre pour validation ».
LAYOUT: a vertical pill menu card (240px) « Acquisition », « Porte qualité », « Traitement du signal », « Baseline et alertes » (selected teal), « Appareils », « Journal d’audit »; center card form; right card « Changements ».
CENTER CARD « Baseline et alertes »: each setting is a soft tile with label, big value with unit, a pill slider showing the allowed range with the recommended value marked, and one-line rationale: « Seuil d’écart 3,4 » (plage 2,0 à 5,0, « environ 1 % de fausses alertes »), « Séances consécutives 2 », « Séances de baseline 3 » with a lock pill. A second group « Porte qualité »: « Appui recommandé 3,0 à 8,5 kPa », « Toléré 2,5 à 9,0 kPa », « Artéfact 0,08 g RMS », « Durée propre minimale 12 s ».
RIGHT CARD « Changements » : timeline of the diff « Seuil d’écart 3,0 → 3,4 » with author initials and time; buttons « Enregistrer comme brouillon », « Publier » (disabled with « Relecture par un autre néphrologue requise »), link « Restaurer la version précédente ». Quiet line: « Modifier un seuil ne pose pas de diagnostic. Chaque changement est versionné et audité. »

STATE FRAMES
a) Invalid value: the tile turns coral « 7,0 est hors plage (2,0 à 5,0). Impossible d’enregistrer. ».
b) Waiting review: mustard pill « En relecture · Dr A.B. ».
c) Publish modal: diff list, required « Motif de la modification », checkbox « J’ai relu les changements », pills « Publier » and « Annuler ».
d) Restore confirmation modal.
e) Admin read-only: tiles disabled, note « Seul un néphrologue peut publier une configuration clinique ».
f) Audit log: airy table with initials, action, before → after, date.
```

---

## Asset prompts

```text
A) 3D forearm (patient detail, capture empty states): clean semi-realistic 3D medical render of a left forearm and hand lying horizontally, neutral matte grey-beige model surface (anatomical model, not a real person), radial artery soft red and cephalic vein soft blue visible under a slightly translucent surface, the anastomosis near the wrist with a soft glow, pale ellipse shadow, pure white background, studio light, high detail, no text.
B) 3D pulse ribbon (dark feature cards, login): a soft glossy 3D ribbon shaped like a heartbeat / pulse wave, gradient teal #2B7A6F to periwinkle #6F6CF2 with cyan highlights, iridescent, floating, transparent background, no text.
C) Bench tube (training bench): soft 3D illustration of a clear silicone tube with a small metal clamp narrowing it, a teal flow arrow, white background, minimal, no text.
D) Handheld device (fleet, empty states): compact matte-white handheld medical sensor with a subtle teal LED ring, soft studio light, white background, no text, no logo except « DSFAV ».
```

---

## Review checklist

- [ ] Looks like the references: grey canvas, borderless 28px white cards, teal pill nav with chevron, big light numerals with grey units, icon chips, pill and hatched bars.
- [ ] One job per card; no row of four small readouts; no oscilloscope grid; no mono values except codes.
- [ ] At most one dark feature card. Two-tone page title.
- [ ] Numbers match `DSFAV_FIXTURE.md`; pressure zones match the canonical spec.
- [ ] No alert while baseline is building. Exact disclaimer visible. No diagnosis words. No faces.
- [ ] Every status has icon + word. Charts have units and a data link. Disabled buttons show why.
