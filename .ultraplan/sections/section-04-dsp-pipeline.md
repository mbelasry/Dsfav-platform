# Section 04: DSP pipeline, green phase (M2b)

## Overview
Implement the signal pipeline until every golden test from S02 passes, then expose it through FastAPI.

## Risk: [red] - clinical math; tests decide, not the implementer

## Dependencies
- Depends on: 02 · Blocks: 07 · Batch B

## TDD Test Stubs
- Test: G1-G9, properties and perf from S02 (must turn green unchanged)
- Test: POST /internal/v1/process-thrill with the binary header from the protocol returns the result JSON with `disclaimer`

## Tasks

<task type="auto" id="04-01">
  <name>Gate, filter, features</name>
  <files>apps/dsp-python/src/dsfav_dsp/{gate.py,filters.py,features.py}</files>
  <action>Per `.claude/skills/dsfav-dsp/SKILL.md` order: refuse <10 s; per-second pressure validity 2.5-9.0; LIS motion epochs 1 s with 50 % overlap (> config.motion_g RMS); a second is clean if no overlapping epoch is dirty and pressure valid; clean < config.min_clean_s → REJECTED_QUALITY with reason (PRESSURE if pressure caused more invalid seconds, else ARTIFACT). Butterworth 4, 15-450 Hz, sosfiltfilt on magnitude minus mean. Welch nperseg 1024; np.trapezoid; STFT Hann 256, 75 % overlap, keep ≤ 400 Hz, downsample time ×4.</action>
  <verify>uv run pytest -k "G3 or G4 or G5 or G8"</verify>
  <done>gate goldens green</done>
</task>

<task type="auto" id="04-02">
  <name>Baseline score and pipeline</name>
  <files>apps/dsp-python/src/dsfav_dsp/{baseline.py,pipeline.py}</files>
  <action>Gain divides features before comparison. No baseline → status BASELINE_BUILDING, deviation None. Else z per feature with std floor 5 % of mean, deviation = sqrt(sum z²); above threshold → TO_CONFIRM (the API decides UNUSUAL_EVOLUTION from the previous session, ponytail: persistence lives where history lives); equality is not above. Explanation in French naming the top feature and its % change, citing numbers.</action>
  <verify>uv run pytest (all, including perf)</verify>
  <done>all goldens + properties + perf green; mypy and ruff clean</done>
</task>

<task type="auto" id="04-03">
  <name>FastAPI endpoint</name>
  <files>apps/dsp-python/src/dsfav_dsp/api.py, apps/dsp-python/tests/test_api.py</files>
  <action>POST /internal/v1/process-thrill: body = raw binary per protocol + query/JSON header with baseline and config (multipart or JSON with base64; pick JSON {header, baseline, config, raw_b64} for simplicity). Parse, call process, return JSON. 422 with message_fr on malformed input.</action>
  <verify>uv run pytest tests/test_api.py</verify>
  <done>endpoint test green; commit "M2: DSP engine"</done>
</task>
