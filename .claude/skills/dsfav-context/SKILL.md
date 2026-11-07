---
name: dsfav-context
description: Mandatory context for any DSFAV task (FAV thrill measurement device, dialysis). Gives the domain in one page, the canonical numbers, enums, roles, flows and where each fact lives. Load first in every DSFAV worker, reviewer or planner session, before any other DSFAV skill.
---

# dsfav-context

## What DSFAV is

A handheld device (ESP32-C3, ADXL355 at 1 kHz for the thrill, LIS2DW12 at 200 Hz for arm motion, FSR pressure, battery ADC) placed on a dialysis fistula for 25 s. The signal goes Wi-Fi WebSocket to the NestJS API, which calls the Python DSP service, stores the result in Postgres, and shows it in the Next.js web app. Each patient is compared to **their own** baseline. The output is a decision aid; Echo-Doppler stays the medical decision.

## Users (one line each)

Infirmier: captures at the chair, tablet 1024x768 landscape touch first. Néphrologue: reviews history, notes, re-baselines, publishes clinical config. Interne: training bench (phantom), never patient data. Admin: devices and calibration only (extension, scope pending).

## Canonical numbers (source: pre-dev/09-canonical-spec.md)

| Item | Value |
|---|---|
| Capture length | 25 s default, configurable 20-30 s; refuse under 10 s ("signal trop court") |
| Pressure kPa | <2.5 block · 2.5-3.0 amber · 3.0-8.5 green · 8.5-9.0 amber · >9.0 block |
| Pressure stability | 1.0 s continuous valid before start; out-of-window seconds count invalid |
| Motion epoch | LIS2DW12 > 0.08 g RMS per 1 s epoch, 50% overlap |
| Clean time | reject under 12 s, reason ARTIFACT or PRESSURE |
| Repositioning | max 3 attempts, then "non exploitable" |
| Filter | Butterworth 4th order 15-450 Hz, zero-phase |
| Bands | low 20-80 Hz, high 100-350 Hz, ratio = E_high / E_low |
| Features | RMS, stenosis ratio, dominant frequency (Welch) |
| Baseline | first 3 valid sessions, then locked |
| Score | sqrt(z_rms² + z_ratio² + z_fpeak²), std floor 5% of mean |
| Threshold | default 3.4 (configurable); 1 above = TO_CONFIRM, 2 consecutive = UNUSUAL_EVOLUTION |
| Battery | warn under 20%, block new capture under 15% |
| DSP latency | under 1.5 s for a 25 s payload (NFR-01) |
| Raw session | about 180 KB at int16; device buffer about 8 sessions, web IndexedDB is the main buffer |

Open values marked "à définir" in the cahier are defaults to calibrate at M9, not clinical facts.

## Enums

UserRole NURSE, NEPHROLOGIST, INTERN, ADMIN · Status NORMAL, TO_CONFIRM, UNUSUAL_EVOLUTION, REJECTED_QUALITY, BASELINE_BUILDING · PerceivedThrill CONTINUOUS_SOFT, SYSTOLIC_ROUGH, WEAK_DAMPENED, HYPERPULSATILE, ABSENT · MeasurementSource PATIENT, BENCH · SyncState SYNCED, SYNCING, QUEUED_OFFLINE, FAILED.

## Where to look

| Need | File |
|---|---|
| Conflicts resolved, API surface, roles table, flows | pre-dev/09-canonical-spec.md |
| Milestones, UC→test matrix, golden tests G1-G9, known defects | pre-dev/10-build-plan.md |
| Use cases and user stories (Gherkin) | pre-dev/02-user-stories.md, pre-dev/02-SRS.md |
| Architecture, sequence, DSP pipeline | pre-dev/03-architecture-overview.md, 03-C4-*.md, 03-ADRs/ |
| Data and API | pre-dev/05-data-and-api.md, 05-api-contracts/openapi.yaml, appendices/prisma-schema-reference.md |
| Security, STRIDE | pre-dev/06-security-and-privacy.md |
| Screens, design tokens, fixture | artifacts/DSFAV_PRODUCT_CONTEXT.md, DSFAV_DESIGN.md, DSFAV_FIXTURE.md |
| Live diagrams and test matrix | `pnpm visual` → http://localhost:4600 |

Hard rules: `AGENTS.md` sections 4 and 5. Quote the rule you applied in your report.
