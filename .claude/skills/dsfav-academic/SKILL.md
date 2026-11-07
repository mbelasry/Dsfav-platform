---
name: dsfav-academic
description: Write the academic report (dossier technique) for one DSFAV work package, in French, for presentation to the supervising teacher. Combines the kit tutor logic (explain plainly, cite real file:line, check understanding) with the session-report rule (every number cites its source, never invent a result). Use after each accepted milestone or setup step, or when the user asks for documentation of what was built.
---

# dsfav-academic

Output: `docs/academic/LT-NN-<slug>.md` (one per work package, "lot de travail"), then `pnpm academic` renders every file to `docs/academic/pdf/*.pdf` (A4, cover, page numbers, Mermaid diagrams rendered). Update `docs/academic/00-sommaire.md` (table of contents and status) in the same task.

## Rules

1. **Sources or nothing.** Every number, version, count or result cites where it comes from in a short parenthesis: a command and its output, a file path, a report. If a result was not measured, write « non mesuré » and say how it would be measured. Never round a threshold.
2. **Tutor voice.** Explain each technical idea in plain French first, then point to the real code (`chemin/fichier.ts:ligne`). One idea per paragraph. Define a term the first time (glossary in 00-sommaire).
3. **Show, then claim.** Prefer a diagram (Mermaid block) or a screenshot (`../visual/screens/*.png`) before the text that interprets it.
4. **Honest limits.** A section « Limites et points ouverts » is mandatory. Clinical claims: none from synthetic data.
5. **Academic register.** Third person or « nous », past tense for what was done, present for how the system works. No marketing words, no emoji.

## Structure (keep the headings, in this order)

```
---
lot: LT-NN
titre: ...
date: AAAA-MM-JJ
jalon: M0 | M1 | ... (from pre-dev/10-build-plan.md)
statut: terminé | en cours
---
# LT-NN · Titre
## Résumé                      (5 lignes max : quoi, pourquoi, résultat principal chiffré)
## 1. Contexte et problématique (lien avec le cahier des charges : FP/FC/UC concernés)
## 2. Objectifs                 (mesurables, avec le critère d'acceptation)
## 3. Démarche et méthode       (étapes, outils, pourquoi ce choix plutôt qu'un autre)
## 4. Conception                (diagramme + explication)
## 5. Réalisation               (ce qui a été construit, où dans le dépôt, extraits commentés)
## 6. Vérification et résultats (commandes exécutées, résultats, tableau PASS/FAIL avec source)
## 7. Décisions et justifications (renvoi aux D-NNN de docs/DECISIONS.md)
## 8. Limites et points ouverts
## 9. Ce qu'il faut retenir      (tutor : 3 à 5 idées clés)
## 10. Questions possibles du jury (3 à 6 questions avec réponse courte et source)
## Références
```

## Sources to load

`docs/DECISIONS.md`, `docs/BACKLOG.md`, `pre-dev/10-build-plan.md`, `.agent-hub/events.jsonl` and `CHANGELOG.md` (tasks, dates), `git log --stat`, `reports/junit/*.xml`, `docs/visual/screens/`, the files the work package touched.
