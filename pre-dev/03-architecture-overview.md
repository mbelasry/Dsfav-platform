📁 pre-dev/03-architecture-and-stack.md

# Phase 3 — System Architecture, Tech Stack & Signal Processing Logic

## 1. Complete Technology Stack

| Layer | Technology | Rationale |
|-------|------------|-----------|
| **Embedded Edge (Hardware)** | **ESP32-C3** (C++ / ESP-IDF) + **ADXL355** + **LIS2DW12** + Force Sensor | Low-cost RISC-V MCU with native Wi-Fi & BLE 5.0 (FC2, FP5). ADXL355 captures micro-vibrations; LIS2DW12 isolates motion artifacts. |
| **Frontend Web App** | **Next.js 15 (App Router, TypeScript)** + Tailwind CSS + Framer Motion + Apache ECharts / Canvas WebGL | High-fps real-time waveform rendering (60fps Canvas), SSR/CSR hybrid for clinical dashboards, shared types with NestJS. |
| **Multi-Platform Ready** | **React Native / Expo** (Future Mobile) consuming the exact same NestJS REST/WS API | Decoupled API-first architecture allows web, tablet, and mobile clients simultaneously. |
| **Core Backend Gateway** | **NestJS (Node.js / TypeScript)** + PostgreSQL (Prisma/TypeORM) + TimescaleDB + Redis (BullMQ) | Modular enterprise architecture handling Auth, RBAC, Device Fleet Sync (`UC12`), WebSocket live streaming, and orchestrating Python DSP workers. |
| **DSP & AI Engine** | **Python 3.11 (FastAPI)** + `NumPy`, `SciPy`, `PyWavelets`, `Scikit-Learn` | Dedicated scientific computing microservice called by NestJS via internal gRPC/HTTP or Redis queue for FFT/STFT, artifact removal, and anomaly scoring. |

---

## 2. End-to-End Programming & Signal Processing Logic Flow (`UC1` → `UC9`)

```mermaid
sequenceDiagram
    autonumber
    actor Nurse as Infirmier
    participant ESP as DSFAV (ESP32-C3)
    participant Web as Next.js Client
    participant Nest as NestJS API Gateway
    participant Py as Python DSP/AI Service
    participant DB as PostgreSQL + S3/MinIO

    Nurse->>Web: Select Patient Pseudonym ID (UC5) & Start Session
    Web->>Nest: POST /api/v1/sessions/init { idPseudo, deviceId }
    Nest-->>ESP: WebSocket / BLE Command: START_PRESSURE_CHECK (UC2)
    
    loop Pressure & Position Gate (UC2 / UC3)
        ESP->>Web: Stream Contact Pressure & Battery Level (UC13)
        alt Pressure Out of Bounds (Too Low or Compressing FAV)
            Web-->>Nurse: Display "Repositionner le capteur" (UC3)
        else Pressure Optimal
            Web-->>Nurse: Lock Green Gate -> Trigger 20-30s Acquisition
        end
    end

    loop 20 to 30 Seconds Acquisition (UC1, UC4)
        ESP->>ESP: Read ADXL355 (3-axis Thrill @ 1kHz) + LIS2DW12 (Arm Motion)
        ESP->>Nest: Stream Chunked Binary Frames (Wi-Fi WS / BLE)
        Nest->>Web: Forward Live Preview Downsampled Waveform
    end

    ESP->>Nest: Acquisition Complete (Raw Payload Uploaded)
    Nest->>Py: POST /internal/dsp/analyze { adxl_raw, lis_raw, patient_baseline }
    
    Note over Py: Python Signal Processing Pipeline (UC4, UC6, UC7)
    Py->>Py: 1. Bandpass Filter (15Hz - 450Hz, 4th-order Butterworth)
    Py->>Py: 2. Artifact Rejection (Cross-correlate LIS2DW12 motion > threshold)
    Py->>Py: 3. Compute Time Features (RMS, Peak Amplitude, Crest Factor)
    Py->>Py: 4. Compute Spectral Features (Welch PSD / FFT, STFT Spectrogram, 100-250Hz Stenosis Band Energy)
    Py->>Py: 5. Baseline Comparison (Z-score / Mahalanobis distance vs Patient Baseline)

    Py-->>Nest: Return { qualityStatus, features, spectrogramUrl, deviationScore, isAnomaly }
    Nest->>DB: Persist Measurement, Update Patient History & Sync Fleet (UC12)
    Nest-->>Web: Emit Session Result + Mandatory Medical Disclaimer (Message 16)
    Web-->>Nurse: Render "Mesure Correcte" OR "Évolution Inhabituelle" (UC9)

3. Python Signal Processing & AI Logic Specification

Step 1: Pre-Processing & Motion Artifact Rejection (UC4)

1.  Input Signals:
      - Primary Thrill S_{thrill}(t) = [x_1(t), y_1(t), z_1(t)] from ADXL355
        (f_s = 1000\text{ Hz}).
      - Reference Motion S_{motion}(t) = [x_2(t), y_2(t), z_2(t)] from LIS2DW12
        (f_s = 200\text{ Hz}, upsampled/aligned).
2.  Vector Magnitude & Filtering:
      - Compute Euclidean magnitude M_{thrill}(t) = \sqrt{x_1^2 + y_1^2 + z_1^2}
        and apply a zero-phase 4th-order Butterworth bandpass filter
        (15\text{ Hz} - 450\text{ Hz}) to remove gravity/respiration (<15 Hz)
        and high-frequency electronic noise.
3.  Sliding-Window Artifact Gate:
      - Segment the 20–30s recording into 1-second epochs with 50% overlap.
      - For each epoch k, compute motion energy E_{motion}(k) from LIS2DW12.
      - If E_{motion}(k) > \theta_{motion}, mark epoch k as corrupted and
        exclude it (écarterArtefacts()).
      - Quality Gate: If < 12\text{ seconds} of clean epochs remain, return
        REJECTED_ARTIFACT and trigger UC3 ("Repositionner le capteur").

Step 2: Feature Extraction (UC6)

On clean epochs, compute:

  - Time Domain:
      - \text{RMS} = \sqrt{\frac{1}{N}\sum_{i=1}^{N} M_{thrill}(i)^2} (reflects
        overall kinetic energy of blood turbulence).
      - \text{Peak-to-Peak Amplitude} and \text{Pulse Periodicity}
        (systolic/diastolic thrill envelope).
  - Frequency Domain (FFT / STFT):
      - Short-Time Fourier Transform (Hann window, 256ms, 75% overlap)
        generating a 2D time-frequency matrix.
      - Low-Frequency Flow Band (E_{low}: 20–80 Hz): Normal laminar/mild
        turbulent fistula flow.
      - High-Frequency Stenosis Band (E_{high}: 100–350 Hz): Vascular narrowing
        increases jet velocity, shifting spectral power upward (high-pitched
        systolic bruit/thrill).
      - Spectral Pitch Ratio (R_{stenosis}):
        R_{stenosis} = \frac{E_{high}}{E_{low} + \epsilon}.

Step 3: Longitudinal Baseline Comparison (UC7 & UC9)

  - Why Personal Baseline? Every FAV has unique anatomy (radio-cephalic vs
    brachio-cephalic, depth, vessel diameter).
  - Baseline Initialization: The first 3 validated post-maturation measurements
    establish the patient's baseline vector \mu_{patient}, \Sigma_{patient} for
    [\text{RMS}, R_{stenosis}, f_{peak}].
  - Deviation Score (écart):
    \Delta_{score} = \sqrt{(x_{current} - \mu_{patient})^T \Sigma_{patient}^{-1} (x_{current} - \mu_{patient})}
  - Decision Rule (alt fragment in Sequence Diagram):
      - If \Delta_{score} \le \text{seuil}: Status = NORMAL ("Mesure correcte").
      - If \Delta_{score} > \text{seuil} (e.g., sudden drop in RMS suggesting
        impending thrombosis, or sharp rise in R_{stenosis} suggesting
        progressive stenosis): Status = ANOMALY_DETECTED ("Évolution
        inhabituelle" — UC9).
  - Explainable AI (Phase 2 Option): Instead of black-box deep learning on small
    datasets, start with deterministic DSP ratios + Isolation Forest / Logistic
    Regression on extracted features so the Nephrologist sees why an alert fired
    (e.g., "RMS dropped 34% and high-frequency energy shifted +45 Hz vs
    baseline").


---


