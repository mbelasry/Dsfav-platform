# Section 05: Nurse screens: capture and queue polish

## Overview
Finish the nurse flow: capture, quality gates, result and queue, with a clear state for every pressure zone and rejection reason.

## Risk: [yellow] - visual work needs human review

## Dependencies
- Depends on: 02 · Blocks: 12 · Week 2

## TDD Test Stubs
- Test: [UC2] each pressure zone shows its color and French message
- Test: [UC3] rejection reasons ARTIFACT and PRESSURE shown with a repositioning counter from 1 to 3
- Test: keyboard-only completion of a capture
- Test: [DISCLAIMER] verbatim on the result

## Tasks

<task type="auto" id="05-01">
  <name>Capture states</name>
  <files>apps/web-nextjs/src/features/capture</files>
  <action>Review each state against design system v4, fix empty, loading and error states, add aria labels.</action>
  <verify>pnpm --filter @dsfav/web test</verify>
  <done>tests green</done>
</task>

<task type="auto" id="05-02">
  <name>Queue and dashboard</name>
  <files>apps/web-nextjs/src/features/queue, apps/web-nextjs/src/app/(clinic)/dashboard</files>
  <action>Status filters, French copy, skeletons, no AI score without evidence.</action>
  <verify>pnpm --filter @dsfav/web test</verify>
  <done>tests green</done>
</task>
