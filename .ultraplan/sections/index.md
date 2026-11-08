# Section Index · DSFAV 30-day plan (W1 to W4)

Total sections: 12 · Total tasks: 29 · Parallel batches: 4 weekly milestones

## Weekly milestones
- Week 1: contract gaps and hygiene (01), realistic signal model (02), offline resilience starts (03), dossier runs all month (11)
- Week 2: fleet and sync screens (04), nurse screens (05), offline resilience closes (03)
- Week 3: nephrologist screens (06), bench screen and accessibility (07), firmware skeleton (08), bench study kit starts (09)
- Week 4: bench study kit closes (09), hardening (10), release and rehearsal (12)

## Section Manifest

| # | Section | Risk | Week | Depends on | Blocks | Owns (claim scope) |
|---|---------|------|------|------------|--------|--------------------|
| 01 | Backlog, contract gaps and hub hygiene | green | W1 | none | 02, 04 | pre-dev/05-api-contracts/openapi.yaml, apps/api-nestjs/prisma/schema.prisma, apps/api-nestjs/src/modules/patients, apps/api-nestjs/src/modules/devices, docs/BACKLOG.md, docs/DECISIONS.md |
| 02 | Realistic fistula signal model | yellow | W1 | none | 03, 09, 12 | apps/dsp-python/src/dsfav_dsp/synth.py, apps/dsp-python/tests/test_synth.py, scripts/simulator/src/dsfav_sim, docs/protocol/device-protocol.md, docs/ARCHITECTURE.md |
| 03 | Offline and session-expiry resilience | red | W1-2 | 01 | 04, 12 | apps/web-nextjs/src/libs/offline, apps/web-nextjs/src/features/capture, apps/web-nextjs/src/libs/auth, apps/web-nextjs/src/proxy.ts, e2e/tests/offline.spec.ts |
| 04 | Fleet, sync and calibration screens | yellow | W2 | 01, 03 | 06, 12 | apps/web-nextjs/src/features/devices, apps/web-nextjs/src/app/(clinic)/devices |
| 05 | Nurse screens: capture and queue polish | yellow | W2 | 02 | 12 | apps/web-nextjs/src/features/capture, apps/web-nextjs/src/features/queue, apps/web-nextjs/src/app/(clinic)/dashboard |
| 06 | Nephrologist screens: history, baseline, thresholds | yellow | W2-3 | 04 | 12 | apps/web-nextjs/src/features/patients, apps/web-nextjs/src/features/settings |
| 07 | Intern bench screen and accessibility pass | green | W3 | none | 12 | apps/web-nextjs/src/features/bench, apps/web-nextjs/src/components, e2e/tests/a11y.spec.ts |
| 08 | Firmware skeleton and protocol conformance | red | W3 | 02 | 12 | firmware/esp32c3-dsfav/lib, firmware/esp32c3-dsfav/test, firmware/esp32c3-dsfav/src, firmware/esp32c3-dsfav/platformio.ini, docs/hardware/bringup.md |
| 09 | Bench study kit and threshold calibration tooling | yellow | W3-4 | 02 | 10, 12 | docs/bench-study, apps/api-nestjs/src/modules/bench, apps/dsp-python/src/dsfav_dsp, apps/api-nestjs/src/modules/config |
| 10 | Hardening, security and performance | yellow | W4 | 09 | 12 | apps/api-nestjs/test, apps/api-nestjs/src/main.ts, apps/dsp-python |
| 11 | Academic dossier, poster and demo video | green | W1-4 | none | 12 | docs/academic, docs/academic/poster, docs/academic/video |
| 12 | Release, rehearsal and hardware order | green | W4 | 03, 04, 05, 06, 07, 08, 09, 10 | none | docs/RELEASE.md, docs/hardware/bringup.md |
