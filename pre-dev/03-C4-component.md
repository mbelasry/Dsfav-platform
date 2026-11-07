📁 pre-dev/03-C4-component.md (C4 Level 3 Component Diagram)

# Phase 3 — C4 Level 3 Component Diagram (NestJS + Python DSP Internals)

```mermaid
C4Component
    title C4 Level 3 — Internal Components of NestJS Gateway & Python DSP Engine

    Container_Boundary(nestjs_app, "NestJS Core Backend (apps/api-nestjs)") {
        Component(ws_gw, "DsfavWebSocketGateway", "Socket.io / WSS", "Streams real-time 60fps preview chunks, pressure gate state (UC2/UC3), and battery alerts (UC13).")
        Component(meas_ctrl, "MeasurementsController", "REST Controller", "Handles session init, raw binary upload, and patient history queries (UC1, UC8).")
        Component(sync_svc, "FleetSyncService", "NestJS Service", "Reconciles offline-cached sessions and inter-device calibration offsets across multiple DSFAV units (UC12/FP5).")
        Component(bench_svc, "TrainingBenchService", "NestJS Service", "Computes concordance between Intern palpation inputs and objective DSP features (UC10, UC11).")
        Component(prisma_svc, "PrismaDataService", "ORM Layer", "Enforces strict pseudonymization (UC5/FC1) and persists time-series records.")
    }

    Container_Boundary(python_dsp, "Python DSP & AI Service (apps/dsp-python)") {
        Component(filter_mod, "BandpassFilterStage", "SciPy SOS Butterworth", "Zero-phase 4th-order 15–450 Hz filter removing gravity & high-freq noise.")
        Component(artifact_mod, "MotionArtifactGate", "NumPy Epoch Correlator", "Cross-checks LIS2DW12 movement against ADXL355 epochs and strips corrupted windows (UC4).")
        Component(spectral_mod, "SpectralFeatureExtractor", "SciPy Welch FFT & STFT", "Extracts RMS, Peak-to-Peak, 20-80Hz vs 100-350Hz energy ratio, and 2D STFT spectrogram (UC6).")
        Component(baseline_mod, "BaselineDeviationScorer", "Statistical / Anomaly Engine", "Computes patient-specific Z-score / Mahalanobis drift (UC7) and triggers UC9 alerts.")
    }

    Rel(ws_gw, meas_ctrl, "Forwards completed 30s buffers")
    Rel(meas_ctrl, filter_mod, "POST /internal/v1/process-thrill")
    Rel(filter_mod, artifact_mod, "Passes filtered thrill + LIS2DW12 array")
    Rel(artifact_mod, spectral_mod, "Passes clean concatenated epochs")
    Rel(spectral_mod, baseline_mod, "Passes extracted feature vector")
    Rel(baseline_mod, prisma_svc, "Returns JSON features + alert status")


---

