# Section 03: Offline and session-expiry resilience

## Overview
Prove never-lose-a-session on the web side: a capture survives API loss and an expired login. Decide the browser queue (wire it or remove it) and show the retry in a Playwright test.

## Risk: [red] - touches auth, storage and clinical data integrity

## Dependencies
- Depends on: 01 · Blocks: 04, 12 · Week 1-2

## TDD Test Stubs
- Test: [NO-LOSS] route abort mid-upload, reload, queue retries once, one stored session
- Test: [NO-LOSS] expired token mid-capture, re-login resumes, nothing duplicated
- Test: idempotencyKey reuse never creates a second row
- Test: [DISCLAIMER] still shown on the offline result card

## Tasks

<task type="auto" id="03-01">
  <name>Decide and wire the queue</name>
  <files>apps/web-nextjs/src/libs/offline, apps/web-nextjs/src/features/capture</files>
  <action>Wire libs/offline/queue.ts into the capture result path or delete it; record the decision in DECISIONS.md.</action>
  <verify>pnpm --filter @dsfav/web test</verify>
  <done>web tests green</done>
</task>

<task type="auto" id="03-02">
  <name>Session expiry handling</name>
  <files>apps/web-nextjs/src/features/capture</files>
  <action>On a 401 during a capture (detected in the capture hook; the shared auth files belong to section 13) keep the data, show a French re-login prompt, resume after login.</action>
  <verify>pnpm --filter @dsfav/web test</verify>
  <done>tagged test passes</done>
</task>

<task type="auto" id="03-03">
  <name>Playwright offline scenario</name>
  <files>e2e/tests/offline.spec.ts</files>
  <action>Abort the upload route, reload, assert the queued item syncs once.</action>
  <verify>pnpm e2e</verify>
  <done>offline spec green</done>
</task>
