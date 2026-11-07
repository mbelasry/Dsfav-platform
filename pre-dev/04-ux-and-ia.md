📁 pre-dev/04-ux-and-ia.md

# Phase 4 — UX Information Architecture, User Journeys & Screen Inventory

## 1. Site Map & Navigation Hierarchy
```mermaid
graph TD
    Root["/ (Auth & Role Router)"] --> Nurse["/capture (Nurse Live Acquisition - UC1..UC5)"]
    Root --> Nephro["/dashboard (Nephrologist Triage Overview - UC8, UC9)"]
    Nephro --> PatientDetail["/patients/[idPseudo] (Longitudinal FAV Insights - UC6..UC9)"]
    Root --> Intern["/training-bench (Intern Hemodynamic Bench - UC10, UC11)"]
    Root --> Fleet["/devices (Multi-DSFAV Sync & Battery Hub - UC12, UC13)"]

2. User Journey Map — Routine Measurement & Alert Flow (UC1 → UC9)

flowchart LR
    A[Infirmier selects PT-CAS-8841] --> B[Places DSFAV on skin above FAV]
    B --> C{UC2: Pressure & Position Check}
    C -- "Pression > 10 kPa (Compression) or < 2 kPa" --> D["UC3: UI Banner 'Repositionner le capteur'"]
    D --> B
    C -- "Recommended (3.0 - 8.5 kPa, tolerated 2.5 - 9.0; see 09-canonical-spec.md section 2)" --> E[UC1: 20-30s Acquisition Loop]
    E --> F[UC4: LIS2DW12 filters arm motion epochs]
    F --> G[UC6/UC7: Python extracts FFT/STFT & compares to Baseline]
    G --> H{Deviation > Threshold?}
    H -- "No (écart ≤ seuil)" --> I["Green State: 'Mesure correcte'"]
    H -- "Yes (écart > seuil)" --> J["UC9 Amber State: 'Évolution inhabituelle'"]
    I --> K[UC12: Auto-sync via Wi-Fi to Central Server]
    J --> K
    K --> L["Néphrologue reviews /patients/[idPseudo] & decides on Echo-Doppler"]

3. Complete Screen Inventory & States

| Screen                        | Route                  | Role              | UI States (Empty / Loading / Error / Success)                                                                                                                                                                                                                       |
| ----------------------------- | ---------------------- | ----------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **01. Live Capture Station**  | `/capture`             | Infirmier         | **Idle:** Waiting for ESP32 BLE/Wi-Fi handshake.<br>**Pressure Gate (`UC2`):** Real-time spring gauge.<br>**Error (`UC3`):** Red/Amber shake banner if FAV compressed or excessive arm motion.<br>**Success:** Instant RMS + Baseline badge + mandatory disclaimer. |
| **02. Patient FAV Insights**  | `/patients/[idPseudo]` | Néphrologue       | **Empty (`UC8 Alt`):** "Aucun historique — Réaliser une 1ère mesure de baseline".<br>**Baseline Building:** "1/3 mesures de référence".<br>**Active Monitoring:** DocuVerse anatomical arm map + STFT heatmap + baseline sliders.                                   |
| **03. Intern Training Bench** | `/training-bench`      | Interne           | **Setup (`UC10`):** Pump mL/min & stenosis % selectors.<br>**Blind Palpation:** Intern inputs tactile sensation before seeing DSP.<br>**Reveal (`UC11`):** Split-screen concordance score + turbulence explanation.                                                 |
| **04. Fleet & Battery Hub**   | `/devices`             | Admin / Infirmier | **Online (`UC12`):** Green sync pills.<br>**Offline Cached:** "3 mesures en local — en attente Wi-Fi".<br>**Low Battery (`UC13`):** Amber warning `<20%` blocking new session start.                                                                                |


---


