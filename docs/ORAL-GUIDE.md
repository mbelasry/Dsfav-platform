# DSFAV : guide pour expliquer le projet au professeur

Ce guide est pour toi, pas pour le dépôt public. Il suit le code réel (fichiers cités entre parenthèses). Lis d'abord les sections 1 à 3, le reste sert à répondre aux questions.

---

## 1. Le pitch en 30 secondes (à savoir par cœur)

> « Les patients dialysés ont une fistule artério-veineuse. Elle vibre quand elle fonctionne bien, c'est le *thrill*, et cette vibration change quand la fistule se rétrécit. Aujourd'hui on la surveille à la main, par palpation, ce qui est subjectif, ou par écho-Doppler, ce qui est cher. DSFAV est un capteur portable : on le pose 25 secondes sur la fistule, le logiciel contrôle la qualité du signal, calcule trois valeurs et les compare **à la référence personnelle du patient**. Si le signal s'écarte durablement, il le signale. C'est une **aide à la décision**, jamais un diagnostic : la décision d'un écho-Doppler reste médicale. »

**Les trois idées qui font la différence :**
1. On compare le patient **à lui-même**, pas à une norme (les fistules varient beaucoup d'un patient à l'autre).
2. **Une mesure mauvaise est refusée**, jamais interprétée (porte qualité).
3. **Aucune alerte** tant que la référence n'existe pas.

---

## 2. Le chemin d'une mesure, de bout en bout

```
Capteur (ESP32-C3)  ──Wi-Fi──▶  API NestJS  ──HTTP──▶  Service signal Python  ──▶  résultat
  3 capteurs                     (relais + droits)       (porte, filtre, calculs)       │
                                      │                                                 ▼
                                      ├──▶ PostgreSQL (séances, références, audit)  Interface Next.js
                                      └──WebSocket──▶ tablette de l'infirmier (courbe en direct)
```

**Étape par étape :**
1. **L'infirmier choisit le patient** (pseudonyme seulement, jamais de nom) et pose le capteur.
2. **Le capteur envoie en direct** (WebSocket) la pression, le mouvement et un aperçu du signal, pour que la tablette affiche la courbe pendant la mesure.
3. **Le démarrage est bloqué** tant que l'appui n'est pas dans la bonne zone pendant 1,0 s sans interruption.
4. **Pendant 25 s**, le capteur enregistre. À la fin il **envoie le signal brut** (180 Ko, en binaire) à l'API. Le brut est sauvegardé *avant* tout calcul : si le calcul échoue, rien n'est perdu.
5. **L'API appelle le service Python** qui fait tout le calcul (section 3).
6. **L'API décide du statut final** (règle des 2 séances de suite, section 4), enregistre et répond.
7. **L'interface** affiche le résultat, la file du jour, la page patient.

**Pourquoi trois services ?**
- **API NestJS** : droits par rôle, base de données, relais temps réel, synchronisation, audit.
- **Service Python** : seul endroit où se trouve le calcul du signal. Python (NumPy, SciPy) est la référence pour ça, et la bibliothèque est « pure » (testée sans réseau).
- **Interface Next.js** : écrans par rôle. Elle ne calcule rien de clinique, elle affiche.

---

## 3. Le traitement du signal : ce qui est calculé (`apps/dsp-python`)

Le capteur donne **trois signaux** :

| Capteur | Rôle | Fréquence |
|---|---|---|
| **ADXL355** (accéléromètre) | Le **thrill** de la fistule, c'est le signal utile | 1000 Hz |
| **LIS2DW12** (accéléromètre) | Les **mouvements du bras**, pour détecter les artefacts | 200 Hz |
| **FSR** (capteur de force) | La **pression** d'appui | 10 Hz |

Le pipeline (`pipeline.py`) suit toujours le même ordre :

**① Porte qualité** (`gate.py`). On découpe en **secondes**. Une seconde est *propre* si :
- la pression reste entre 2,5 et 9,0 kPa, **et**
- le mouvement du bras est ≤ 0,08 g (on retire d'abord la gravité, puis on calcule l'énergie RMS de la seconde).

Si moins de **12 secondes propres** sur 25, la mesure est **refusée** (`REJECTED_QUALITY`), avec la cause : `PRESSURE` ou `ARTIFACT` (mouvement). Un signal de moins de 10 s est refusé tout de suite.

**② Filtre passe-bande 15 à 450 Hz** (Butterworth, ordre 4, phase nulle). Il enlève la composante continue (gravité, appui) et le bruit haute fréquence, pour ne garder que la vibration.

**③ Trois valeurs** (`features.py`), calculées uniquement sur les **secondes propres** :

| Valeur | Ce que c'est | En clair |
|---|---|---|
| **RMS** (g) | Racine de la moyenne des carrés | L'**énergie** de la vibration, « sa force » |
| **Fréquence dominante** (Hz) | Pic du spectre (méthode de Welch) | Le « ton » principal du thrill |
| **Rapport hautes/basses** | Énergie 100–350 Hz ÷ énergie 20–80 Hz | Est-ce que le signal devient plus **aigu** (turbulence) |

On calcule aussi l'**amplitude crête à crête** et le **spectrogramme** (STFT : fenêtres de Hann de 256 points, 75 % de recouvrement, jusqu'à 400 Hz), uniquement pour l'affichage.

**Pourquoi ces trois valeurs ?** Un rétrécissement change la façon dont le sang vibre : le signal devient plus faible ou plus aigu, et son pic se déplace. Ces trois nombres suivent cela.

**④ Correction du capteur.** Chaque appareil a un gain mesuré au banc. Le RMS est multiplié par `1 / gain` pour que deux appareils donnent la même valeur (c'est pour cela qu'il y a une page Appareils avec un « écart de gain »).

---

## 4. La référence et les statuts : la logique d'alerte

**La référence personnelle (baseline).**
- Elle est calculée sur les **3 premières mesures valides** du patient : moyenne et écart-type de chaque valeur. Puis elle est **verrouillée** (`baseline.service.ts`).
- Tant qu'on n'a pas 3 mesures valides : statut `BASELINE_BUILDING`, **aucune alerte** possible.
- Seul un **néphrologue** peut la recalculer, avec un motif, et l'action est écrite dans le journal d'audit.
- Les mesures refusées **ne comptent jamais**.

**Le score d'écart** (`baseline.py`). Pour chaque valeur, on calcule un **z-score** : combien d'écarts-types la mesure s'éloigne de la référence. On combine les trois :

`écart = √( z_RMS² + z_rapport² + z_fréquence² )`

Pour éviter de diviser par un écart-type minuscule, on impose un **plancher de 5 %** de la valeur de référence.

**Les statuts** (vocabulaire fixe, 5 statuts) :

| Statut | Quand | Étiquette à l'écran |
|---|---|---|
| `BASELINE_BUILDING` | référence pas encore construite | Référence en cours |
| `REJECTED_QUALITY` | porte qualité non passée | Mesure à refaire |
| `NORMAL` | écart ≤ **3,4** | Mesure correcte |
| `TO_CONFIRM` | écart > 3,4, **une seule fois** | À confirmer |
| `UNUSUAL_EVOLUTION` | écart > 3,4 sur **2 séances de suite** | Évolution inhabituelle |

**Pourquoi 2 séances de suite ?** Pour ne pas alerter sur un seul mauvais signal. La règle est dans l'API (`applyPersistenceRule`) : un `TO_CONFIRM` devient `UNUSUAL_EVOLUTION` si la séance précédente était déjà au-dessus du seuil.

**Pourquoi 3,4 ?** Avec 3 valeurs, un seuil de 2,5 donnerait environ 10 % de fausses alertes sur des séances normales (loi du khi-deux à 3 degrés de liberté) ; 3,4 donne environ 1 %. Ce chiffre est une **valeur par défaut « à calibrer au banc »**, pas une valeur clinique.

**Tous les seuils sont de la configuration** (versionnée, validée par deux néphrologues différents), pas des constantes dans le code.

---

## 5. Lire les graphiques de l'application

| Graphique | Ce qu'il montre | Ce qu'il faut dire |
|---|---|---|
| **Courbe en direct** (page Acquisition) | Le thrill (vert) et le mouvement (violet) pendant la mesure, avec la zone de pression en dessous | « L'infirmier voit en direct si l'appui est bon et si le bras bouge. La bande violette = secondes écartées. » |
| **Jauge de pression** | Où est l'appui par rapport aux zones rouge / ambre / vert | « Sous 2,5 ou au-dessus de 9,0 kPa le départ est bloqué ; au-dessus de 9,0 il y a un risque de comprimer la fistule. » |
| **Tendance RMS** (page patient) | L'énergie de chaque séance, avec la ligne de la référence | « On voit si le patient s'éloigne de lui-même dans le temps. » |
| **Les quatre tuiles** | RMS, fréquence, appui moyen, artefacts de la dernière séance valide | « Les valeurs derrière le statut. » |
| **Spectrogramme** | Quelles fréquences sont fortes, au cours des 25 s (temps en abscisse, fréquence en ordonnée, couleur = énergie) | « Des lignes horizontales = un signal stable. Ici le simulateur fabrique deux tons fixes, donc deux lignes plates ; un vrai thrill pulserait avec le cœur. » |
| **Schéma de la fistule** | Zones cliquables : anastomose, veine, capteur, artère | « Chaque zone se lit contre la référence ; l'artère est dessinée mais non mesurée. » |
| **Tuiles de la file** | Nombre de séances par statut aujourd'hui | « Le néphrologue voit tout de suite qui examiner. » |

**Piège à connaître :** la page patient écrit « Mesure stable » et le reste de l'application « Mesure correcte » pour le même statut `NORMAL`. C'est une incohérence d'étiquette connue (à unifier), pas une différence de logique.

---

## 6. Le matériel : comment les collègues l'intègrent

**Ce qui est fixé** (protocole `docs/protocol/device-protocol.md`) :
- **Deux canaux.** WebSocket JSON pour le direct (`hello`, `telemetry` à 10 Hz, `preview` à 25 Hz, `captureStart`, `captureDone`), puis un **envoi HTTP binaire** du brut (`PUT /measurements/{id}/raw`).
- **Format du brut** : un en-tête de 18 octets (« DSFV », version, fréquences, nombres d'échantillons, petit-boutiste), puis ADXL (int16 interlacés X,Y,Z), LIS2DW12, FSR (centi-kPa). **180 518 octets** pour 25 s.
- **Identité** : chaque appareil a un jeton, fourni au déploiement, jamais écrit dans le code.
- **Tampon hors ligne** : le capteur garde jusqu'à **8 séances** en mémoire flash ; plein, il **bloque** les nouvelles mesures plutôt que d'écraser. Une séance n'est effacée qu'après synchronisation confirmée. Chaque séance porte une **clé d'idempotence** : rejouer ne crée jamais de doublon.

**Ce que fait le simulateur** : il parle exactement ce protocole. Quand le vrai capteur existe, il remplace le simulateur sans toucher au reste. C'est pour cela qu'on a pu tout tester sans matériel.

**Ce qu'il reste à faire côté matériel** (liste `docs/hardware/bringup.md`, étapes H0 à H3) :
1. **H0** : valider les composants (ESP32-C3, ADXL355, LIS2DW12, FSR), la mémoire flash disponible.
2. **H1** : premier démarrage, vérifier 1 kHz sans échantillon perdu.
3. **H2** : vérifier l'en-tête de 18 octets, le tampon de 8 séances, la reprise après coupure.
4. **H3** : test intégré avec l'API.
5. **Étalonnage de la pression** : fait au banc, au moins 5 points, avec une référence de force traçable. Les zones 2,5 / 3,0 / 8,5 / 9,0 kPa sont des valeurs par défaut en attendant.

**À dire honnêtement :** le microcontrôleur n'a **jamais été exécuté sur une carte**. Le squelette de firmware compile et se teste sur PC, mais aucun capteur réel n'a produit de donnée.

---

## 7. La couche d'IA (`apps/dsp-python/src/dsfav_dsp/ai`)

**Principe : un second avis expliqué, jamais une décision.** Elle ne change jamais le statut, ne crée jamais d'alerte, et ne tourne pas pendant la construction de la référence. Si le modèle manque, elle se tait.

**Deux outils, tous deux transparents (NumPy et SciPy, aucune bibliothèque d'IA) :**

1. **Distance robuste à la référence** (`normality.py`). On prend 4 valeurs (RMS, fréquence dominante, rapport, largeur spectrale), on calcule pour chacune la distance à la **médiane** de la référence, en unités d'écart robuste (MAD × 1,4826, moins sensible aux valeurs aberrantes). Elle dit **quelles valeurs ont contribué le plus**.
2. **Régression logistique** (`classifier.py`). Un petit modèle qui estime, à partir des 4 valeurs, un niveau de rétrécissement parmi **0, 30, 50, 75 %** (les 4 réglages du banc). Entraînement déterministe (graine fixe). Le modèle est enregistré avec sa version, l'ordre des variables et ses métriques.

**Pourquoi ce choix et pas un réseau de neurones ?**
- On peut **expliquer** chaque résultat avec ses chiffres (exigence médicale).
- On n'a pas de données réelles pour entraîner quelque chose de complexe.
- Pas de nouvelle dépendance.

**La limite à dire elle-même, avant qu'on la demande :** le modèle est entraîné **uniquement sur des données synthétiques**. Chaque résultat porte l'étiquette « **Données synthétiques, non cliniques** ». Il démontre que la chaîne fonctionne, **pas** qu'il est exact sur de vrais patients. Il faudra l'étude sur banc.

---

## 8. Le banc de formation

Pour les internes. Un **fantôme** (circuit avec pompe et pince) simule une sténose réglable (0, 30, 50, 75 %).
1. L'interne **palpe** et décrit ce qu'il sent (échelle de 5 niveaux, intensité, notes).
2. **Seulement après** avoir enregistré sa réponse, le serveur révèle la mesure objective. C'est imposé **côté serveur** (l'interface ne peut pas tricher).
3. Un score de **concordance** compare sa sensation à la mesure : 60 % pour la sensation (catégorie exacte, ou 0,5 pour une catégorie voisine), 25 % pour l'intensité, 15 % pour les notes.
4. Les profils attendus par réglage sont des **valeurs provisoires « à calibrer »**.

---

## 9. Sécurité, droits et données personnelles

- **Aucune donnée personnelle** : un patient est un `idPseudo`. Un test automatique (`[PSEUDO-SCAN]`) cherche des champs interdits (nom, date de naissance, téléphone) dans le schéma, l'API et les jeux de test.
- **4 rôles** : infirmier (mesure, file), néphrologue (suivi, notes, seuils, référence), interne (banc seulement), administrateur (appareils, comptes). La matrice est appliquée côté serveur **et** côté interface.
- **Journal d'audit** : toute action sensible (référence recalculée, étalonnage, seuil approuvé) est enregistrée.
- **Règle des quatre yeux** : un seuil proposé doit être approuvé par un **autre** néphrologue.
- **Avertissement unique** sur tout écran qui montre une mesure.

---

## 10. Ce qui est prouvé, et ce qui ne l'est pas

**Prouvé (par des tests) :** 188 tests web, 145 API, 43 signal, 30 simulateur, 19 bout en bout. Ils vérifient que **le calcul et les règles se comportent comme prévu**.

**Non prouvé :**
- **Aucune validité clinique.** Toutes les données sont synthétiques. « Évolution inhabituelle » veut dire « le calcul a dépassé le seuil », pas « la fistule se rétrécit ».
- **Aucune mesure réelle** : matériel non commandé, firmware jamais exécuté sur carte.
- **Les seuils** (3,4 ; 0,08 g ; 12 s ; zones de pression) sont des valeurs par défaut à calibrer lors d'une étude sur banc.
- **Le simulateur est simple** : deux tons fixes, donc des courbes très régulières.

---

## 11. Questions probables, avec une réponse courte

**Pourquoi comparer à la référence du patient et pas à une norme ?** Les fistules diffèrent beaucoup d'un patient à l'autre. Une dérive personnelle est plus informative qu'un seuil de population.

**Pourquoi 3 mesures pour la référence ?** C'est le minimum pour estimer une moyenne et une dispersion. On plafonne l'écart-type à 5 % minimum pour qu'une référence trop stable ne rende pas le score trop sensible.

**Que se passe-t-il si le patient bouge ?** Les secondes agitées sont écartées. S'il reste moins de 12 s propres, la mesure est refusée, sans interprétation, et ne compte pas.

**L'IA remplace-t-elle la règle ?** Non. Elle donne un avis complémentaire expliqué et ne peut ni changer le statut ni alerter.

**Peut-on se fier à l'IA ?** Pas cliniquement : elle est entraînée sur des données synthétiques et le dit à l'écran.

**Comment le vrai capteur se branche-t-il ?** Il parle le même protocole que le simulateur. Aucun changement de l'application n'est nécessaire.

**Et si le Wi-Fi coupe ?** Le capteur garde jusqu'à 8 séances en mémoire, bloque les nouvelles mesures quand il est plein, et ne supprime rien avant confirmation. La synchronisation est idempotente.

**Pourquoi ces seuils ?** Ce sont des valeurs de départ tirées de la spécification, étiquetées « à calibrer au banc ». Les valeurs définitives viendront de l'étude sur banc.

**Le projet est-il prêt pour les patients ?** Non. C'est un logiciel complet pour un appareil virtuel. Il reste le matériel, l'étalonnage et l'étude sur banc.

**Comment avez-vous travaillé ?** Développement piloté par les tests (le test d'abord), contrat d'API unique pour tous, revues indépendantes, et un dossier technique de 21 lots (`docs/academic`).

---

## 12. Ce qui est périmé dans les documents (pour ne pas t'embrouiller)

- `docs/ARCHITECTURE.md` indique l'API sur le port **3001** ; c'est **3101** (3001 appartient à un autre projet, décision D-013).
- Le protocole mentionne un tampon de **50 séances dans le navigateur (IndexedDB)** : retiré (décision D-012). Le tampon est **dans le capteur** (8 séances).
- Le protocole décrit une fenêtre de mouvement avec **50 % de recouvrement** ; la version actuelle utilise des **secondes alignées** (décision D-011), à revoir avec les données réelles.

---

## 13. Si tu as 5 minutes pour une démonstration

1. Ouvre l'**Acquisition**, active le **mode démonstration** : la courbe se dessine, la zone de pression, les valeurs en direct.
2. Montre la **page patient** : le schéma cliquable, la tendance, le statut.
3. Montre la **file du jour** : les tuiles par statut.
4. Lance le **simulateur** en parallèle pour montrer qu'un appareil « envoie » vraiment :
   `uv run --project scripts/simulator dsfav-sim --device DSFAV-UNIT-01 --scenario normal --api http://localhost:3101 --speed 50 --headless-capture --patient PT-CAS-8841 --user nurse --password demo1234`
5. Termine par les **limites** (section 10) : c'est ce qui rend ta présentation crédible.
