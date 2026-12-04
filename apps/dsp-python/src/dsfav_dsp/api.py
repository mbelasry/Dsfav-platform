"""FastAPI wrapper: parse the binary protocol payload, run the pipeline, serialize."""

import base64
import os
import struct
from dataclasses import fields
from typing import Any

import numpy as np
from fastapi import FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse
from numpy.typing import NDArray
from pydantic import BaseModel, Field

from dsfav_dsp.ai.classifier import load_model, predict
from dsfav_dsp.ai.features import extract_features as extract_ai_features
from dsfav_dsp.baseline import Baseline, Config, score_against_baseline
from dsfav_dsp.features import extract_features
from dsfav_dsp.filters import bandpass_filter
from dsfav_dsp.longitudinal import (
    DEFAULT_TXT_FS_HZ,
    analyze_thrill_longitudinal,
    parse_txt_packets,
)
from dsfav_dsp.pipeline import CLINICAL_DISCLAIMER, Result, process

HEADER_STRUCT = struct.Struct("<4sHHHII")
HEADER_SIZE = HEADER_STRUCT.size
MAGIC = b"DSFV"
PROTOCOL_VERSION = 1
ADXL_LSB_PER_G = 16_384.0
LIS_LSB_PER_G = 1_024.0
PRESSURE_LSB_PER_KPA = 100.0
PRESSURE_FS_HZ = 10

app = FastAPI(title="DSFAV DSP")


def _invalid_request(field: str, message: str) -> JSONResponse:
    return JSONResponse(
        status_code=422,
        content={
            "code": "INVALID_REQUEST",
            "message_fr": message,
            "retryable": False,
            "field": field,
        },
    )


@app.exception_handler(RequestValidationError)
async def request_validation_error(
    request: Request, exc: RequestValidationError
) -> JSONResponse:
    """Use the service's French error envelope for invalid JSON fields."""
    errors = exc.errors()
    location = errors[0].get("loc", ()) if errors else ()
    field = ".".join(str(part) for part in location if part != "body") or "request"
    return _invalid_request(field, f"Champ {field} manquant ou invalide")


class ProcessThrillRequest(BaseModel):
    """JSON envelope: binary header options, patient baseline, config and base64 payload."""

    header: dict[str, Any] = Field(default_factory=dict)
    baseline: dict[str, Any] | None = None
    config: dict[str, Any] = Field(default_factory=dict)
    raw_b64: str
    ai_enabled: bool = False


def _build_config(values: dict[str, Any]) -> Config:
    allowed = {item.name for item in fields(Config)}
    unknown = sorted(set(values) - allowed)
    if unknown:
        raise ValueError(f"Clé de configuration inconnue : {unknown[0]}")
    try:
        return Config(**{name: float(value) for name, value in values.items()})
    except (TypeError, ValueError) as exc:
        raise ValueError("Configuration invalide") from exc


def _build_baseline(values: dict[str, Any] | None) -> Baseline | None:
    if values is None:
        return None
    allowed = {item.name for item in fields(Baseline)}
    unknown = sorted(set(values) - allowed)
    if unknown:
        raise ValueError(f"Clé de référence inconnue : {unknown[0]}")
    missing = sorted({"rms", "ratio", "dominant_hz"} - set(values))
    if missing:
        raise ValueError(f"Référence patient incomplète : {missing[0]} manquant")
    try:
        return Baseline(
            rms=float(values["rms"]),
            ratio=float(values["ratio"]),
            dominant_hz=float(values["dominant_hz"]),
            rms_std=_optional_float(values.get("rms_std")),
            ratio_std=_optional_float(values.get("ratio_std")),
            dominant_hz_std=_optional_float(values.get("dominant_hz_std")),
        )
    except (TypeError, ValueError) as exc:
        raise ValueError("Référence patient invalide") from exc


def _optional_float(value: Any) -> float | None:
    return None if value is None else float(value)


def _decode_payload(
    raw: bytes,
) -> tuple[NDArray[np.float64], NDArray[np.float64], NDArray[np.float64], int, int]:
    """Decode the 18-byte protocol header and the int16 LE interleaved sensor body."""
    if len(raw) < HEADER_SIZE:
        raise ValueError("En-tête binaire incomplet")
    magic, version, fs_adxl, fs_lis, n_adxl, n_lis = HEADER_STRUCT.unpack_from(raw, 0)
    if magic != MAGIC:
        raise ValueError("Signature binaire invalide (DSFV attendu)")
    if version != PROTOCOL_VERSION:
        raise ValueError(f"Version de protocole non prise en charge : {version}")
    if fs_adxl == 0 or fs_lis == 0:
        raise ValueError("Fréquences d'échantillonnage invalides")

    adxl_bytes = n_adxl * 3 * 2
    lis_bytes = n_lis * 3 * 2
    pressure_count = n_adxl * PRESSURE_FS_HZ // fs_adxl
    expected = HEADER_SIZE + adxl_bytes + lis_bytes + pressure_count * 2
    if len(raw) != expected:
        raise ValueError(
            f"Taille binaire invalide : {len(raw)} octets reçus, {expected} attendus"
        )

    offset = HEADER_SIZE
    adxl = np.frombuffer(raw, dtype="<i2", count=n_adxl * 3, offset=offset).astype(np.float64)
    offset += adxl_bytes
    lis = np.frombuffer(raw, dtype="<i2", count=n_lis * 3, offset=offset).astype(np.float64)
    offset += lis_bytes
    pressure = np.frombuffer(
        raw, dtype="<i2", count=pressure_count, offset=offset
    ).astype(np.float64)

    return (
        adxl.reshape(n_adxl, 3) / ADXL_LSB_PER_G,
        lis.reshape(n_lis, 3) / LIS_LSB_PER_G,
        pressure / PRESSURE_LSB_PER_KPA,
        int(fs_adxl),
        int(fs_lis),
    )


class AnalyzeSamplesRequest(BaseModel):
    """Analyze pre-recorded ESP32 float samples (g) or packetized .txt dump (mg)."""

    samples_g: list[float] | None = None
    txt_content: str | None = None
    fs_hz: float | None = None
    baseline: dict[str, Any] | None = None
    config: dict[str, Any] = Field(default_factory=dict)
    gain: float = 1.0
    ai_enabled: bool = False
    already_filtered: bool = False


def _serialize(result: Result) -> dict[str, Any]:
    payload: dict[str, Any] = {
        "status": result.status,
        "reject_reason": result.reject_reason,
        "clean_seconds": result.clean_seconds,
        "artifact_epochs": result.artifact_epochs,
        "rms": result.rms,
        "p2p": result.p2p,
        "dominant_hz": result.dominant_hz,
        "ratio": result.ratio,
        "deviation": result.deviation,
        "top_feature": result.top_feature,
        "top_change_pct": result.top_change_pct,
        "stft": result.stft.tolist(),
        "explanation": result.explanation,
        "disclaimer": result.disclaimer,
    }
    if result.ai_opinion is not None:
        payload["aiOpinion"] = result.ai_opinion
    if result.thrill_analysis is not None:
        payload["thrill_analysis"] = result.thrill_analysis
    return payload


@app.get("/health")
def health() -> dict[str, str]:
    return {"status": "ok", "service": "dsp"}


@app.post("/internal/v1/process-thrill", response_model=None)
def process_thrill(request: ProcessThrillRequest) -> dict[str, Any] | JSONResponse:
    try:
        raw = base64.b64decode(request.raw_b64, validate=True)
    except ValueError:
        return _invalid_request("raw_b64", "flux binaire base64 invalide")

    try:
        adxl, lis, pressure, fs_adxl, fs_lis = _decode_payload(raw)
    except (TypeError, ValueError) as exc:
        return _invalid_request("raw_b64", str(exc))

    try:
        baseline = _build_baseline(request.baseline)
    except (TypeError, ValueError) as exc:
        return _invalid_request("baseline", str(exc))

    try:
        config = _build_config(request.config)
    except (TypeError, ValueError) as exc:
        return _invalid_request("config", str(exc))

    try:
        device_gain = float(request.header.get("gain", 1.0))
    except (TypeError, ValueError):
        return _invalid_request("header.gain", "gain invalide")

    if device_gain <= 0.0:
        return _invalid_request("header.gain", "gain d'étalonnage invalide")

    result = process(
        adxl,
        lis,
        pressure,
        fs_adxl,
        fs_lis,
        baseline,
        config,
        gain=1.0 / device_gain,
        ai_model=load_model(os.environ["DSFAV_AI_MODEL_PATH"]) if request.ai_enabled and os.getenv("DSFAV_AI_MODEL_PATH") else None,
    )
    return _serialize(result)


@app.post("/internal/v1/analyze-thrill-samples", response_model=None)
def analyze_thrill_samples(request: AnalyzeSamplesRequest) -> dict[str, Any] | JSONResponse:
    if request.gain <= 0.0:
        return _invalid_request("gain", "gain d'étalonnage invalide")

    try:
        baseline = _build_baseline(request.baseline)
    except (TypeError, ValueError) as exc:
        return _invalid_request("baseline", str(exc))

    try:
        config = _build_config(request.config)
    except (TypeError, ValueError) as exc:
        return _invalid_request("config", str(exc))

    correction = 1.0 / request.gain
    if request.txt_content is not None:
        try:
            packets = parse_txt_packets(request.txt_content)
        except ValueError as exc:
            return _invalid_request("txt_content", str(exc))
        fs_hz = float(request.fs_hz or DEFAULT_TXT_FS_HZ)
        signal_mg = packets.ravel() * correction
    elif request.samples_g is not None:
        fs_hz = float(request.fs_hz or 1000.0)
        signal_mg = np.asarray(request.samples_g, dtype=np.float64).ravel() * 1000.0 * correction
    else:
        return _invalid_request("samples_g", "samples_g ou txt_content requis")

    if fs_hz <= 0.0:
        return _invalid_request("fs_hz", "Fréquence d'échantillonnage invalide")

    try:
        thrill_analysis = analyze_thrill_longitudinal(signal_mg, fs_hz)
    except ValueError as exc:
        return _invalid_request("samples_g", str(exc))

    signal_g = signal_mg / 1000.0
    signal_g_centered = signal_g - float(np.mean(signal_g))
    fs_int = max(1, round(fs_hz))
    signal_for_features = (
        signal_g_centered
        if request.already_filtered
        else bandpass_filter(
            signal_g_centered,
            fs=fs_int,
            low_hz=config.filter_low_hz,
            high_hz=config.filter_high_hz,
        )
    )
    features = extract_features(signal_for_features, fs=fs_int, config=config, gain=1.0)
    status, deviation, top_feature, top_change_pct, explanation = score_against_baseline(
        rms=features.rms,
        ratio=features.ratio,
        dominant_hz=features.dominant_hz,
        baseline=baseline,
        config=config,
    )

    ai_opinion: dict[str, object] | None = None
    ai_model = (
        load_model(os.environ["DSFAV_AI_MODEL_PATH"])
        if request.ai_enabled and os.getenv("DSFAV_AI_MODEL_PATH")
        else None
    )
    if ai_model is not None and status != "BASELINE_BUILDING":
        ai_features = extract_ai_features(signal_for_features, fs_int)
        opinion = predict(ai_model, ai_features)
        if opinion is not None:
            baseline_values = (
                {
                    "rms": baseline.rms,
                    "ratio": baseline.ratio,
                    "dominant_hz": baseline.dominant_hz,
                }
                if baseline is not None
                else {}
            )
            contributors = [top_feature] if top_feature else []
            ai_opinion = {
                "level": opinion.level,
                "evidence": {
                    "features": [
                        {"name": name, "value": value} for name, value in opinion.evidence.items()
                    ],
                    "baselineValues": [
                        {"name": name, "value": value} for name, value in baseline_values.items()
                    ],
                    "topContributors": contributors,
                },
                "modelVersion": opinion.model_version,
                "dataLabel": opinion.training_data_label,
            }

    duration_s = float(signal_mg.size / fs_hz)
    result = Result(
        status=status,
        reject_reason=None,
        clean_seconds=duration_s,
        artifact_epochs=[],
        rms=features.rms,
        p2p=features.p2p,
        dominant_hz=features.dominant_hz,
        ratio=features.ratio,
        deviation=deviation,
        top_feature=top_feature,
        top_change_pct=top_change_pct,
        stft=features.stft,
        explanation=explanation,
        disclaimer=CLINICAL_DISCLAIMER,
        ai_opinion=ai_opinion,
        thrill_analysis=thrill_analysis,
    )
    return _serialize(result)
