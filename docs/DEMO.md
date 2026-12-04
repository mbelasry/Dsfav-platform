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
$env:DEVICE_TOKENS="DSFAV-UNIT-01=dev-token-unit-01,DSFAV-UNIT-02=dev-token-unit-02,DSFAV-UNIT-03=dev-token-unit-03,DSFAV-UNIT-04=dev-token-unit-04"
uv run --project scripts/simulator dsfav-sim --device DSFAV-UNIT-01 --scenario normal --api http://localhost:3001 --speed 50 --headless-capture --patient PT-CAS-8841 --user nurse --password demo1234```

```

This command executes two automated steps:
1. **Database Reset (`reset-demo.mjs`):** In a single transaction, wipes test measurements, sync queue items, and temporary logs while preserving users, devices, active clinical configuration, and patient records.
2. **Session Seeding (`seed-demo-sessions.mjs`):** Runs the simulator against the live API to regenerate the 8 progressive sessions, 2 rejected sessions, synthetic clinical notes, and baseline-building states.
