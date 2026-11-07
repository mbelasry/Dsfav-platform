📁 pre-dev/08-sign-off-package.md

# Phase 8 — Executive Summary, Statement of Work & Sign-Off Checklist

## 1. Executive Summary
**DSFAV** provides hemodialysis centers with a fast (20–30s), non-invasive, and low-cost (**2,000–3,000 MAD target device price; ~0.50–1.00 MAD/measurement**) digital stethoscope/vibrometer for arteriovenous fistulas. By combining an **ESP32-C3 + ADXL355 + LIS2DW12** smart sensor with a **Next.js + NestJS + Python DSP** software suite, nurses capture standardized routine measurements, nephrologists track objective longitudinal trends against each patient's personal baseline, and medical interns train on a physical flow bench.

## 2. Academic & Clinical Sign-Off Checklist
- [ ] **Problem & Clinical Positioning:** Routine monitoring aid complementing (never replacing) Echo-Doppler (`Section 1.3`).
- [ ] **Functional Coverage:** All 5 Primary Functions (`FP1`–`FP5`) and 4 Constraints (`FC1`–`FC4`) traced to Use Cases (`UC1`–`UC13`).
- [ ] **Budget & BOM Constraint (`FC2`):** Prototype within **900–1,500 MAD** target.
- [ ] **Safety & Privacy (`FC1`):** Pseudonymized IDs, low-voltage battery isolation, disinfectable 3D surface.

**Project Team Signatures:** EL MALYANI Khalid, KHIRI Sara, KHLIFI TAGHZOUTI Hiba, BELASRY Mohammed, ZAKI Oussama  
**Supervisor Approval:** Pr. S. EL MOUMNI — Date: _______________

PART 4: Production Code Implementation Blueprint

Below is the executable code architecture connecting Python DSP/AI, NestJS
Backend, Next.js Frontend, and the UI Preview Generator Script.

1. Python Signal Processing & AI Microservice (apps/dsp-python/main.py)

This FastAPI service executes the exact scientific pipeline required by FP1,
FP2, FP3, FC4 (UC4, UC6, UC7, UC9).


