# Section 15: Academic dossier for v1 (rolling)

## Overview
One academic report per closed milestone, written right after the milestone's commit while the facts are fresh, then the PDFs and the context pack are rebuilt.

## Risk: [green]

## Dependencies
- Depends on: each milestone commit · Closes after 14 · Batch E (rolling from day 1)

## TDD Test Stubs
- Test: every number in each report has a source parenthesis (orchestrator check)
- Test: `pnpm academic` renders with 0 console errors

## Tasks

<task type="auto" id="15-01">
  <name>Reports LT-09 to LT-15</name>
  <files>docs/academic/LT-09-contrat-api.md … LT-15-demonstration-v1.md, docs/academic/00-sommaire.md</files>
  <action>Skill dsfav-academic. LT-09 contrat (M1), LT-10 moteur DSP et tests golden (M2), LT-11 backend, baseline et audit (M3), LT-12 simulateur et temps réel (M4), LT-13 interfaces web (M5), LT-14 synchronisation et hors ligne (M6), LT-15 banc d’essai et démonstration v1 (M7 + S14), including the demo results table and screenshots of each screen.</action>
  <verify>pnpm academic && pnpm context-pack</verify>
  <done>sommaire updated; PDFs and pack regenerated</done>
</task>
