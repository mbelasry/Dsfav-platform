# Technical plan: DSFAV 30 days

## Architecture
Unchanged from v1: simulator/firmware -> WebSocket + raw upload -> NestJS API (Prisma, Postgres) -> Python DSP -> Next.js web. New this month: parametric signal model (DSP package and simulator), browser queue and re-login resume (web), retry/notes/summary routes (API and contract), bench import and threshold proposal (API), firmware project (host tests and board build).

## Weeks
- W1: 01 contract gaps and hygiene, 02 signal model, 03 offline (start), 11 dossier (all month)
- W2: 03 offline (close), 04 fleet screens, 05 nurse screens
- W3: 06 nephrologist screens, 07 bench and accessibility, 08 firmware skeleton, 09 bench kit (start)
- W4: 09 bench kit (close), 10 hardening, 12 release and rehearsal

## Dependency graph
01 -> 03, 04 · 02 -> 05, 08, 09 · 03 -> 04 · 04 -> 06 · 09 -> 10 · 03..10 -> 12 · 11 runs in parallel.

## Execution
Same hub as v1: briefs generated from the sections (tools/briefs/gen.mjs needs a new task prefix such as T-w to avoid clashing with T-s01..20), codex builds, agy reviews, the orchestrator verifies and commits. A demo at the end of each week.

## Totals
12 sections, 29 tasks, 4 weekly milestones.

## Review Notes

### Review Date: 2026-11-08
- Completeness: every discovery priority maps to a section. Fixed: accessibility pass added to 07, synthetic-data labelling added to 02.
- Security: authorization and PII sweep in 10; threshold changes need approval and an audit event (09).
- Edge cases: API down and expired login covered in 03.
- Cost and complexity: no English toggle (not requested); the video is a script plus checklist, not production work.
- Open decision for you: the automated accessibility check needs a new dependency (approval needed, AGENTS rule 5).
