# Phase 5 — Data Model (ERD), Database Schema & OpenAPI Contract

## 1. Entity-Relationship Diagram (Mermaid ERD)
```mermaid
erDiagram
    USERS {
        uuid id PK
        string email UK
        string password_hash
        enum role "NURSE | NEPHROLOGIST | INTERN | ADMIN"
        string full_name
        timestamp created_at
    }
    PATIENTS_PSEUDO {
        uuid id PK
        string id_pseudo UK "e.g. PT-CAS-8841 (FC1)"
        enum fistula_type "RADIO_CEPHALIC | BRACHIO_CEPHALIC | BRACHIO_BASILIC"
        string arm_side "LEFT | RIGHT"
        jsonb baseline_vector "mean & covariance of first 3 clean sessions"
        boolean baseline_locked
        timestamp created_at
    }
    DEVICES {
        uuid id PK
        string mac_address UK
        string serial_number UK "e.g. DSFAV-UNIT-01"
        float calibration_offset_rms
        int last_battery_pct
        timestamp last_seen_at
    }
    MEASUREMENTS {
        uuid id PK
        uuid patient_id FK
        uuid device_id FK
        uuid operator_id FK
        int duration_sec "20 to 30s"
        float avg_pressure_kpa
        boolean pressure_compliant "UC2"
        float artifact_ratio_pct "UC4 from LIS2DW12"
        float rms_value "UC6"
        float peak_amplitude "UC6"
        float dominant_freq_hz "UC6 FFT"
        float high_low_energy_ratio "UC6 Stenosis index"
        float baseline_deviation_score "UC7 ecart"
        enum alert_status "NORMAL | UNUSUAL_EVOLUTION | REJECTED_QUALITY"
        string raw_signal_s3_uri
        string spectrogram_s3_uri
        timestamp recorded_at
    }
    BENCH_SESSIONS {
        uuid id PK
        uuid intern_id FK
        uuid measurement_id FK
        float pump_flow_ml_min "UC10"
        int clamp_stenosis_pct "0%, 30%, 50%, 75%"
        enum perceived_thrill "NORMAL | WEAK | HYPERPULSATILE | ABSENT"
        float concordance_score "UC11 (0-100%)"
        text intern_notes
        timestamp created_at
    }

    PATIENTS_PSEUDO ||--o{ MEASUREMENTS : "has longitudinal history"
    DEVICES ||--o{ MEASUREMENTS : "captures (FP5)"
    USERS ||--o{ MEASUREMENTS : "operates / reviews"
    USERS ||--o{ BENCH_SESSIONS : "trains on (FP4)"
    MEASUREMENTS ||--o| BENCH_SESSIONS : "benchmarked against"

2. Core API Contract Summary (05-api-contracts/openapi.yaml Specification)

NestJS Public Endpoints (Consumed by Next.js Web & Future Mobile App)

  - POST /api/v1/auth/login → Returns JWT with Role (NURSE, NEPHROLOGIST,
    INTERN).
  - GET /api/v1/patients/:idPseudo/history → (UC8) Returns pseudonymized patient
    metadata, locked baseline parameters, and chronological measurements array
    with baseline_deviation_score.
  - POST /api/v1/measurements/start → (UC1, UC5) Initializes capture session on
    target deviceId for idPseudo.
  - POST /api/v1/measurements/:id/upload-raw → Receives binary accelerometer
    payload (ADXL355 + LIS2DW12 + Pressure), triggers Python DSP service, and
    returns full feature + alert object.
  - POST /api/v1/devices/sync → (UC12 / FP5) Bulk synchronizes offline-cached
    measurements between multiple DSFAV units and returns updated patient
    baselines.
  - POST /api/v1/bench/evaluate → (UC10, UC11) Submits intern's manual palpation
    form alongside bench settings (pump_flow_ml_min, clamp_stenosis_pct) and
    computes objective concordance against DSP output.

Python DSP Internal Microservice Endpoint (Called by NestJS)

  - POST http://dsp-service:8000/internal/v1/process-thrill
      - Request Body:
        {
          "measurement_id": "uuid",
          "fs_adxl": 1000,
          "fs_lis": 200,
          "adxl355_xyz": [[0.012, -0.004, 0.981], "..."],
          "lis2dw12_xyz": [[0.001, 0.002, 1.001], "..."],
          "pressure_kpa": [4.2, 4.3, 4.1],
          "patient_baseline": {
            "rms_mean": 0.145,
            "rms_std": 0.018,
            "stenosis_ratio_mean": 0.32,
            "stenosis_ratio_std": 0.05,
            "threshold_sigma": 2.5
          }
        }
      - Response Body:
        {
          "quality_gate": {
            "passed": true,
            "clean_duration_sec": 24.5,
            "artifact_ratio_pct": 8.2,
            "pressure_compliant": true,
            "message": "Mesure correcte"
          },
          "features": {
            "rms": 0.089,
            "peak_to_peak": 0.412,
            "dominant_freq_hz": 184.5,
            "low_band_energy_20_80hz": 0.41,
            "high_band_energy_100_350hz": 0.59,
            "stenosis_ratio": 1.439
          },
          "baseline_comparison": {
            "deviation_score": 3.84,
            "threshold": 2.5,
            "is_unusual_evolution": true,
            "alert_label": "Évolution inhabituelle",
            "clinical_explanation": "Hausse de +112% du ratio haute-fréquence (100-350Hz) et baisse de -38% de l'énergie RMS par rapport à la baseline du patient.",
            "disclaimer": "Aide à la décision uniquement : la décision d'un examen écho-Doppler reste médicale."
          }
        }


---

