# UltraPlan Discovery

## Project Idea
DSFAV 30-day development plan (extension of finished v1).

## Codebase Context
Existing monorepo. Next.js 16 web, NestJS 12 + Prisma 7 + Postgres API, Python FastAPI DSP, PlatformIO firmware folder (skeleton), virtual-device simulator, Playwright e2e, agent-hub (codex builds, agy reviews). v1 = M0..M7 on a virtual device, tag v1-rc1: API 117, web 98, DSP 25, simulator 28 tests, 10 e2e. Hard rules: AGENTS.md section 4 and 5. Prior plan: .ultraplan-v1/. Known gaps: docs/BACKLOG.md. Draft next steps: docs/NEXT-PLAN.md.

## Pre-answered from project documents (not re-asked)
- Users: Infirmiere (nurse), Nephrologue, Interne (bench), Admin. Product is a decision aid, never a diagnosis (AGENTS.md).
- Stack, ports, rules, status vocabulary, thresholds-as-configuration: fixed by pre-dev/09-canonical-spec.md.
- Business model: academic/clinical research project, no monetization (pre-dev charter).
- Visual language: Soft Bento design system v4 (artifacts/DSFAV_DESIGN.md).
- Supervisor: Pr. S. EL MOUMNI.

## Discovery Q&A

### 1 Core Requirements
- Day-30 success: Full virtual version, polished (hardware stays a documented next step).
- Priorities (top 3): polished screens for all four roles; fleet, sync and offline; firmware ready for the day parts arrive.
- Simulator: add a realistic fistula signal model (flow, stenosis, noise parameters).
- Bench study M9: prepare fully on paper and in software (protocol, forms, import tool, analysis report); run once the device exists.

### 2 Users & Context
- Audience: teacher and jury. Hardware parts: not ordered yet. Time available: full days (agents + daily reviews possible).

### 9 Visual & UX (partial)
- Academic deliverables: French dossier (one report per work package, PDF), short demo video (3 min), one-page poster. No slide deck requested.
