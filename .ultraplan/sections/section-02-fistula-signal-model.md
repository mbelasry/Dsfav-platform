# Section 02: Realistic fistula signal model

## Overview
Make the virtual device believable: flow rate, stenosis percent and noise shape the thrill signal so the demo shows a real trend from healthy to stenotic. Synthetic data, always labelled as such.

## Risk: [yellow] - model realism is a modelling choice, not a clinical fact

## Dependencies
- Depends on: none · Blocks: 03, 09, 12 · Week 1

## TDD Test Stubs
- Test: [G1] healthy preset stays NORMAL against its baseline
- Test: [G2] stenosis 75 percent raises the ratio and shifts the dominant frequency in the documented direction
- Test: [UC9] a progressive scenario reaches TO_CONFIRM then UNUSUAL_EVOLUTION
- Test: determinism: the same seed gives the same signal

## Tasks

<task type="auto" id="02-01">
  <name>Parametric model</name>
  <files>apps/dsp-python/src/dsfav_dsp/synth.py, apps/dsp-python/tests/test_synth.py</files>
  <action>Add flow, stenosisPct and noise parameters with documented formulas and a seed. Keep the golden generator API unchanged.</action>
  <verify>cd apps/dsp-python && uv run pytest</verify>
  <done>golden tests untouched and green</done>
</task>

<task type="auto" id="02-02">
  <name>Scenario presets in the simulator</name>
  <files>scripts/simulator/src/dsfav_sim</files>
  <action>Add presets healthy, mild, moderate, severe and progressive-4-weeks; CLI flag --scenario.</action>
  <verify>cd scripts/simulator && uv run pytest</verify>
  <done>simulator tests green</done>
</task>

<task type="auto" id="02-03">
  <name>Label synthetic data</name>
  <files>docs/protocol/device-protocol.md, docs/ARCHITECTURE.md</files>
  <action>State in the docs that all signals are synthetic and no clinical claim follows (AGENTS rule 10).</action>
  <verify>grep -n synthetic docs/ARCHITECTURE.md</verify>
  <done>sentence present</done>
</task>
