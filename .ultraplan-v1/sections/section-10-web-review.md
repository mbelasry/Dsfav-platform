# Section 10: Web review screens (M5c)

## Overview
Nephrologist screens: patient detail (V5 screen 02), ward dashboard (03), patients list (04).

## Risk: [green]

## Dependencies
- Depends on: 03, 07 · Blocks: 14 · Batch C

## TDD Test Stubs
- Test: [UC8] patient detail lists sessions and comparison bars; empty history message
- Test: [UC9] UNUSUAL_EVOLUTION shows the amber pill, deviation vs threshold, and the explanation sentence with numbers
- Test: follow-up button records an intent and shows « aucune demande n’est envoyée »
- Test: [DISCLAIMER] on detail and dashboard

## Tasks

<task type="auto" id="10-01">
  <name>Patient detail</name>
  <files>apps/web-nextjs/src/app/(clinic)/patients/[idPseudo]/page.tsx, apps/web-nextjs/src/features/patients/**</files>
  <action>V5 screen 02 Must parts: deviation card, dark synthesis card, RMS pill-bar chart with baseline line, 2×2 metrics, notes, follow-up, rebaseline modal (nephro). Forearm visual: static SVG/PNG asset with callout chips (ponytail: no 3D engine; use the generated image asset when available, else a clean SVG).</action>
  <verify>web tests</verify>
  <done>UC8, UC9 green</done>
</task>

<task type="auto" id="10-02">
  <name>Dashboard and patients list</name>
  <files>apps/web-nextjs/src/app/(clinic)/{dashboard,patients}/page.tsx, apps/web-nextjs/src/features/queue/**</files>
  <action>Dashboard: quick-action cards + « Patients à examiner » table from GET /queue (calendar/timeline = Could, cut line 2). Patients list table from GET /patients.</action>
  <verify>web tests + build</verify>
  <done>commit "M5: web screens"</done>
</task>
