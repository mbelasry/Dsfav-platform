# DSFAV · Mesurer et documenter le thrill de fistule

**Prototype d’aide à la décision pour l’équipe de dialyse**  
Conçu autour d’un ESP32-C3, d’un traitement du signal contrôlé et d’une interface web. La décision d’examen reste médicale. (AGENTS.md, §1 et §4 règle 1.)

## Architecture

```mermaid
flowchart LR
  C[Capteurs du dispositif] --> S[Simulateur ou ESP32-C3]
  S --> A[API NestJS]
  A --> D[DSP Python]
  D --> DB[(PostgreSQL)]
  DB --> W[Interface Next.js]
```

Le dispositif prévu combine accéléromètre de thrill, capteur de mouvement et pression; les fréquences d’échantillonnage de référence sont 1 kHz et 200 Hz (pré-dev/09-canonical-spec.md, §3). Le pipeline vérifie qualité et pression avant de calculer des caractéristiques du signal (`apps/dsp-python/src/dsfav_dsp/pipeline.py`; `gate.py`).

## Résultats logiciels

- Le run DSP rapporte 25 tests réussis (journal du hub, T-s04).
- Le run web final rapporte 98 tests réussis (journal du hub, T-s20).
- La démonstration e2e sur pile active rapporte dix tests réussis (journal du hub, T-s14).
- Les essais vérifient le logiciel et ses scénarios, sur données synthétiques (AGENTS.md, §4 règle 10).

## Limites

**Les résultats synthétiques prouvent le calcul, pas la médecine.** Les seuils de banc restent à calibrer et plusieurs suites d’intégration API ont été empêchées de démarrer par une dépendance Prisma non résolue (journal du hub, T-s07, T-s11, T-s12, T-s19; `apps/api-nestjs/src/modules/bench/bench.constants.ts`). Le test de coupure de réseau ne prouve pas encore la mise en file puis la reprise (`docs/BACKLOG.md`). Aucun résultat de validation clinique n’est rapporté.

## Avertissement

> Aide à la décision uniquement : la décision d’un examen écho-Doppler reste médicale.

Texte canonique de l’avertissement : `apps/web-nextjs/src/libs/clinical/disclaimer.ts:2-3`. Il doit rester identique dans toute présentation d’une mesure.
