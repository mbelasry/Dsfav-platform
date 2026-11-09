# DSFAV Demo Guide

DSFAV is a **decision aid, never a diagnosis**. Every screen, report, and API response that presents a measurement displays the mandatory disclaimer:
> *Aide à la décision uniquement : la décision d’un examen écho-Doppler reste médicale.*

All signals and sessions used during the demonstration are **synthetic** (generated via deterministic physical models in the simulator and seeded into the development environment).

---

## 1. Quick Start Commands

The demonstration environment is operated with three primary commands:

### Command 1: Start Stack
Starts PostgreSQL (if not already running), applies Prisma migrations, and verifies or starts DSP, API, and Next.js web services:
```bash
pnpm demo:up
```

### Command 2: Reset & Reseed Demo Data
Safely clears polluted test sessions, restores baseline seed configurations, and creates a realistic 6-week clinical history for patient `PT-CAS-8841` and baseline-building sessions for `PT-CAS-4471`:
```bash
pnpm demo:reset -- --yes
```
*(Or run separately: `node scripts/demo/reset-demo.mjs --yes && node scripts/demo/seed-demo-sessions.mjs`)*

### Command 3: Virtual Device Simulator
Simulates handheld DSFAV device captures using the command-line simulator under `uv`:
```bash
# Set device tokens for authentication
export DEVICE_TOKENS="DSFAV-UNIT-01=dev-token-unit-01,DSFAV-UNIT-02=dev-token-unit-02,DSFAV-UNIT-03=dev-token-unit-03,DSFAV-UNIT-04=dev-token-unit-04"

# Execute a headless capture scenario (e.g. normal, stenotic, low-pressure, motion-heavy)
uv run --project scripts/simulator dsfav-sim --device DSFAV-UNIT-01 --scenario normal --api http://localhost:3101 --speed 50 --headless-capture --patient PT-CAS-8841 --user nurse --password demo1234
```

---

## 2. Service Endpoints & Demo Credentials

| Service | Address | Notes |
|---|---|---|
| **Web Application** | `http://localhost:3000` | Responsive touch-first UI (Nurse, Nephrologist, Intern, Admin) |
| **NestJS API** | `http://localhost:3101` | REST endpoints, WebSocket relay, JWT authentication |
| **Python DSP Service** | `http://localhost:8010` | Signal processing: filtering, STFT, Welch PSD, feature extraction |
| **PostgreSQL Database** | `localhost:5433` | Database `dsfav` (container `dsfav-postgres-1`) |

### Demo Accounts (Password: `demo1234`)
- **Infirmier (Nurse):** `nurse@dsfav.local` &rarr; Home: `/capture`
- **Néphrologue (Nephrologist):** `nephro@dsfav.local` &rarr; Home: `/dashboard`
- **Interne (Intern):** `intern@dsfav.local` &rarr; Home: `/training-bench`
- **Administrateur (Admin):** `admin@dsfav.local` &rarr; Home: `/devices`

---

## 3. The 8-Step Demonstration Script

Follow this script during presentations to demonstrate all key clinical workflows and safety gates.

### Step 1: Authentication & Patient Overview
- **Actor:** Infirmier (`nurse@dsfav.local`) or Néphrologue (`nephro@dsfav.local`)
- **Screen:** `/login` &rarr; `/patients`
- **Action:** Log in with seeded credentials. Navigate to the Patients list.
- **Expected Screen:**
  - `PT-CAS-8841`: Radio-cephalic left arm, established baseline locked (`3/3 sessions conformes`).
  - `PT-CAS-4471`: Brachio-cephalic right arm, baseline building (`2/3 sessions`).
  - No personal identifiable information (PII) is shown anywhere on screen (pseudo IDs only).

### Step 2: Normal Measurement on Established Baseline
- **Actor:** Infirmier (`nurse@dsfav.local`)
- **Screen:** `/capture`
- **Action:** Select patient `PT-CAS-8841`. Run a normal capture (live via web or via simulator `scenario normal`).
- **Expected Screen:**
  - Real-time pressure gauge confirms compliant contact pressure (3.0–8.5 kPa green zone).
  - 25-second capture completes and displays the Result Card.
  - Status badge: `NORMAL` (green).
  - Signal features: RMS ~0.145 g, dominant frequency ~68 Hz, high/low energy ratio ~0.32.
  - Verbatim medical disclaimer displayed prominently at the bottom:
    *Aide à la décision uniquement : la décision d’un examen écho-Doppler reste médicale.*

### Step 3: Low Pressure Quality Gate & Recovery
- **Actor:** Infirmier (`nurse@dsfav.local`)
- **Screen:** `/capture`
- **Action:** Simulate a capture with insufficient pressure (`scenario low-pressure`, ~1.8 kPa).
- **Expected Screen:**
  - Pressure indicator shows red/blocked zone (< 2.5 kPa).
  - Quality gate rejects the capture: `REJECTED_QUALITY` with reason `PRESSURE`.
  - Repositioning instruction displayed to the nurse.
  - Nurse corrects position; subsequent capture with normal pressure succeeds cleanly.

### Step 4: Transient Motion Filtering
- **Actor:** Infirmier (`nurse@dsfav.local`)
- **Screen:** `/capture`
- **Action:** Simulate a short patient movement burst (`scenario motion-short`, 2 seconds of arm movement).
- **Expected Screen:**
  - Accelerometer motion gate flags the affected 1-second epochs (> 0.08 g RMS).
  - Since clean duration is 23 s (well above the 12 s required floor), the capture passes.
  - Result Card is displayed with compliant quality badge.

### Step 5: Heavy Motion Quality Rejection
- **Actor:** Infirmier (`nurse@dsfav.local`)
- **Screen:** `/capture`
- **Action:** Simulate heavy patient movement (`scenario motion-heavy`, 15 seconds of movement).
- **Expected Screen:**
  - Clean signal duration falls below 12 seconds.
  - Quality gate rejects the capture: `REJECTED_QUALITY` with reason `ARTIFACT`.
  - No deviation score or false alert is calculated on corrupted data.

### Step 6: Stenosis Progression & Sequential Alerts
- **Actor:** Infirmier (`nurse@dsfav.local`)
- **Screen:** `/capture`
- **Action:** Run sequential captures with progressive high-frequency thrill elevation (`scenario stenotic` or `mild`/`moderate`).
- **Expected Screen:**
  - Capture 1 with deviation score > 3.4 results in status `TO_CONFIRM` (amber).
  - Capture 2 with consecutive elevation confirms the pattern and elevates status to `UNUSUAL_EVOLUTION` (red).
  - Explanation card quantifies the shift in high/low frequency ratio.

### Step 7: Nephrologist Review & Echo-Doppler Follow-Up
- **Actor:** Néphrologue (`nephro@dsfav.local`)
- **Screen:** `/dashboard` &rarr; `/patients/PT-CAS-8841`
- **Action:** Review the patient's longitudinal trend chart.
- **Expected Screen:**
  - Interactive trend chart plotting 8 dated sessions across the last 6 weeks against the locked reference baseline.
  - History table shows 8 valid sessions and 2 rejected sessions (properly flagged).
  - Clinical notes history displaying synthetic annotations and follow-up intent:
    *Demande d'examen écho-Doppler de contrôle suite à alertes consécutives.*
  - Mandatory clinical decision-aid disclaimer visible below history and charts.

### Step 8: Offline Reliability & No-Loss Property
- **Actor:** Admin or Intern
- **Screen:** `/devices`
- **Action:** Simulate device link drop during capture (`scenario drop`).
- **Expected Screen:**
  - Capture payload is preserved in the offline device buffer.
  - No incomplete or corrupted measurement is created in PostgreSQL.
  - Sync queue item reflects offline status until reconnection.

---

## 4. Resetting Between Rehearsals

To return the environment to its pristine demo state between rehearsals or presentation dry-runs:

```bash
pnpm demo:reset -- --yes
```

This command executes two automated steps:
1. **Database Reset (`reset-demo.mjs`):** In a single transaction, wipes test measurements, sync queue items, and temporary logs while preserving users, devices, active clinical configuration, and patient records.
2. **Session Seeding (`seed-demo-sessions.mjs`):** Runs the simulator against the live API to regenerate the 8 progressive sessions, 2 rejected sessions, synthetic clinical notes, and baseline-building states.
