# Section 13: Web devices screen (M6b)

## Overview
Fleet screen (V5 screen 06) Must parts: metric cards, devices table with battery and gain status, sync failures with « Réessayer », patient continuity line.

## Risk: [green]

## Dependencies
- Depends on: 11 · Blocks: 14 · Batch D

## TDD Test Stubs
- Test: UNIT-04 shows « 12 % · bloquée sous 15 % » and « +3,9 % hors tolérance 3 % »
- Test: nurse sees no admin actions and « Réservé à l’administration »

## Tasks

<task type="auto" id="13-01">
  <name>Devices page</name>
  <files>apps/web-nextjs/src/app/(clinic)/devices/page.tsx, apps/web-nextjs/src/features/devices/**</files>
  <action>Server component reading GET /devices; calibration button for ADMIN only. Cut line 1: a plain table is acceptable.</action>
  <verify>web tests + build</verify>
  <done>tests green</done>
</task>
