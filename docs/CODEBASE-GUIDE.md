# DSFAV : guide complet du code, des tests, du matériel et de l'IA

Complète `docs/ORAL-GUIDE.md` (le discours). Ici : **où est quoi, comment ça marche, ce qui a été testé, ce qu'il manque**. Tout est tiré du code ; les fichiers sont cités.

---

## 1. Le projet en une page

**Problème.** Une fistule artério-veineuse (FAV) est le « point d'accès » des patients hémodialysés. Quand elle fonctionne, elle vibre (le *thrill*). Quand elle se rétrécit (sténose), la vibration change. Aujourd'hui, la surveillance se fait par **palpation** (subjective) ou **écho-Doppler** (cher, pas à chaque séance).

**Solution.** Un capteur portable (ESP32-C3 + 2 accéléromètres + un capteur d'appui) posé **25 s** sur la fistule. Le logiciel : (1) contrôle la qualité, (2) calcule 3 valeurs, (3) les compare à **la référence personnelle** du patient, (4) classe la séance en 5 statuts. Résultat : une **aide à la décision**, jamais un diagnostic.

**Règles qui structurent tout le code** (cahier des charges) : un avertissement unique ; aucune donnée personnelle (pseudonymes) ; zones de pression 2,5 / 3,0 / 8,5 / 9,0 kPa ; porte qualité (0,08 g, 12 s propres, 3 tentatives) ; référence sur 3 mesures puis verrouillée, **aucune alerte pendant sa construction** ; seuils = configuration ; 5 statuts fixes ; **jamais perdre une séance** ; banc : réponse de palpation avant révélation ; **aucune conclusion clinique sur données synthétiques**.

---

## 2. Structure du dépôt

```
apps/
  web-nextjs/     Interface (Next.js 16, React 19) : 4 rôles, 14 pages
  api-nestjs/     API (NestJS 12, Prisma 7, PostgreSQL) : droits, mesures, sync, banc, audit
  dsp-python/     Calcul du signal (Python, SciPy, FastAPI) + couche d'IA explicable
packages/
  shared-types/   Types TypeScript GÉNÉRÉS depuis le contrat d'API (openapi.yaml)
firmware/esp32c3-dsfav/   Squelette du firmware (PlatformIO) + test natif du protocole
scripts/
  simulator/      Appareil virtuel (même protocole que le vrai capteur)
  demo/           Données de démonstration (remise à zéro, graine de séances)
  bench-study/    Étude virtuelle sur banc
e2e/              Tests de bout en bout (Playwright)
pre-dev/ docs/ artifacts/  Spécifications, documentation, dossier technique (docs/academic)
```

**Sens du flux des types :** `openapi.yaml` → `packages/shared-types` (généré, jamais modifié à la main) → API et web. Le **contrat est écrit d'abord**, le code ensuite : API et web ne peuvent pas diverger.

---

## 3. Le service de calcul du signal (`apps/dsp-python/src/dsfav_dsp`)

Bibliothèque « pure » (aucun réseau) enveloppée par un petit service FastAPI (`api.py`, port 8010).

| Fichier | Fonction | Ce qu'elle fait |
|---|---|---|
| `pipeline.py` | `process(...)` | Chef d'orchestre. Ordre : porte → filtre → secondes propres → valeurs → comparaison → (avis IA). Renvoie un `Result` (statut, motif de rejet, valeurs, spectrogramme, explication, avertissement). |
| `gate.py` | `evaluate_gate(...)` | Découpe en **secondes alignées**. Seconde propre = pression 2,5 à 9,0 kPa **et** mouvement ≤ 0,08 g (on retire la gravité par axe, puis RMS de la norme). Moins de 12 s propres → rejet, avec cause `PRESSURE` ou `ARTIFACT`. |
| `filters.py` | `bandpass_filter(...)` | Butterworth ordre 4, 15 à 450 Hz, **phase nulle** (`sosfiltfilt`). |
| `features.py` | `extract_features(...)` | RMS ; amplitude crête à crête (percentiles 1 et 99) ; **Welch** pour la fréquence dominante ; rapport énergie 100–350 Hz / 20–80 Hz ; **STFT** (Hann 256, 75 % de recouvrement, ≤ 400 Hz) pour l'affichage. Le gain d'appareil multiplie le RMS. |
| `baseline.py` | `score_against_baseline(...)` | z-score de chaque valeur (écart-type plancher 5 %), combinés en `√(z²+z²+z²)`. Seuil 3,4 : au-dessus → `TO_CONFIRM`, sinon `NORMAL`. Sans référence → `BASELINE_BUILDING`. Renvoie aussi la valeur qui a le plus varié et son % de changement. |
| `synth.py` | générateurs | Signaux synthétiques pour les tests. |
| `ai/features.py`, `normality.py`, `classifier.py` | IA | Voir section 9. |

**Point d'attention :** la *persistance* (« 2 séances de suite ») n'est **pas** dans Python, elle est dans l'API (section 4). Python juge **une** séance ; l'API juge **la suite** des séances.

---

## 4. L'API (`apps/api-nestjs/src`)

**Modules et routes** (`@Controller`) :

| Module | Routes | Rôle |
|---|---|---|
| **auth** | `POST /auth/login`, `GET /me` | Connexion (jeton JWT signé), garde de droits par rôle. |
| **measurements** | `POST /measurements`, `PUT /measurements/:id/raw`, `POST …/abandon`, `GET /queue`, `GET /measurements/:id` | Création d'une séance, **envoi du brut** (sauvé AVANT le calcul), appel du service Python, file du jour. La file ne montre que les mesures de patients (pas le banc). |
| **baseline** | (service interne) | `finalizeMeasurement` : après le calcul, applique la **règle de persistance** (`applyPersistenceRule` : `TO_CONFIRM` devient `UNUSUAL_EVOLUTION` si la séance précédente était déjà au-dessus), construit et **verrouille** la référence (moyenne et écart-type des 3 premières séances valides), écrit l'audit. |
| **patients** | liste, création, fiche, `…/history`, `…/rebaseline`, `…/notes`, `…/follow-ups`, `…/baseline-versions`, `…/follow-up-intents` | Suivi par patient. Recalcul de la référence : **néphrologue seulement**, avec motif. |
| **devices** | liste, fiche, `POST …/calibration`, `POST /devices/sync`, `POST /sync-queue/:id/retry` | Flotte, étalonnage (admin), **synchronisation idempotente** (clé unique par séance : un rejeu ne crée pas de doublon). |
| **config** | `GET /config/active`, `POST …/threshold-proposals`, `…/:id/approve` | Seuils versionnés. Règle des 4 yeux : le relecteur ≠ l'auteur. |
| **bench** | `GET/POST /bench/sessions`, `…/palpation`, `…/capture`, `POST /bench/reports/import` | Banc de formation. **Le serveur bloque la mesure objective tant que la palpation n'est pas enregistrée.** Score de concordance. |
| **audit** | `GET /audit` | Journal des actions sensibles (filtres, pagination par curseur). |
| **users** | `GET /users` | Rôle et état des comptes, sans donnée personnelle. |
| **realtime** | WebSocket `/ws/device/{id}` et `/ws/capture/{measurementId}` | Relais temps réel : télémétrie (10 Hz), aperçu du signal (25 Hz), état de la porte de qualité. `capture-gate.ts` : règles d'appui (1,0 s stable), batterie (< 20 % avertit, < 15 % bloque). |

**Base de données** (Prisma, 11 tables) : `User`, `PatientPseudo` (pseudonyme, type de fistule, bras, référence verrouillée), `Device` (série, MAC, gain, batterie, dernier contact), `Measurement` (le brut + valeurs + statut + spectrogramme + avis IA), `BaselineVersion` (historique des références), `ConfigVersion` (seuils versionnés), `ClinicalNote`, `FollowUpIntent`, `AuditEvent`, `SyncQueueItem`, `BenchSession`.

**Un point clé de conception :** `Measurement` stocke le **brut** (`raw`) et un **état** (`INIT → UPLOADED → ANALYSED`, ou `ABANDONED`). Si le service de calcul tombe en panne, le brut est déjà en base et rien n'est perdu.

---

## 5. L'interface (`apps/web-nextjs/src`)

**Pages (14)** : connexion ; **infirmier** : acquisition, tableau de bord, patients, fiche patient ; **néphrologue** : notes et suivis, historique des références, paramètres cliniques, historique du banc, journal d'audit ; **interne** : banc d'essai ; **administrateur** : appareils (étalonnage), utilisateurs, audit ; plus `forbidden`.

**Organisation :** `features/<fonction>/{model,data,ui,hooks}`. `data/` = appels à l'API côté serveur ; `ui/` = composants ; `model/` = types et adaptateurs.

**Comment une page se remplit :** la page est un *composant serveur* : elle lit le jeton dans le cookie, appelle l'API (`data/…-api.ts`), puis passe les données à des composants d'affichage. Seuls les « îlots » interactifs sont côté navigateur (courbe en direct, schéma cliquable, formulaires).

**Les droits (`libs/auth/session.ts`) :** une seule table de routes autorisées par rôle, utilisée **par le garde de navigation (`proxy.ts`) et par la barre latérale**. L'API refait la même vérification, car le serveur est la vraie barrière.

**Les graphiques (`components/charts`) :** courbe en direct (uPlot, signal haute fréquence) ; tendances et mini-courbes (Recharts) ; spectrogramme (dessin direct) ; barre de pression (`pressure-strip`). Le temps réel de l'acquisition : `features/capture/hooks/use-capture-socket.ts` (WebSocket, reconnexion, reprise de la même mesure après rechargement).

**Textes :** tous en français ; l'avertissement vient d'**une seule constante** (`libs/clinical/disclaimer.ts`).

---

## 6. Appareil virtuel, firmware et connexion matérielle

**Le simulateur** (`scripts/simulator/src/dsfav_sim`) : `scenarios.py` (signaux déterministes : `healthy/normal`, `stenotic`, `moderate`, `low_pressure`, `motion_short`, `motion_heavy`, `battery_low`, `drop`…), `protocol.py` (construit l'en-tête de 18 octets et le brut), `cli.py` (se connecte en WebSocket, envoie `hello`, télémétrie, aperçu, puis téléverse le brut). **C'est exactement ce que fera le vrai capteur.**

**Le firmware** (`firmware/esp32c3-dsfav`) — **état réel, à dire honnêtement** :
- `lib/dsfav_protocol/dsfav_protocol.h` : **fait et testé sur PC** — construit l'en-tête et la charge utile du brut, petit-boutiste.
- `src/main.cpp` : **des fonctions vides** (`begin_adxl355`, `begin_lis2dw12`, `read_fsr_raw`, `begin_websocket…`). Les pilotes des capteurs et le Wi-Fi **ne sont pas écrits**, volontairement, tant que les composants ne sont pas choisis.
- `test/` : test natif du protocole (en-tête, absence d'identifiants dans le code, tampon sans perte).

**Les 3 capteurs et leur rôle**

| Capteur | Mesure | Fréquence | Format dans le brut |
|---|---|---|---|
| ADXL355 | Vibration de la fistule (thrill) | 1000 Hz | int16 X,Y,Z, 1 bit = 1/16384 g |
| LIS2DW12 | Mouvement du bras | 200 Hz | int16 X,Y,Z, 1 bit = 1/1024 g |
| FSR | Force d'appui | 10 Hz | int16 en centi-kPa (540 = 5,40 kPa) |

**Ce que l'équipe matérielle doit livrer, dans l'ordre**
1. **Choisir et valider** les composants (étape H0) ; vérifier la flash disponible pour 8 séances brutes (~1,4 Mo, partition de 2 Mo prévue).
2. **Écrire les pilotes** : échantillonner l'ADXL355 à 1 kHz sans perte, le LIS2DW12 à 200 Hz, lire le FSR (H1).
3. **Construire le brut** avec l'en-tête `DSFV` (déjà fourni par `dsfav_protocol.h`).
4. **Client WebSocket** : `hello` (série, version, batterie, jeton), puis `telemetry` à 10 Hz et `preview` à 25 Hz ; obéir à `captureStart`, répondre `captureDone`.
5. **Envoi HTTP** du brut (`PUT /measurements/{id}/raw`, 180 518 octets).
6. **Tampon hors ligne** : jusqu'à 8 séances ; plein, **bloquer** les nouvelles mesures ; effacer une séance seulement après synchronisation confirmée (`POST /devices/sync`, clé d'idempotence).
7. **Approvisionnement** : identifiants Wi-Fi et jeton injectés au déploiement, **jamais dans le code** (testé).
8. **Étalonnage** : conversion ADC → kPa avec une référence de force (≥ 5 points, montée et descente) ; gain de l'appareil enregistré via l'API (`/devices/:id/calibration`, administrateur).
9. **Test intégré (H3)** : même scénario avec le simulateur et avec le vrai capteur, résultats comparés.

**Ce qui ne change pas côté logiciel :** si le capteur parle le protocole, l'API, le calcul et l'interface fonctionnent sans modification. C'est le but du simulateur.

---

## 7. Les tests : ce qui a été fait

**Méthode : le test d'abord.** Chaque cas d'utilisation a un test nommé ; les noms portent une **étiquette** (`[UC1]`…`[UC13]`, `[G1]`…`[G9]`, `[DISCLAIMER]`, `[NO-LOSS]`, `[PSEUDO-SCAN]`, `[AUTHZ-MATRIX]`) pour retrouver quel besoin est couvert.

**Les résultats (dernières exécutions)**

| Couche | Résultat | Ce que ça prouve |
|---|---|---|
| Interface (Vitest) | **188** tests, 32 fichiers | Affichage des états, graphiques, droits par rôle, textes, accessibilité des composants |
| API (Jest) | **145** réussis, 8 ignorés, 23 suites | Règles métier, droits, banc, synchronisation, base réelle PostgreSQL |
| Calcul du signal (pytest) | **43** | 9 tests « or » G1–G9, propriétés, charge, performance, IA |
| Simulateur (pytest) | **30** | Le protocole binaire et les trames sont conformes |
| Bout en bout (Playwright) | **19** | Démonstration en 8 étapes, hors ligne, rôles, accessibilité, captures d'écran |
| Démo (Node) | **4** | Remise à zéro sûre de la base |
| Firmware (natif) | trames, secrets, tampon | Le protocole côté appareil, sur PC |
| Contrat d'API | valide | Le contrat est cohérent |

Types et règles de style : **aucune erreur** sur tous les paquets.

**Les 9 tests « or » du calcul (G1–G9)** : G1 un signal normal égale la référence ; G2 une sténose décale les valeurs ; G3 une rafale de 2 s de mouvement ne fait pas rejeter ; G4 un mouvement lourd est rejeté ; G5 une pression hors plage est rejetée ; G6 **aucune alerte** pendant la construction de la référence ; G7 le seuil est exact (l'égalité n'est pas « au-dessus ») ; G8 un signal trop court est refusé ; G9 le résultat est **déterministe**.

**Les tests qui protègent la sécurité médicale**
- `[PSEUDO-SCAN]` : cherche des champs interdits (nom, date de naissance, téléphone) dans le schéma, le contrat et les jeux de test.
- `[AUTHZ-MATRIX]` : le tableau « qui a le droit de quoi » est testé page par page et route par route (le plus nombreux).
- `[NO-LOSS]` : une séance n'est jamais perdue ni dupliquée à la synchronisation.
- `[DISCLAIMER]` : l'avertissement est présent et identique.
- Banc : la mesure est bloquée avant la palpation (côté serveur).

**Ce que les tests ne prouvent PAS** (à dire) : aucune donnée réelle ; le test de coupure réseau vérifie l'arrêt, pas encore la **reprise** depuis le tampon ; le firmware n'a jamais tourné sur une carte ; les seuils sont des valeurs par défaut.

**Lancer** : `pnpm -r typecheck`, `pnpm --filter @dsfav/web test`, `pnpm --filter @dsfav/api test`, `cd apps/dsp-python && uv run pytest`, `pnpm e2e`.

---

## 8. Comment la mesure devient un statut (récapitulatif logique)

1. Capteur → **brut** (3 signaux).
2. **Porte qualité** : seconde propre = bonne pression + bras immobile. < 12 s propres → `REJECTED_QUALITY` (ne compte pas).
3. **Filtre** 15–450 Hz → **3 valeurs** sur les secondes propres.
4. **Pas de référence ?** → `BASELINE_BUILDING`, aucune alerte. À la 3ᵉ mesure valide, la référence est **calculée et verrouillée**.
5. **Avec référence** : écart = `√(z²+z²+z²)`. ≤ 3,4 → `NORMAL`. > 3,4 → `TO_CONFIRM`.
6. **L'API** regarde la séance précédente : si elle était déjà au-dessus → `UNUSUAL_EVOLUTION`.
7. **L'IA** (si un modèle existe, hors construction de la référence) joint un avis expliqué ; elle **ne change jamais** le statut.

---

## 9. L'IA : ce qu'elle est, et ce qu'il lui faut

**Ce qui existe** (`dsfav_dsp/ai`)
- `features.py` : 4 valeurs nommées : RMS, fréquence dominante, rapport hautes/basses, **largeur spectrale**.
- `normality.py` : **distance robuste** à la référence du patient (médiane et MAD × 1,4826), avec la contribution de chaque valeur. N'a **aucun seuil** : elle ne peut pas déclencher d'alerte.
- `classifier.py` : **régression logistique multinomiale** (softmax), entraînée par descente de gradient, graine fixe, résultat reproductible octet pour octet. 4 classes = les 4 réglages du banc : **0, 30, 50, 75 %**. Sortie : un niveau + les valeurs qui l'expliquent + version du modèle + étiquette des données.
- `scripts/train.py` (entraîner) et `scripts/validate_model.py` (valider contre une barre d'acceptation).
- Aujourd'hui : `data/model.json` entraîné sur `virtual-bench-features.csv` (**synthétique**), étiquette « Données synthétiques, non cliniques ».

**Garde-fous (jamais) :** changer un statut ; fixer un seuil ; créer une alerte ; tourner pendant la construction de la référence ; connaître l'identité du patient. **En cas de doute, elle se tait** (modèle absent ou invalide).

**Pourquoi un modèle simple :** explicable (chaque résultat vient avec ses chiffres), peu de données disponibles, aucune dépendance ajoutée.

**Ce dont l'IA a besoin pour devenir utile** (mon analyse)

| Besoin | Détail | État |
|---|---|---|
| **Données réelles étiquetées** | Mesures sur **fantôme** avec pince à 0 / 30 / 50 / 75 % et débit contrôlé, au format `docs/bench-study/import-format.md` | **Absentes** : aucun matériel |
| **Volume suffisant** | Le protocole actuel donne 3 acquisitions par condition, soit **12 enregistrements** par série. C'est trop peu pour valider : il faut des **séries répétées**, plusieurs débits, plusieurs fantômes et plusieurs capteurs | À planifier |
| **Étiquettes fiables** | Le niveau réel de la pince, pas la perception d'un interne (qui sert à la formation) | Prévu |
| **Jeu de test séparé** | Données **jamais vues** à l'entraînement, enregistrées un autre jour ou avec un autre capteur | Prévu |
| **Barre d'acceptation** | Proposée : précision ≥ 85 %, ≥ 75 % par classe, ≥ 90 % pour la sténose à 75 %, perte ≤ 0,45 — **« à confirmer avec le superviseur »** | À valider |
| **Gouvernance** | Étiquette changée seulement après un protocole d'étude **approuvé** ; versionnage du modèle | Écrit |
| **Données de patients** | Une étude sur fistules **réelles** (autre question que le banc) exigerait un cadre éthique et réglementaire | Hors périmètre |

**À dire clairement :** un fantôme avec des sténoses imposées **n'est pas** un patient. Même avec de bonnes données de banc, l'IA ne prouvera rien sur la médecine ; elle montrera que le capteur *distingue des niveaux de rétrécissement mécanique connus*.

---

## 10. Comment tu l'as construit (si on te le demande)

- **Plan** en jalons (M0 à M9 logiciel, H0 à H3 matériel) ; le logiciel s'est fait **sur appareil virtuel** pour ne pas dépendre du matériel.
- **Test d'abord**, contrat d'API d'abord, un registre de décisions (D-001 à D-014).
- **Outillage de travail** : plusieurs agents d'IA ont écrit et revu le code sous ta direction, via des tâches, des périmètres de fichiers et des revues indépendantes ; tu as intégré et vérifié. À dire simplement : *j'ai piloté la conception, les règles, la vérification, et utilisé des agents pour produire le code*. Les décisions et les limites sont documentées dans le dossier (`docs/academic`).
- **Vérification dans un navigateur** pour l'interface, pas seulement des tests (le dossier LT-21 le documente).

---

## 11. Points faibles connus (pour répondre sans te défendre)

1. Aucune donnée réelle, aucun capteur testé.
2. Seuils par défaut non calibrés.
3. Simulateur très régulier (deux tons fixes) : des courbes trop « propres » (dans la liste des améliorations).
4. Étiquettes de statut : « Mesure stable » (fiche patient) et « Mesure correcte » (reste de l'appli) pour le même statut.
5. Documents périmés : `docs/ARCHITECTURE.md` (port 3001, c'est 3101), tampon navigateur du protocole (retiré), recouvrement de 50 % du mouvement (remplacé par des secondes alignées).
6. Page Appareils : valeurs de départ de la base, pas en temps réel ; liste des mesures échouées non rejouable depuis l'interface.
7. L'API renvoie `deviceTokenHash` aux utilisateurs connectés sur `/devices` : à retirer (à corriger).
