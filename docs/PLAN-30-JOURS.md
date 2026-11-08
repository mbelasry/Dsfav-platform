# DSFAV: plan de développement sur 30 jours

14 sections, 41 tâches. Version du 2026-11-08 (corrigée selon la matrice de droits canonique, `pre-dev/09-canonical-spec.md` §10).

**Objectif.** À J+30, un DSFAV virtuel abouti et entièrement utilisable : chaque rôle a ses pages, l'authentification est appliquée partout, une couche d'IA explicable donne un second avis, et un squelette de firmware ainsi qu'un kit d'étude sur banc sont prêts pour le jour où les composants arrivent. Le dossier académique, l'affiche et le script vidéo sont inclus. Le produit reste une aide à la décision. Toutes les données sont synthétiques : aucune conclusion clinique n'en découle.

**Règles fixes.** Chaque tâche a un test étiqueté et une revue indépendante. Codex construit, agy relit, l'orchestrateur vérifie et valide. Interface en français uniquement, utilisable au clavier et avec un lecteur d'écran.

---

## Semaine 1 : fondations

**01 · Backlog, lacunes du contrat, hygiène du hub** (facile)
- 01-01 Contrat d'abord : route des notes, champs de synchronisation (dernière synchro, échecs, continuité), route de nouvelle tentative
- 01-02 Implémenter ces routes, tests d'abord
- 01-03 Porte d'acceptation stricte, clôture des éléments du backlog, décision D-012

**02 · Modèle de signal de fistule réaliste** (moyen)
- 02-01 Modèle piloté par le débit, le pourcentage de sténose et le bruit, avec graine fixe
- 02-02 Scénarios du simulateur : sain, léger, modéré, sévère, progression sur 4 semaines
- 02-03 Étiqueter tout signal comme synthétique dans la documentation

**03 · Sécurité hors ligne et session expirée** (difficile, déborde sur la semaine 2)
- 03-01 Décision : le navigateur ne détient jamais le brut, l'ancienne file est supprimée et remplacée par une reprise de session
- 03-02 Si la connexion expire en cours de capture, conserver la séance et reprendre après reconnexion
- 03-03 Test Playwright : couper l'API, recharger, se reconnecter, vérifier une seule mesure stockée

**13 · Authentification, rôles et toutes les pages** (difficile, jusqu'à la semaine 3)
- 13-01 Une seule table de droits (rôle × page × action), partagée par l'API et le web
- 13-02 Gardes de routes web pour les quatre rôles ; liens de menu masqués si interdits
- 13-03 Déconnexion, bandeau d'expiration, menu profil, pages « accès refusé » et « introuvable » en français
- 13-04 Pages admin : journal d'audit avec filtres, liste des utilisateurs (rôle et statut uniquement)
- 13-05 Pages manquantes : notes et suivis (néphrologue uniquement), historique des références (néphrologue), séances de banc de l'interne
- 13-06 Un parcours Playwright par rôle : connexion, pages autorisées, pages interdites refusées, déconnexion

## Semaine 2 : écrans et base de l'IA

**04 · Écrans flotte, synchro, calibration** (moyen)
- 04-01 Tableau des appareils : batterie, dernière synchro, éléments en échec, bouton de nouvelle tentative
- 04-02 Historique de calibration par appareil, avec motif et rôle de l'opérateur

**05 · Écrans de l'infirmier(ère)** (moyen)
- 05-01 États de capture : chaque zone de pression et chaque motif de rejet, avec le compteur de repositionnement de 1 à 3
- 05-02 Finition de la file et du tableau de bord : filtres de statut, squelettes de chargement, aucun « score IA » sans preuve

**14 · Couche d'IA explicable** (difficile, jusqu'à la semaine 4)
- 14-01 Décision D-013 : modèles transparents uniquement, numpy et scipy, aucune nouvelle dépendance
- 14-02 Modèle de normalité : distance à la référence propre du patient sur plusieurs caractéristiques, avec les principaux contributeurs

## Semaine 3 : écrans cliniques, firmware, kit de banc

**06 · Écrans du néphrologue** (moyen)
- 06-01 Courbe de tendance du patient avec bande de référence et tableau de données accessible
- 06-02 Page des réglages avec historique des versions, et re-référence avec motif obligatoire et audit

**07 · Écran de banc et accessibilité** (facile)
- 07-01 Vérification de l'écran de banc ; la révélation reste imposée par le serveur
- 07-02 Contrôle d'accessibilité automatisé (**nécessite votre accord** pour une nouvelle dépendance)

**08 · Squelette du firmware** (difficile)
- 08-01 Trames et tampon circulaire hors ligne, testés sur PC
- 08-02 Compilation pour la carte ESP32-C3, sans exécution
- 08-03 Liste de mise en route matérielle, nomenclature, question de la taille de la flash

**09 · Kit d'étude sur banc** (moyen, jusqu'à la semaine 4)
- 09-01 Protocole et fiches de données en français (fantôme, pinces 0/30/50/75)
- 09-02 Import des données et rapport de concordance
- 09-03 Outil de proposition de seuils, appliqué seulement avec l'accord du néphrologue et un événement d'audit

**14 · IA, suite**
- 14-03 Classifieur entraînable (régression logistique) avec fichier de modèle versionné et métriques
- 14-04 Le pipeline renvoie un bloc optionnel « second avis » ; le statut des règles reste identique, octet pour octet, avec ou sans IA

## Semaine 4 : finition et livraison

**14 · IA, fin**
- 14-05 Carte « Avis complémentaire » dans l'application : les preuves d'abord, puis le niveau, sous l'avertissement ; masquée pendant la constitution de la référence ou sans modèle chargé
- 14-06 Chemin vers les données réelles : export des caractéristiques étiquetées issues de l'étude sur banc, réentraînement, seuil d'acceptation

**10 · Durcissement et sécurité** (moyen)
- 10-01 Contrôle des droits sur chaque route pour chaque rôle, recherche de données personnelles dans les journaux et jeux de test
- 10-02 Tests de charge et limites (DSP sous 1,5 s avec 4 envois en parallèle)

**12 · Livraison et répétition** (facile)
- 12-01 Lancer toutes les suites sur une base neuve et consigner les chiffres
- 12-02 Étiquette `v1.0`, régénération des PDF et du pack de contexte, remise de la liste d'achat du matériel

## Tout le mois, en parallèle

**11 · Dossier académique** (facile)
- 11-01 Un rapport en français par section (LT-11 et suivants), chaque chiffre avec sa source
- 11-02 Affiche d'une page et script vidéo de 3 minutes avec la démonstration en 8 étapes

---

## Droits par rôle (extrait de `pre-dev/09-canonical-spec.md` §10)

| Action | Infirmier | Néphrologue | Interne | Admin |
|---|---|---|---|---|
| Capturer une mesure patient | oui | non | non | non |
| File et historique patient | oui (lecture) | oui | non | non |
| Notes cliniques, suivi, re-référence | non | oui | non | non |
| Entraînement sur banc | non | lecture | oui | non |
| Liste des appareils, calibration | voir | voir | non | oui |
| Publier la configuration clinique | non | oui (relecteur ≠ auteur) | non | brouillon seulement |
| Journal d'audit | non | oui | non | oui |

## Ordre qui compte
- 01 avant 04 et 13.
- 02 avant 05, 08, 09 et 14.
- 09 avant 10 et 14-06.
- 12 attend tout le reste.

## Comportement de l'IA
- Les règles décident du statut ; l'IA ajoute seulement un second avis.
- Elle ne déclenche jamais d'alerte seule et n'affiche rien pendant la constitution de la référence.
- Elle montre toujours ses preuves : caractéristiques, valeurs de référence, version du modèle, étiquette des données.
- Tant qu'elle est entraînée sur des données synthétiques, elle affiche « Données synthétiques, non cliniques ».
- Si le fichier de modèle est absent, l'application fonctionne normalement.

## Risques
- **Matériel non commandé :** le plan n'en dépend pas, mais l'appareil réel, si.
- **Quota des agents partagé** avec un autre projet.
- **Le modèle de signal ou l'IA pourraient être pris pour une vérité clinique :** les étiquettes et la règle 10 de `AGENTS.md` protègent.
- **Le travail visuel demande votre regard** à chaque démonstration hebdomadaire.

## En attente de votre part
1. Accord pour la dépendance d'accessibilité (07-02).
2. Commander le matériel.
3. Confirmer que l'IA reste activée, ou la désactiver par défaut.

Détails techniques : `.ultraplan/` (`PRD.md`, `PLAN.md`, `sections/`).
