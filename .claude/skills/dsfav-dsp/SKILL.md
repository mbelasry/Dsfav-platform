---
name: dsfav-dsp
description: Build or change the DSFAV Python signal-processing service (apps/dsp-python, package dsfav_dsp + FastAPI wrapper). Covers the pipeline order, quality gate, features, baseline score, golden tests G1-G9, property tests, performance budget and the reference-code defects to avoid. Use for milestone M2 and any DSP change.
---

# dsfav-dsp

Load `dsfav-context` and `dsfav-tdd` first. Run everything with `uv run` from `apps/dsp-python`.

## Structure

- `src/dsfav_dsp/` is a **pure library**: numpy/scipy in, plain dataclasses out, no FastAPI imports. Suggested modules: `synth.py` (golden generator), `gate.py` (pressure + motion epochs), `filters.py`, `features.py`, `baseline.py`, `pipeline.py`.
- `src/dsfav_dsp/api.py` only parses the request, calls `pipeline.process`, serializes. `POST /internal/v1/process-thrill`, `GET /health`.

## Pipeline order

1. Refuse payload under 10 s (422, "Signal trop court").
2. Per-second pressure check (2.5-9.0 kPa valid) and LIS2DW12 motion epochs (> 0.08 g RMS, 1 s, 50% overlap). A second is clean only if both pass.
3. Clean time < 12 s → `REJECTED_QUALITY` with `reason` ARTIFACT or PRESSURE (low vs high pressure message differs).
4. ADXL355 magnitude, remove mean, Butterworth order 4, 15-450 Hz, `sosfiltfilt`.
5. Features on clean seconds: RMS, peak-to-peak (p99-p1), Welch dominant frequency, energies 20-80 and 100-350 Hz with `np.trapezoid`, ratio, STFT (Hann, 256, 75% overlap) downsampled for the UI.
6. Apply device gain ratio before comparison (calibration is a gain, not an additive offset).
7. Baseline: none or building → no deviation, no alert. Active → z per feature with std floor 5% of mean, score = sqrt(sum z²), compare to the configured threshold, name the feature with the largest |z| and its % change in the explanation.
8. Always return the disclaimer string verbatim.

## Golden and property tests (build plan §5) — write these BEFORE the pipeline

G1 normal · G2 stenotic shift · G3 2 s motion burst (epochs 10-11 only) · G4 15 s motion → rejected ARTIFACT · G5 1.8 and 10.2 kPa → rejected PRESSURE · G6 no baseline → no alert · G7 threshold boundary (equality not unusual) · G8 8 s → refused · G9 determinism. Properties: gain k scales RMS by k only; zero-padding keeps dominant frequency; no NaN ever. Perf: 25 s payload under 1.5 s.

## Defects in the reference code (do not reintroduce)

`np.trapz` (removed in NumPy 2) · non-overlapping epochs · pressure judged on the mean only · hard-coded threshold 2.5 · early return without reason code · invented `measurement_id`. Full list: build plan §7.
