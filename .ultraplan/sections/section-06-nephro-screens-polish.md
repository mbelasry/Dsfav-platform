# Section 06: Nephrologist screens: history, baseline, thresholds

## Overview
Patient detail with trend charts, baseline lock status, re-baseline with reason and audit, and the clinical settings page with thresholds marked to calibrate on the bench.

## Risk: [yellow] - clinical wording must stay exact

## Dependencies
- Depends on: 04 · Blocks: 12 · Week 2-3

## TDD Test Stubs
- Test: [UC7] BASELINE_BUILDING n/3 shows no alert
- Test: [UC8] history chart and table agree
- Test: re-baseline requires a reason and shows the audit entry
- Test: thresholds page shows the to-calibrate label

## Tasks

<task type="auto" id="06-01">
  <name>Patient detail trend</name>
  <files>apps/web-nextjs/src/features/patients</files>
  <action>Trend chart over sessions with the baseline band and an accessible data table next to it.</action>
  <verify>pnpm --filter @dsfav/web test</verify>
  <done>tests green</done>
</task>

<task type="auto" id="06-02">
  <name>Settings and re-baseline</name>
  <files>apps/web-nextjs/src/features/settings</files>
  <action>Config editing with version history and audit, re-baseline dialog.</action>
  <verify>pnpm --filter @dsfav/web test</verify>
  <done>tests green</done>
</task>
