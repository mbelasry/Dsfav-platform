# Phase 3 — C4 Architecture Diagrams

## 1. C4 Level 1 — System Context Diagram
```mermaid
C4Context
    title System Context Diagram — DSFAV Ecosystem
    Person(nurse, "Infirmier (Dialysis Nurse)", "Performs 20-30s routine FAV thrill capture before dialysis (UC1).")
    Person(nephro, "Néphrologue", "Reviews longitudinal history, spectrograms & baseline deviations (UC8).")
    Person(intern, "Interne (Medical Intern)", "Trains on phantom flow bench comparing palpation to objective DSP (UC10).")
    Person_Ext(patient, "Patient (FAV)", "Physical subject whose arteriovenous fistula thrill is measured non-invasively.")
    
    System(dsfav, "DSFAV Platform", "Low-cost handheld vibration sensor + Next.js/NestJS/Python clinical monitoring & training suite.")
    System_Ext(other_dsfav, "Autre DSFAV Units", "Peer handheld devices in the clinic synchronizing patient history via Wi-Fi (UC12).")

    Rel(nurse, dsfav, "Places sensor, verifies pressure, triggers capture", "Touch / Web UI")
    Rel(dsfav, patient, "Reads cutaneous vibration & contact pressure", "ADXL355 / Force Sensor")
    Rel(nephro, dsfav, "Consults longitudinal baseline trends & alerts", "HTTPS Web App")
    Rel(intern, dsfav, "Compares manual palpation vs STFT metrics on bench", "HTTPS Web App")
    Rel(other_dsfav, dsfav, "Exchanges & reconciles pseudonymized patient records", "HTTPS / REST / WS")

2. C4 Level 2 — Container Diagram

C4Container
    title Container Diagram — DSFAV Full-Stack Architecture (Next.js + NestJS + Python + ESP32-C3)
    
    Person(nurse, "Infirmier", "Point-of-care operator")
    Person(nephro, "Néphrologue", "Clinical reviewer")
    Person(intern, "Interne", "Bench trainee")

    System_Boundary(edge, "DSFAV Handheld Hardware") {
        Container(esp32, "ESP32-C3 Firmware", "C++ / ESP-IDF", "Samples ADXL355 (1kHz), LIS2DW12 (200Hz), Pressure & Battery. Streams via Wi-Fi/BLE.")
    }

    System_Boundary(cloud, "DSFAV Central Clinic Server") {
        Container(nextjs, "Next.js 15 Web Application", "TypeScript, Tailwind, ECharts, Framer Motion", "Multi-role responsive UI for Nurse capture, Nephrologist analytics, and Intern bench training.")
        Container(nestjs, "NestJS Core Backend & Gateway", "Node.js, TypeScript, Socket.io, Prisma", "Handles Auth, RBAC, Pseudonymization (UC5), Device Fleet Sync (UC12), and orchestrates DSP jobs.")
        Container(py_dsp, "Python DSP & AI Engine", "Python 3.11, FastAPI, SciPy, NumPy, Scikit-Learn", "Executes artifact rejection (UC4), RMS/FFT/STFT extraction (UC6), and baseline scoring (UC7).")
        ContainerDb(postgres, "PostgreSQL + TimescaleDB", "Relational & Time-Series DB", "Stores pseudonymized patients, baselines, feature vectors, and audit logs.")
        ContainerDb(minio, "MinIO / S3 Object Storage", "Blob Storage", "Stores raw `.bin`/`.npz` 30s accelerometer waveforms and generated STFT spectrogram tensors.")
        ContainerDb(redis, "Redis & BullMQ", "In-Memory Queue & PubSub", "Manages real-time WebSocket state and async Python DSP job queues.")
    }

    Rel(esp32, nestjs, "Streams telemetry & uploads 30s raw buffers", "WSS / HTTPS (TLS 1.3)")
    Rel(nurse, nextjs, "Operates live capture & pressure gate", "HTTPS / WSS")
    Rel(nephro, nextjs, "Analyzes longitudinal FAV evolution", "HTTPS")
    Rel(intern, nextjs, "Logs palpation & views bench concordance", "HTTPS")
    Rel(nextjs, nestjs, "REST API calls & live WebSocket subscriptions", "JSON / WSS")
    Rel(nestjs, py_dsp, "Dispatches raw signal buffers for analysis", "Internal HTTP / Redis Queue")
    Rel(nestjs, postgres, "Reads/Writes patient history & baselines", "Prisma TCP")
    Rel(py_dsp, minio, "Reads/Writes raw waveforms & STFT matrices", "S3 API")


---

