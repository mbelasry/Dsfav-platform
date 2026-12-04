# Project guidance

## Project overview

DSFAV is a decision-support app for monitoring arteriovenous fistula vibration ("thrill") for dialysis patients. The repository is a pnpm monorepo:

- `apps/web-nextjs/`: Next.js web app. Routes are in `src/app/`; feature UI, data access, and models are grouped in `src/features/`.
- `apps/api-nestjs/`: NestJS API. Business logic is grouped in `src/modules/`; PostgreSQL schema and migrations are in `prisma/`.
- `apps/dsp-python/`: FastAPI and Python signal-processing pipeline, quality gates, features, baseline comparison, and explainable AI.
- `packages/shared-types/`: canonical OpenAPI contract and generated TypeScript API types.
- `firmware/esp32c3-dsfav/` and `scripts/simulator/`: device firmware and virtual device protocol implementation.
- `e2e/`: Playwright end-to-end coverage.

## Change workflow

1. Find the existing feature and follow its data flow before editing: web route/UI → API client or server action → API controller/service → DSP or database where relevant.
2. Keep changes within the owning feature/module. Reuse existing components, API types, and domain logic rather than duplicating them.
3. If an API request or response changes, update `packages/shared-types/openapi.yaml` and regenerate the shared types with `pnpm contract`.
4. If persistence changes, update `apps/api-nestjs/prisma/schema.prisma` and add a migration. Keep API validation, serialization, and tests aligned with the schema change.
5. Add or update focused tests for changed behavior. Run the narrowest relevant checks first; broader workspace checks are `pnpm -r typecheck`, `pnpm -r lint`, and package-specific tests.
6. Do not edit generated files by hand. Use the repository scripts to regenerate them.

## Domain and safety constraints

- The app is a decision-support tool, never a diagnostic system. Synthetic data must not support clinical conclusions.
- Use pseudonymous `idPseudo` patient identifiers only. Do not add patient names, dates of birth, phone numbers, addresses, or other identifying information to schemas, APIs, logs, or fixtures.
- When showing a measurement, use the single canonical disclaimer from `apps/web-nextjs/src/libs/clinical/disclaimer.ts`; do not retype or paraphrase it: **Aide à la décision uniquement : la décision d’un examen écho-Doppler reste médicale.**
- Preserve the fixed alert statuses: `NORMAL`, `TO_CONFIRM`, `UNUSUAL_EVOLUTION`, `REJECTED_QUALITY`, and `BASELINE_BUILDING`.
- Do not produce alerts while a baseline is `BASELINE_BUILDING`. Baselines use the first three valid measurements and then lock; recalculation is nephrologist-only, requires a reason, and must be audited.
- Clinical thresholds are configuration, not hard-coded constants. Defaults are not clinically validated and must be treated as values to calibrate on a bench.
- Preserve measurement quality and device rules documented in the root README, including pressure gating, motion rejection, minimum clean duration, and the retry limit.
- Offline sessions must not be overwritten; synchronization must remain idempotent.
- The training bench must not reveal objective measurements until the palpation response has been recorded; enforce this on the server.
- User-facing interface text should be in French. Do not commit secrets; keep examples in `.env.example` files.

## Local development references

See `README.md` for prerequisites, demo startup, demo accounts, and the full test commands. The normal local stack uses PostgreSQL, Redis, the DSP service, NestJS API, and Next.js web app through Docker Compose and the demo scripts. The firmware is a skeleton and has not been run on physical hardware; current app data and device flow are virtual/synthetic.
