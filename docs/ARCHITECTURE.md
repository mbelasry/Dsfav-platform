# Architecture (working view)

The design authority is `pre-dev/03-architecture-overview.md`, `03-C4-*.md` and the ADRs. This file is the short map for agents, plus conventions that are not in pre-dev.

All simulator-generated signals are synthetic and support demonstrations and technical tests only; they imply no clinical claim.

## Runtime

```
ESP32-C3 device ──Wi-Fi WebSocket──▶ NestJS API :3001 ──HTTP internal──▶ Python DSP :8010 (dev)
   (or scripts/simulator)              │  Prisma                            dsfav_dsp (pure lib)
                                       ├──▶ Postgres :5433 (dev)
                                       ├──▶ Redis :6379   MinIO :9000 (raw sessions)
                                       └──WebSocket / REST──▶ Next.js web :3000
```

Live diagrams: `pnpm visual` → http://localhost:4600 (LikeC4 C4 views, API reference, ERD, module graph, test matrix, knowledge graph).

## Conventions not in pre-dev

- Monorepo with pnpm workspaces (`apps/*`, `packages/*`, `tools/*`). The DSP app has a thin `package.json` so `pnpm -r test` includes it.
- Types flow one way: `openapi.yaml` → `packages/shared-types` (generated) → api and web.
- Health endpoints: web `/api/health`, api `/health`, dsp `/health`. Compose healthchecks use them.
- Test reports: `reports/junit/<app>.xml` (gitignored). Test names carry `[TAG]`s.
- Dev ports: web 3000, api 3001, dsp 8010, postgres 5433, visual hub 4600, LikeC4 4610, Prism mock 4010.
- `docker-compose.yml` is production-shaped (no published DB port); `docker-compose.override.yml` is dev.
