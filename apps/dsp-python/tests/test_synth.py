import numpy as np

from dsfav_dsp.synth import motion_burst, pressure_trace, thrill


def test_thrill_matches_requested_rms_and_band_ratio() -> None:
    signal = thrill(0.145, 0.32, 68, 180, 25, seed=7)
    assert signal.shape == (25_000, 3)
    centered = signal[:, 0] - signal[:, 0].mean()
    rms = float(np.sqrt(np.mean(centered**2)))
    frequencies = np.fft.rfftfreq(len(centered), d=1 / 1000)
    power = np.abs(np.fft.rfft(centered)) ** 2
    low = power[(frequencies >= 20) & (frequencies <= 80)].sum()
    high = power[(frequencies >= 100) & (frequencies <= 350)].sum()
    assert abs(rms / 0.145 - 1) <= 0.02
    assert abs((high / low) / 0.32 - 1) <= 0.05


def test_motion_burst_marks_lis_motion_over_threshold() -> None:
    adxl, lis = motion_burst(10, 12, seconds=25, seed=8)
    assert adxl.shape == (25_000, 3)
    assert lis.shape == (5_000, 3)
    assert np.sqrt(np.mean(lis[2_000:2_400] ** 2)) > 0.08


def test_pressure_trace_accepts_constant_and_per_second_values() -> None:
    assert pressure_trace(5.0).shape == (250,)
    trace = pressure_trace([2.0, 5.0], seconds=2)
    assert trace.shape == (20,)
    assert np.all(trace[:10] < 2.5)
    assert np.all(trace[10:] == 5.0)
