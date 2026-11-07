# DSFAV v1 · Technical plan

Goal: the demo script (`pre-dev/10-build-plan.md` §8) + offline + bench running green on the simulator in 3 days. Scope M1-M7. Hardware (H0-H3) runs as a separate checklist for the hardware lead; firmware is v2.

## Architecture (v1 cut)
Simulator ⇄ WebSocket ⇄ NestJS API ⇄ HTTP ⇄ Python DSP; API ⇄ Postgres (Prisma); Next.js web ⇄ REST + WebSocket ⇄ API. Raw sessions in Postgres (bytea). No Redis, MinIO or Timescale features in v1 (D-007).

## How work flows
1. Each section → hub task `T-Snn` with a brief generated from its section file (goal, constraints, ordered plan, mandatory skills, allowed scope = "Owns" column, done-when = verify lines).
2. `dispatch.mjs run <executor> auto T-Snn`; autoloop reviews with codex (low effort, dsfav-verifier contract), accepts, commits on branch `v1`.
3. Orchestrator re-runs the full suite after each batch, merges blockers, writes the academic report of the closed milestone (S15).

## Schedule
| When | Batch | Sections | Gate at end |
|---|---|---|---|
| Day 1 AM | A | 01 contract, 02 golden red, 03 web foundation | contract committed; goldens red; shell builds |
| Day 1 PM | B | 04 DSP green, 05 auth/patients, 06 simulator | G1-G9 green; AUTHZ green; sim encodes |
| Day 2 | C | 07 measurements/baseline, 08 relay, 09 capture UI, 10 review UI | UC1-UC9 green through API; screens on real data |
| Day 3 AM | D | 11 sync/offline, 12 bench, 13 devices UI | UC10-UC12 + NO-LOSS green |
| Day 3 PM | E | 14 demo e2e, 15 dossier | demo suite green; matrix all PASS; PDFs |

Critical path: 01 → 05 → 07 → 08 → 14 (with 02 → 04 joining at 07). Everything else runs beside it.

## Dependency graph
```
01 ─┬─ 05 ─┐
    ├─ 06 ─┼─ 08 ─┐
02 ─┼─ 04 ─┴─ 07 ─┼─ 10 ─┐
    │         ├─ 11 ─ 13 ┼─ 14 ─ 15
03 ─┴─ 09 ────┴─ 12 ─────┘
```

## Approved new dependencies (v1)
API: @nestjs/jwt, bcryptjs, class-validator, class-transformer, @nestjs/websockets, @nestjs/platform-ws, ws. Simulator: websockets, httpx. Tests: fast-check (or seeded loop). Nothing else without asking.

## Review Notes

### Review date: 2026-11-07
| Category | Result |
|---|---|
| Completeness | PASS: UC1-UC13 each map to a section and a tagged test (VALIDATE.md) |
| Consistency | PASS after fix: DSP decides "above threshold", API decides persistence (2 consecutive) |
| Feasibility | WARN: 3-day schedule; mitigated by cut line and fixture-first UI (S09 does not wait for S08) |
| Security | FIXED: device tokens added to seed (S01); WebSocket auth via 60 s token route (S03); dev passwords only in development README |
| Scalability | ACCEPTED: in-memory socket map, single API instance (ponytail comment names the upgrade: Redis pub/sub) |
| Edge cases | PASS: DSP down → 503 retryable, row kept; offline queue; 3 repositioning attempts |
| UX | PASS: tablet-first capture; V5 states per screen |
| Cost & complexity | SIMPLIFIED: no Redis/MinIO/Timescale, no chart library, no passport, no idb lib, no refresh tokens (D-007) |

Sections modified by review: 01 (device tokens), 03 (WS token route), index (task count 32).
