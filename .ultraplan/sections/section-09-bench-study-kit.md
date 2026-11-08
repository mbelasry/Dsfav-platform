# Section 09: Bench study kit and threshold calibration tooling

## Overview
Everything needed to run M9 the day a device exists: written protocol, data forms, import tool, concordance report, and a tool that proposes thresholds from bench data into configuration.

## Risk: [yellow] - statistics must not overclaim

## Dependencies
- Depends on: 02 · Blocks: 10, 12 · Week 3-4

## TDD Test Stubs
- Test: [UC10] [UC11] concordance report computed from a fixture set
- Test: a threshold proposal never changes config without a Nephrologue approval and an audit event
- Test: import rejects files with any personal-data column

## Tasks

<task type="auto" id="09-01">
  <name>Protocol and forms</name>
  <files>docs/bench-study</files>
  <action>Phantom setup, clamp values 0/30/50/75, palpation scale, data sheet in French.</action>
  <verify>ls docs/bench-study</verify>
  <done>documents present</done>
</task>

<task type="auto" id="09-02">
  <name>Import and analysis</name>
  <files>apps/api-nestjs/src/modules/bench, apps/dsp-python/src/dsfav_dsp</files>
  <action>CSV import, concordance statistics, report endpoint; fixtures labelled synthetic.</action>
  <verify>pnpm --filter @dsfav/api test</verify>
  <done>tests green</done>
</task>

<task type="auto" id="09-03">
  <name>Threshold proposal tool</name>
  <files>apps/api-nestjs/src/modules/config</files>
  <action>Propose thresholds with confidence notes; apply only with approval and an audit event.</action>
  <verify>pnpm --filter @dsfav/api test</verify>
  <done>tests green</done>
</task>
