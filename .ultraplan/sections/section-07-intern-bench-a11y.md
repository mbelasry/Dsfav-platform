# Section 07: Intern bench screen and accessibility pass

## Overview
Polish the bench screen and run an accessibility pass over all screens: focus order, contrast, labels, screen-reader names.

## Risk: [green] - mostly review work

## Dependencies
- Depends on: none · Blocks: 12 · Week 3

## TDD Test Stubs
- Test: bench reveal stays hidden until the palpation answer is saved
- Test: an accessibility check finds no serious violation on each main page
- Test: all interactive elements are reachable by keyboard

## Tasks

<task type="auto" id="07-01">
  <name>Bench screen</name>
  <files>apps/web-nextjs/src/features/bench</files>
  <action>Check states and copy; keep the server-enforced reveal.</action>
  <verify>pnpm --filter @dsfav/web test</verify>
  <done>tests green</done>
</task>

<task type="auto" id="07-02">
  <name>Accessibility audit</name>
  <files>apps/web-nextjs/src/components, e2e/tests/a11y.spec.ts</files>
  <action>Add an automated accessibility check to Playwright for the main pages. A new dependency needs the owner's approval first.</action>
  <verify>pnpm e2e</verify>
  <done>a11y spec green</done>
</task>
