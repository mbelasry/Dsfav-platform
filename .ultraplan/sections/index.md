# Section Index · DSFAV v1 (M1 to M7, 3 days)

Total sections: 15 · Total tasks: 32 · Parallel batches: 5
Each section becomes one hub task `T-Snn` (brief generated from the section file at dispatch). One owner per file: the "Owns" column is the claim scope; nobody else edits those paths.

## Batch execution order

### Batch A · Day 1 morning (parallel, no dependencies)
- S01 Contract freeze (OpenAPI, Prisma, device protocol, seed) [red]
- S02 DSP generator + golden tests, red phase [yellow]
- S03 Web foundation: tokens, shell, UI primitives, login screen [green]

### Batch B · Day 1 afternoon (after A)
- S04 DSP pipeline, green phase (needs S02) [red]
- S05 Backend auth, roles, patients UC5 (needs S01) [yellow]
- S06 Virtual device simulator (needs S01 protocol, S02 synth) [yellow]

### Batch C · Day 2 (after B)
- S07 Measurement pipeline + baseline lifecycle + audit (needs S04, S05) [red]
- S08 Capture WebSocket relay + simulator end to end (needs S06, S07) [yellow]
- S09 Web capture screen (needs S03; S08 for live data, mock until then) [yellow]
- S10 Web review screens: patient detail, dashboard, patients list (needs S03, S07) [green]

### Batch D · Day 3 morning (after C)
- S11 Devices, idempotent sync, offline queue, no-loss property (needs S07) [red]
- S12 Training bench API + screen (needs S07, S03) [yellow]
- S13 Web devices screen (needs S11) [green]

### Batch E · Day 3 afternoon
- S14 Demo script e2e + full stack compose run (needs all) [yellow]
- S15 Academic dossier LT-09..LT-15 + context pack (rolling; closes after S14) [green]

## Cut line (drop in this order if late; never drop Must items)
1. S13 polish → keep a plain table. 2. Dashboard calendar/timeline (S10 Could). 3. STFT heatmap → keep numbers. 4. Bench web screen → keep bench API + reveal-refused test. 5. Devices screen → keep sync API + no-loss test.

## Section manifest

| # | Section | Risk | Batch | Depends on | Blocks | Owns (claim scope) | Executor |
|---|---|---|---|---|---|---|---|
| 01 | Contract freeze | red | A | none | 05,06,07,09-13 | pre-dev/05-api-contracts/openapi.yaml, apps/api-nestjs/prisma/**, apps/api-nestjs/prisma.config.ts, apps/api-nestjs/test/pseudo-scan.spec.ts, packages/shared-types/**, docs/protocol/device-protocol.md | claude-ag2-sonnet |
| 02 | DSP golden tests (red) | yellow | A | none | 04,06 | apps/dsp-python/src/dsfav_dsp/synth.py, apps/dsp-python/tests/**, apps/dsp-python/pyproject.toml | cursor (dsfav-dsp-tester role) |
| 03 | Web foundation | green | A | none | 09,10,12,13 | apps/web-nextjs/src/{app/globals.css,app/layout.tsx,app/(auth)/**,app/(clinic)/layout.tsx,app/api/session/**,components/**,styles/**,libs/http/**,libs/auth/**,middleware.ts,proxy.ts} | cursor |
| 04 | DSP pipeline (green) | red | B | 02 | 07 | apps/dsp-python/src/dsfav_dsp/{gate,filters,features,baseline,pipeline,api}.py | claude-ag2-sonnet |
| 05 | Auth, roles, patients | yellow | B | 01 | 07,11,12 | apps/api-nestjs/src/{modules/auth,modules/patients,common,app.module.ts,main.ts}, apps/api-nestjs/test/authz-matrix.e2e-spec.ts | cursor |
| 06 | Virtual device | yellow | B | 01,02 | 08 | scripts/simulator/** | agy (gemini) |
| 07 | Measurements + baseline + audit | red | C | 04,05 | 08,10,11,12 | apps/api-nestjs/src/modules/{measurements,baseline,audit,config}/** | claude-ag2-sonnet |
| 08 | Capture relay e2e | yellow | C | 06,07 | 14 | apps/api-nestjs/src/realtime/** | cursor |
| 09 | Web capture screen | yellow | C | 03 | 14 | apps/web-nextjs/src/{app/(clinic)/capture/**,features/capture/**} | cursor |
| 10 | Web review screens | green | C | 03,07 | 14 | apps/web-nextjs/src/{app/(clinic)/dashboard/**,app/(clinic)/patients/**,features/patients/**,features/queue/**} | claude-ag2-gemini |
| 11 | Devices, sync, offline | red | D | 07 | 13,14 | apps/api-nestjs/src/modules/devices/**, apps/api-nestjs/test/no-loss.e2e-spec.ts, apps/web-nextjs/src/libs/offline/** | claude-ag2-sonnet |
| 12 | Training bench | yellow | D | 07,03 | 14 | apps/api-nestjs/src/modules/bench/**, apps/web-nextjs/src/{app/(clinic)/training-bench/**,features/bench/**} | claude-ag2-gemini |
| 13 | Web devices screen | green | D | 11 | 14 | apps/web-nextjs/src/{app/(clinic)/devices/**,features/devices/**} | opencode |
| 14 | Demo e2e + stack run | yellow | E | all | 15 | e2e/**, docker-compose*.yml, README.md | orchestrator + codex |
| 15 | Academic dossier | green | E | 14 | none | docs/academic/** | orchestrator (dsfav-academic) |

Codex is a reviewer only in this hub (executors.json kind=reviewer), so builds use cursor, claude-ag2-sonnet, claude-ag2-gemini, agy and opencode. Approved dependencies are installed by the orchestrator before dispatch so lanes never edit package.json or the lockfile.

Reviews: every task reviewed by `codex` at low effort with the `dsfav-verifier` contract (fallback `claude-ag2-sonnet`). Shared files touched by more than one section (`app.module.ts`, `pnpm-lock.yaml`, `globals.css`) are owned by the first section listed; later sections request changes through the orchestrator.
