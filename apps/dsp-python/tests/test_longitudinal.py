"""Tests for longitudinal thrill analysis ported from suivi_longitudinal.py."""

import numpy as np
from fastapi.testclient import TestClient

from dsfav_dsp.api import app
from dsfav_dsp.longitudinal import analyze_thrill_longitudinal, parse_txt_packets
from dsfav_dsp.pipeline import CLINICAL_DISCLAIMER

client = TestClient(app)


def test_g1_parse_txt_packets_strips_timestamp_and_ignores_malformed_lines() -> None:
    content = (
        "header_text ignored\n"
        "1000 10.0 20.0 30.0 40.0\n"
        "1005 11.0 21.0\n"
        "1010 15.0 25.0 35.0 45.0\n"
    )

    arr = parse_txt_packets(content)

    assert arr.shape == (2, 4)
    assert np.allclose(arr[0], [10.0, 20.0, 30.0, 40.0])
    assert np.allclose(arr[1], [15.0, 25.0, 35.0, 45.0])


def test_g1_analyze_thrill_longitudinal_windows_summary_and_six_charts() -> None:
    fs = 1000.0
    duration_s = 15.0
    t = np.arange(int(fs * duration_s)) / fs
    rng = np.random.default_rng(7)
    # 120 Hz + 220 Hz thrill signal in mg + DC gravity 1000 mg
    signal_mg = 1000.0 + 4.0 * np.sin(2 * np.pi * 120.0 * t) + 2.0 * np.sin(2 * np.pi * 220.0 * t)
    signal_mg += rng.normal(0.0, 0.4, size=t.size)

    res = analyze_thrill_longitudinal(signal_mg, fs_hz=fs)

    assert res["sample_count"] == 15_000
    assert res["fs_hz"] == 1000.0
    assert np.isclose(res["duration_s"], 15.0)
    assert 995.0 <= res["mean_mg"] <= 1005.0

    # 15 s with 2 s window and 1 s step -> 14 windows (0..13)
    windows = res["windows"]
    assert len(windows) == 14
    assert windows[0]["debut_fenetre_s"] == 0.0
    assert windows[-1]["debut_fenetre_s"] == 13.0

    summary = res["summary"]
    for key in ("rms", "peak_to_peak", "kurtosis", "intensite_thrill", "centroide_hz"):
        assert np.isfinite(summary[key]["mean"])
        assert np.isfinite(summary[key]["std"])
    assert 115.0 <= summary["centroide_hz"]["mean"] <= 210.0

    charts = res["charts"]
    assert len(charts["raw_mg"]["time_s"]) > 0
    assert len(charts["raw_mg"]["values"]) == len(charts["raw_mg"]["time_s"])
    assert len(charts["zoom_centered_ms2"]["time_s"]) > 0
    assert charts["zoom_centered_ms2"]["time_s"][-1] <= 3.0
    assert len(charts["spectrogram_db"]["db_matrix"]) == len(charts["spectrogram_db"]["freq_hz"])
    assert len(charts["psd_welch"]["freq_hz"]) == len(charts["psd_welch"]["density"])
    assert charts["psd_welch"]["band_low_hz"] == 50.0
    assert charts["psd_welch"]["band_high_hz"] == 400.0


def test_g9_disclaimer_analyze_thrill_samples_endpoint_supports_samples_g_and_txt() -> None:
    fs = 1000
    t = np.arange(15 * fs) / fs
    samples_g = (0.004 * np.sin(2 * np.pi * 120.0 * t)).tolist()

    r1 = client.post(
        "/internal/v1/analyze-thrill-samples",
        json={"samples_g": samples_g, "fs_hz": 1000, "already_filtered": True},
    )
    assert r1.status_code == 200
    d1 = r1.json()
    assert d1["disclaimer"] == CLINICAL_DISCLAIMER
    assert d1["thrill_analysis"]["sample_count"] == 15_000
    assert len(d1["thrill_analysis"]["windows"]) == 14

    # Test .txt packet import (1560 Hz, 4 seconds -> 3 windows)
    t_txt = np.arange(4 * 1560) / 1560.0
    sig_mg = 1000.0 + 5.0 * np.sin(2 * np.pi * 150.0 * t_txt)
    lines = []
    for idx in range(0, len(sig_mg), 10):
        chunk = " ".join(f"{val:.4f}" for val in sig_mg[idx : idx + 10])
        lines.append(f"{idx} {chunk}")
    txt_content = "\n".join(lines)

    r2 = client.post(
        "/internal/v1/analyze-thrill-samples",
        json={"txt_content": txt_content, "fs_hz": 1560},
    )
    assert r2.status_code == 200
    d2 = r2.json()
    assert d2["disclaimer"] == CLINICAL_DISCLAIMER
    assert d2["thrill_analysis"]["fs_hz"] == 1560.0
    assert len(d2["thrill_analysis"]["windows"]) == 3
