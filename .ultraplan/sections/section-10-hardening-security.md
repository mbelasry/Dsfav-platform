# Section 10: Hardening, security and performance

## Overview
Final robustness: complete authorization matrix, no personal data in logs, body limits, DSP latency under load, dependency audit.

## Risk: [yellow] - cross-cutting

## Dependencies
- Depends on: 09 · Blocks: 12 · Week 4

## TDD Test Stubs
- Test: [AUTHZ-MATRIX] every route for every role
- Test: [PSEUDO-SCAN] schema, contract, fixtures and logs
- Test: DSP stays under 1.5 s with 4 parallel uploads
- Test: invalid and oversized inputs return the contract error body

## Tasks

<task type="auto" id="10-01">
  <name>Authz and PII sweep</name>
  <files>apps/api-nestjs/test</files>
  <action>Extend the matrix to all routes; scan logs and fixtures for personal data.</action>
  <verify>pnpm --filter @dsfav/api test</verify>
  <done>tests green</done>
</task>

<task type="auto" id="10-02">
  <name>Load and limits</name>
  <files>apps/api-nestjs/src/main.ts, apps/dsp-python</files>
  <action>Measure and document limits; fix what breaks.</action>
  <verify>cd apps/dsp-python && uv run pytest</verify>
  <done>perf test green</done>
</task>
