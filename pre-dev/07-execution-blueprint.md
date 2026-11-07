📁 pre-dev/07-execution-blueprint.md

# Phase 7 — Step-by-Step Execution Blueprint & Monorepo Structure

## 1. Recommended Repository Structure
```text
dsfav-platform/
├── apps/
│   ├── web-nextjs/              # Next.js 15 App Router (Nurse, Nephrologist, Intern UI)
│   ├── api-nestjs/              # NestJS Core API, WebSockets, Auth, Device Sync
│   └── dsp-python/              # FastAPI + SciPy/NumPy Signal Processing & AI Service
├── firmware/
│   └── esp32c3-dsfav/           # ESP-IDF / PlatformIO C++ firmware (ADXL355 + LIS2DW12)
├── packages/
│   └── shared-types/            # Shared TypeScript DTOs & OpenAPI schemas
├── pre-dev/                     # Complete Pre-Dev Documentation
├── artifacts/                   # App Design Prompt Factory Outputs
└── docker-compose.yml           # Postgres, Redis, MinIO, NestJS, Python DSP, Next.js

2. Atomic Build Steps

  - Step 1 (Database & NestJS Core): Initialize Prisma schema (PATIENTS_PSEUDO,
    DEVICES, MEASUREMENTS, BENCH_SESSIONS), JWT Auth, and Role Guards.
  - Step 2 (Python DSP Microservice): Build FastAPI /internal/v1/process-thrill
    implementing Butterworth bandpass filtering, LIS2DW12 motion epoch rejection
    (UC4), Welch FFT/STFT spectrogram generation (UC6), and baseline Z-score
    deviation (UC7).
  - Step 3 (ESP32-C3 Firmware & Simulator): Build SPI driver for ADXL355 (1kHz)
    + LIS2DW12 (200Hz) + WebSocket binary streamer, plus a Python/Node virtual
    hardware simulator so frontend/backend devs can test without physical
    hardware connected.
  - Step 4 (Next.js Clinical UI): Implement the 5 core screens following the
    DocuVerse/SynthCare aesthetic and real-time 60fps Canvas waveforms.


---
---


