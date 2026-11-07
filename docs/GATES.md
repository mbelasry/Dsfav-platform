# Gates

Every worker runs these before `done`. The verifier reruns them. A gate that was not run is reported as not run, never as passed.

## G1 — Types and syntax
`pnpm -r --if-present typecheck` passes for every package you touched (`uv run mypy src` for the DSP).

## G2 — Lint
`pnpm -r --if-present lint` passes for every package you touched (`uv run ruff check .` for the DSP). No rule disabled to get there.

## G3 — Tests, test-first
The app's suite passes. The brief's UC has a tagged test (`[UCn]`, `[Gn]`, ...) that failed before the change. Paste the red line and the green line.

## G4 — Clinical rules
`AGENTS.md` §4 holds for every changed file. Fast checks:
- `grep -rn "Aide à la décision" apps --include=*.ts --include=*.tsx --include=*.py` hits only the constant files (one per language) and tests.
- No field named like name/nom/prenom/cin/birth/naissance/phone/address in `schema.prisma`, `openapi.yaml`, DTOs or fixtures.
- No threshold number (2.5, 3.0, 8.5, 9.0, 0.08, 12, 3.4) hard-coded outside config defaults and tests.

## G5 — Contract
If `openapi.yaml` or `schema.prisma` changed, both are consistent, `shared-types gen` and `lint:openapi` ran, and nothing in `src/generated/` was hand-edited.

## G6 — No secrets
No key, password or token in tracked files. Only `.env.example` with placeholders.

## G7 — Clean scope
`git status --short` shows nothing outside the claimed files. No new unclaimed file. No new dependency without approval in the brief.
