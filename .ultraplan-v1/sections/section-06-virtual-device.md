# Section 06: Virtual device simulator (M4a)

## Overview
A command-line virtual DSFAV unit that speaks the exact device protocol, so every layer runs without hardware. It reuses the S02 generator so its signals have known features.

## Risk: [yellow] - must match the protocol byte for byte

## Dependencies
- Depends on: 01 (protocol), 02 (synth) · Blocks: 08 · Batch B

## TDD Test Stubs
- Test: binary encoder round-trips (encode → decode equals input within 1 LSB)
- Test: each scenario flag produces the intended telemetry (low pressure 1.8 kPa, high 10.2, motion burst 10-12 s, heavy motion 15 s, drop connection at 14 s, battery 17 % and 12 %, stenotic signal)

## Tasks

<task type="auto" id="06-01">
  <name>Encoder and scenarios</name>
  <files>scripts/simulator/dsfav_sim/{protocol.py,scenarios.py}, scripts/simulator/tests/test_protocol.py</files>
  <action>Python package under uv (pyproject in scripts/simulator, depends on the local dsfav-dsp package for synth, plus websockets, httpx). Scenarios: normal, stenotic, low-pressure, high-pressure, motion-short, motion-heavy, drop, battery-low, battery-critical.</action>
  <verify>uv run pytest (in scripts/simulator)</verify>
  <done>encoder and scenario tests green</done>
</task>

<task type="auto" id="06-02">
  <name>CLI device</name>
  <files>scripts/simulator/dsfav_sim/cli.py, scripts/simulator/README.md</files>
  <action>`uv run dsfav-sim --device DSFAV-UNIT-01 --scenario normal --api http://localhost:3001` connects /ws/device/{id}, streams telemetry and preview, waits for captureStart, generates 25 s, uploads raw to PUT /measurements/{id}/raw with the device token, prints the result. `--headless-capture --patient PT-CAS-8841 --user nurse` also creates the measurement itself (for tests without the web).</action>
  <verify>CLI runs against Prism mock with --dry-run printing frames</verify>
  <done>README lists every scenario; root script `pnpm sim` added via the orchestrator</done>
</task>
