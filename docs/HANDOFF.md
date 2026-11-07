# Handoff

## State (2026-11-07): M0 bootstrap done, not yet committed
- Hub kit v2.2.0 installed, hub joined as orchestrator; 7/10 executors healthy (claude-ds1/2/3 need DeepSeek credit).
- Monorepo skeleton: web (Next 16), api (Nest 12 + Prisma 7, URL in prisma.config.ts), dsp (FastAPI, uv), shared-types, e2e. typecheck / lint / test / web build all PASS.
- Visual control room `pnpm visual` (4600 hub, 4610 LikeC4, 4010 Prism). Knowledge graph in graphify-out/.
- Design v4 "Soft Bento" + prompts V5 (D-006). Gallery: artifacts/dsfav-ui-previews/index.html.
- Academic dossier docs/academic (LT-01..LT-08, PDFs via `pnpm academic`). Context pack `pnpm context-pack`.

## Restart checklist
1. `pnpm install` (pnpm 11; `@scarf/scarf` build is denied on purpose).
2. `pnpm visual` for the control room; Prism takes ~1 min to listen.
3. Python always through `uv run` (bare `python` is the Store alias).
4. Docker Desktop running before `docker compose up`.

## Rule for every milestone close
Write `docs/academic/LT-NN-*.md` with the `dsfav-academic` skill, update `00-sommaire.md`, run `pnpm academic` and `pnpm context-pack`.
