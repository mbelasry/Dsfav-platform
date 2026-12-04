"""Longitudinal thrill analysis ported from suivi_longitudinal.py / .ipynb."""

from collections import Counter
from typing import Any

import numpy as np
from numpy.typing import NDArray
from scipy.signal import spectrogram, welch
from scipy.stats import kurtosis

DEFAULT_TXT_FS_HZ: float = 1560.0
MG_TO_MS2: float = 9.81 / 1000.0

WINDOW_DURATION_S: float = 2.0
WINDOW_OVERLAP: float = 0.5

THRILL_BAND_HZ: tuple[float, float] = (50.0, 400.0)
CENTROID_BAND_HZ: tuple[float, float] = (20.0, 400.0)
SPECTRAL_WINDOW: str = "hamming"

FREQ_MAX_DISPLAY_HZ: float = 400.0
ZOOM_TIME_S: tuple[float, float] = (0.0, 3.0)
SPECTRO_NPERSEG: int = 256
SPECTRO_NOVERLAP: int = 230
PSD_SEGMENT_DURATION_S: float = 8.0
PSD_OVERLAP_S: float = 1.0


def parse_txt_packets(txt_content: str) -> NDArray[np.float64]:
    """Parse ESP32 packetized .txt dump: each line = 1 timestamp + N values in mg."""
    rows: list[list[float]] = []
    for raw_line in txt_content.splitlines():
        parts = raw_line.split()
        if len(parts) < 2:
            continue
        try:
            rows.append([float(token) for token in parts])
        except ValueError:
            continue

    if not rows:
        raise ValueError("Aucune ligne valide : vérifier le format du fichier.")

    modal_length = Counter(len(row) for row in rows).most_common(1)[0][0]
    valid_rows = [row[1:] for row in rows if len(row) == modal_length]
    return np.asarray(valid_rows, dtype=np.float64)


def _downsample_minmax(
    time_s: NDArray[np.float64],
    values: NDArray[np.float64],
    max_points: int = 600,
) -> tuple[list[float], list[float]]:
    """Downsample a 1D trace preserving local min/max peaks per bucket."""
    n = len(values)
    if n == 0:
        return [], []
    if n <= max_points:
        return (
            [round(float(t), 5) for t in time_s],
            [round(float(v), 6) for v in values],
        )

    buckets = max(1, max_points // 2)
    edges = np.linspace(0, n, buckets + 1, dtype=int)
    out_t: list[float] = []
    out_v: list[float] = []
    for i in range(buckets):
        start = int(edges[i])
        end = int(edges[i + 1])
        if end <= start:
            continue
        seg = values[start:end]
        idx_min = start + int(np.argmin(seg))
        idx_max = start + int(np.argmax(seg))
        if idx_min == idx_max:
            out_t.append(round(float(time_s[idx_min]), 5))
            out_v.append(round(float(values[idx_min]), 6))
        elif idx_min < idx_max:
            out_t.extend([round(float(time_s[idx_min]), 5), round(float(time_s[idx_max]), 5)])
            out_v.extend([round(float(values[idx_min]), 6), round(float(values[idx_max]), 6)])
        else:
            out_t.extend([round(float(time_s[idx_max]), 5), round(float(time_s[idx_min]), 5)])
            out_v.extend([round(float(values[idx_max]), 6), round(float(values[idx_min]), 6)])
    return out_t, out_v


def puissance_dans_bande(
    frequences: NDArray[np.float64],
    densite: NDArray[np.float64],
    f_min: float,
    f_max: float,
) -> float:
    """Mean power spectral density between f_min and f_max (Hz)."""
    mask = (frequences >= f_min) & (frequences <= f_max)
    if not np.any(mask):
        return 0.0
    val = float(np.mean(densite[mask]))
    return val if np.isfinite(val) else 0.0


def centroide_spectral(
    frequences: NDArray[np.float64],
    densite: NDArray[np.float64],
    f_min: float,
    f_max: float,
) -> float:
    """Spectral centroid frequency between f_min and f_max (Hz)."""
    mask = (frequences >= f_min) & (frequences <= f_max)
    if not np.any(mask):
        return 0.0
    f = frequences[mask]
    d = densite[mask]
    total = float(np.sum(d))
    if total <= 0.0 or not np.isfinite(total):
        return 0.0
    val = float(np.sum(f * d) / total)
    return val if np.isfinite(val) else 0.0


def _stat_pair(values: list[float]) -> dict[str, float]:
    if not values:
        return {"mean": 0.0, "std": 0.0}
    arr = np.asarray(values, dtype=np.float64)
    mean_val = float(np.mean(arr))
    std_val = float(np.std(arr, ddof=1)) if len(arr) > 1 else 0.0
    return {
        "mean": mean_val if np.isfinite(mean_val) else 0.0,
        "std": std_val if np.isfinite(std_val) else 0.0,
    }


def analyze_thrill_longitudinal(
    signal_mg: NDArray[np.float64],
    fs_hz: float,
    duration_limit_s: float | None = None,
) -> dict[str, Any]:
    """Compute windowed features, summary mean±std, and 6-panel chart series."""
    if fs_hz <= 0.0:
        raise ValueError("Fréquence d'échantillonnage invalide.")

    sig_mg = np.asarray(signal_mg, dtype=np.float64).ravel()
    if duration_limit_s is not None:
        expected = round(duration_limit_s * fs_hz)
        if sig_mg.size > expected:
            sig_mg = sig_mg[:expected]

    window_size = int(WINDOW_DURATION_S * fs_hz)
    step = max(1, int(window_size * (1.0 - WINDOW_OVERLAP)))

    if sig_mg.size < window_size:
        raise ValueError(
            f"Signal trop court ({sig_mg.size / fs_hz:.2f} s) "
            f"pour une fenêtre de {WINDOW_DURATION_S:g} s."
        )

    time_s = np.arange(sig_mg.size, dtype=np.float64) / fs_hz
    acceleration = sig_mg * MG_TO_MS2
    accel_mean = float(np.mean(acceleration))
    acceleration_centered = acceleration - accel_mean

    windows: list[dict[str, float]] = []
    for debut in range(0, acceleration.size - window_size + 1, step):
        segment = acceleration[debut : debut + window_size]
        segment_centered = segment - float(np.mean(segment))

        rms = float(np.sqrt(np.mean(segment_centered**2)))
        peak_to_peak = float(np.max(segment_centered) - np.min(segment_centered))
        kurt = float(kurtosis(segment_centered)) if peak_to_peak > 1e-15 else 0.0
        if not np.isfinite(kurt):
            kurt = 0.0

        frequences, densite = welch(
            segment,
            fs=fs_hz,
            window=SPECTRAL_WINDOW,
            nperseg=len(segment),
        )
        intensite = puissance_dans_bande(frequences, densite, *THRILL_BAND_HZ)
        centroide = centroide_spectral(frequences, densite, *CENTROID_BAND_HZ)

        debut_s = float(debut / fs_hz)
        windows.append(
            {
                "debut_fenetre_s": round(debut_s, 4),
                "milieu_fenetre_s": round(debut_s + WINDOW_DURATION_S / 2.0, 4),
                "rms": rms,
                "peak_to_peak": peak_to_peak,
                "kurtosis": kurt,
                "intensite_thrill": intensite,
                "centroide_hz": centroide,
            }
        )

    summary = {
        "rms": _stat_pair([w["rms"] for w in windows]),
        "peak_to_peak": _stat_pair([w["peak_to_peak"] for w in windows]),
        "kurtosis": _stat_pair([w["kurtosis"] for w in windows]),
        "intensite_thrill": _stat_pair([w["intensite_thrill"] for w in windows]),
        "centroide_hz": _stat_pair([w["centroide_hz"] for w in windows]),
    }

    # 1) Raw signal in mg
    raw_t, raw_v = _downsample_minmax(time_s, sig_mg, max_points=600)

    # 2) Temporal zoom [0, 3] s (centered m/s^2)
    zoom_mask = (time_s >= ZOOM_TIME_S[0]) & (time_s <= ZOOM_TIME_S[1])
    zoom_t, zoom_v = _downsample_minmax(
        time_s[zoom_mask],
        acceleration_centered[zoom_mask],
        max_points=600,
    )

    # 3) Spectrogram (dB, <= 400 Hz)
    nperseg_sp = min(SPECTRO_NPERSEG, acceleration.size)
    noverlap_sp = min(SPECTRO_NOVERLAP, max(0, nperseg_sp - 1))
    f_sp, t_sp, energie = spectrogram(
        acceleration,
        fs=fs_hz,
        nperseg=nperseg_sp,
        noverlap=noverlap_sp,
        window=SPECTRAL_WINDOW,
    )
    freq_mask = f_sp <= FREQ_MAX_DISPLAY_HZ
    db_matrix = 10.0 * np.log10(np.maximum(energie[freq_mask], 0.0) + 1e-20)
    db_matrix = np.nan_to_num(db_matrix, nan=-200.0, posinf=0.0, neginf=-200.0)
    step_t = max(1, int(np.ceil(len(t_sp) / 96))) if len(t_sp) > 0 else 1

    # 4) Welch PSD
    nperseg_psd = min(int(PSD_SEGMENT_DURATION_S * fs_hz), acceleration.size)
    noverlap_psd = min(int(PSD_OVERLAP_S * fs_hz), max(0, nperseg_psd - 1))
    f_psd, d_psd = welch(
        acceleration,
        fs=fs_hz,
        window=SPECTRAL_WINDOW,
        nperseg=nperseg_psd,
        noverlap=noverlap_psd,
    )
    psd_freq_limit = min(fs_hz / 2.0, 500.0)
    psd_mask = f_psd <= psd_freq_limit
    d_psd_clean = np.maximum(np.nan_to_num(d_psd[psd_mask], nan=1e-20), 1e-20)

    return {
        "sample_count": int(sig_mg.size),
        "fs_hz": float(fs_hz),
        "duration_s": float(sig_mg.size / fs_hz),
        "mean_mg": float(np.mean(sig_mg)),
        "summary": summary,
        "windows": windows,
        "charts": {
            "raw_mg": {"time_s": raw_t, "values": raw_v},
            "zoom_centered_ms2": {"time_s": zoom_t, "values": zoom_v},
            "spectrogram_db": {
                "time_s": [round(float(t), 4) for t in t_sp[::step_t]],
                "freq_hz": [round(float(f), 2) for f in f_sp[freq_mask]],
                "db_matrix": np.round(db_matrix[:, ::step_t], 2).tolist(),
            },
            "psd_welch": {
                "freq_hz": [round(float(f), 2) for f in f_psd[psd_mask]],
                "density": [float(d) for d in d_psd_clean],
                "band_low_hz": float(THRILL_BAND_HZ[0]),
                "band_high_hz": float(THRILL_BAND_HZ[1]),
            },
        },
    }
