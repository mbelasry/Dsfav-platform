# Section 04: Fleet, sync and calibration screens

## Overview
Admin and nephrologist see device health, last sync, failed items with a retry button, calibration history and battery trend.

## Risk: [yellow] - depends on the new summary fields

## Dependencies
- Depends on: 01, 03 · Blocks: 06, 12 · Week 2

## TDD Test Stubs
- Test: [UC12] a failed sync item shows a retry action and the count updates
- Test: [AUTHZ-MATRIX] only admin sees calibration controls
- Test: empty fleet shows a French empty state

## Tasks

<task type="auto" id="04-01">
  <name>Fleet view</name>
  <files>apps/web-nextjs/src/features/devices, apps/web-nextjs/src/app/(clinic)/devices</files>
  <action>Table with TanStack Table: device, battery, last sync, failed items, gain; retry button calls the retry route.</action>
  <verify>pnpm --filter @dsfav/web test</verify>
  <done>tests green</done>
</task>

<task type="auto" id="04-02">
  <name>Calibration history</name>
  <files>apps/web-nextjs/src/features/devices</files>
  <action>Show audit-backed calibration history per device with reason and operator role.</action>
  <verify>pnpm --filter @dsfav/web test</verify>
  <done>tests green</done>
</task>
