# Section 02: DSP generator + golden tests, red phase (M2a)

## Overview
Write the synthetic signal generator and the 9 golden tests before any pipeline code, so the math is judged by known answers, written by a different agent than the one who implements it.

## Risk: [yellow] - tolerances must match the build plan exactly

## Dependencies
- Depends on: none · Blocks: 04, 06 · Batch A · Agent: dsfav-dsp-tester

## TDD Test Stubs
- Test: generator hits target RMS within 2 % and ratio within 5 % (self-test of synth)
- Test: [G1]..[G9] as in `pre-dev/10-build-plan.md` §5, each also tagged with its UC
- Test: properties (gain k scales RMS only; zero-padding keeps dominant frequency; no NaN)
- Test: performance 25 s payload < 1.5 s (marked `perf`)

## Tasks

<task type="auto" id="02-01">
  <name>Synthetic generator</name>
  <files>apps/dsp-python/src/dsfav_dsp/synth.py, apps/dsp-python/tests/test_synth.py</files>
  <action>Implement build plan §5 formulas with a seeded numpy Generator: thrill(R, rho, f_low, f_high, seconds, fs=1000), motion_burst(start, end) on both ADXL and LIS (LIS RMS > 0.08 g inside), pressure_trace(kpa or per-second list, fs=10), helpers returning arrays shaped (n,3). Small noise on all axes. Self-tests prove R and rho.</action>
  <verify>uv run pytest tests/test_synth.py</verify>
  <done>generator tests pass</done>
</task>

<task type="auto" id="02-02">
  <name>Golden tests G1-G9 and properties (red)</name>
  <files>apps/dsp-python/tests/golden/test_golden.py, apps/dsp-python/tests/test_properties.py, apps/dsp-python/tests/test_performance.py</files>
  <action>One test per row of the G table with the exact tolerances; import `from dsfav_dsp.pipeline import process, Baseline, Config`. Define the expected call signature in a docstring at the top: process(adxl, lis, pressure, fs_adxl, fs_lis, baseline: Baseline|None, config: Config, gain=1.0) -> Result dataclass (status, reject_reason, clean_seconds, artifact_epochs, rms, p2p, dominant_hz, ratio, deviation, top_feature, top_change_pct, stft, explanation, disclaimer). G7 builds a baseline so the score equals the threshold exactly, then ±1e-6. Mark perf test with @pytest.mark.perf.</action>
  <verify>uv run pytest → all golden tests FAIL with ImportError/NotImplementedError, synth tests PASS</verify>
  <done>red output pasted in the report; no pipeline code written</done>
</task>
