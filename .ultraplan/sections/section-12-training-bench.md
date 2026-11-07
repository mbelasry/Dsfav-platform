# Section 12: Training bench (M7)

## Overview
Intern bench sessions: settings, locked palpation, capture through the same pipeline with source BENCH, server-enforced reveal rule, concordance score as a teaching indicator.

## Risk: [yellow] - expected profiles are « à calibrer »; score is pedagogical only

## Dependencies
- Depends on: 07, 03 · Blocks: 14 · Batch D

## TDD Test Stubs
- Test: [UC11] POST /bench/sessions/{id}/capture before palpation → 409 « Décrivez d’abord votre palpation » and NO objective data in the body
- Test: [UC10] full bench flow stores a BenchSession with source BENCH and no patient
- Test: concordance = 60 % category + 25 % intensity + 15 % note per canonical §9; exact match 1.0, adjacent 0.5
- Test: every bench response carries « Simulation sur banc, pas de donnée patient »

## Tasks

<task type="auto" id="12-01">
  <name>Bench API</name>
  <files>apps/api-nestjs/src/modules/bench/**</files>
  <action>Endpoints per canonical §7 Bench. Expected profile table seeded as placeholders labelled « profil attendu : à calibrer ».</action>
  <verify>api tests</verify>
  <done>UC10, UC11 green</done>
</task>

<task type="auto" id="12-02">
  <name>Bench screen</name>
  <files>apps/web-nextjs/src/app/(clinic)/training-bench/page.tsx, apps/web-nextjs/src/features/bench/**</files>
  <action>V5 screen 05 Must parts: settings, locked palpation, blurred objective card until reveal, concordance card, explanation. Cut line 4: if late, ship a plain form.</action>
  <verify>web tests + build</verify>
  <done>commit "M7: training bench"</done>
</task>
