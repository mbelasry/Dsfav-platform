# Section 07: Measurement pipeline, baseline lifecycle, audit (M3b)

## Overview
The heart of v1: create a measurement, receive the raw upload, call the DSP, persist every attempt, build and lock the baseline, apply the two-session persistence rule, and serve history, notes, follow-up intents and re-baseline with audit.

## Risk: [red] - clinical rules and data integrity

## Dependencies
- Depends on: 04, 05 · Blocks: 08, 10, 11, 12 · Batch C

## TDD Test Stubs
- Test: [UC6] upload G1 signal → features match within golden tolerances through the HTTP API (real DSP container)
- Test: [UC7] sessions 1-3 valid → BASELINE_BUILDING n/3, no alert; after 3rd → BaselineVersion locked; a 4th never changes it; rejected attempts do not count
- Test: [UC9] first session above threshold → TO_CONFIRM; second consecutive → UNUSUAL_EVOLUTION; a normal session in between resets
- Test: [UC8] history returns sessions newest first, empty history returns []
- Test: [UC3] rejected attempt stored with rejectReason; 3rd rejection on the same patient+session flow → abandoned « non exploitable »
- Test: rebaseline by nephro archives old version + AuditEvent; by nurse → 403
- Test: [DISCLAIMER] every measurement response has the exact string

## Tasks

<task type="auto" id="07-01">
  <name>Create, upload, analyse, persist</name>
  <files>apps/api-nestjs/src/modules/measurements/**</files>
  <action>POST /measurements creates row INIT (patient required unless source BENCH). PUT raw: validate header, store bytes, load active ConfigVersion + device gain + baseline, call DSP_URL, map result, persist status/reason/features/durations/configVersionId, return result. DSP down → 503 retryable, row stays INIT (never lost). Abandon endpoint.</action>
  <verify>api integration tests with the real DSP (compose service or spawned uvicorn)</verify>
  <done>UC6, UC3 tests green</done>
</task>

<task type="auto" id="07-02">
  <name>Baseline lifecycle and persistence rule</name>
  <files>apps/api-nestjs/src/modules/baseline/**</files>
  <action>Exactly build plan §6 + canonical §4. Status decision: DSP returns TO_CONFIRM when above threshold; API upgrades to UNUSUAL_EVOLUTION if the previous accepted session of that patient was also above (config.consecutive = 2). Rebaseline endpoint (NEPHROLOGIST) with required reason.</action>
  <verify>UC7, UC9 tests</verify>
  <done>green</done>
</task>

<task type="auto" id="07-03">
  <name>History, queue, notes, follow-up, audit</name>
  <files>apps/api-nestjs/src/modules/{audit,config}/**, apps/api-nestjs/src/modules/measurements/review.controller.ts</files>
  <action>GET /patients/{id}/history, GET /queue (today, grouped by status), GET /measurements/{id} (inspector incl. stft), notes (append-only), follow-up intents (records intent, sends nothing), GET /config/active. AuditEvent writer used by baseline, calibration, sync overrides.</action>
  <verify>UC8 tests + full api suite</verify>
  <done>commit "M3: backend core"</done>
</task>
