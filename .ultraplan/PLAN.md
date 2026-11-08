# Technical plan: DSFAV 30 days

## Architecture
Unchanged from v1: simulator/firmware -> WebSocket + raw upload -> NestJS API (Prisma, Postgres) -> Python DSP -> Next.js web. New this month: parametric signal model (DSP package and simulator), browser queue and re-login resume (web), retry/notes/summary routes (API and contract), bench import and threshold proposal (API), firmware project (host tests and board build).

## Weeks
- W1: 01 contract gaps and hygiene, 02 signal model, 03 offline (start), 13 permission matrix and guards, 11 dossier (all month)
- W2: 03 offline (close), 04 fleet screens, 05 nurse screens, 13 role pages, 14 AI features and normality model
- W3: 06 nephrologist screens, 07 bench and accessibility, 08 firmware skeleton, 09 bench kit (start), 14 AI classifier and pipeline output
- W4: 09 bench kit (close), 14 AI in the app and real-data path, 10 hardening, 12 release and rehearsal

## Dependency graph
01 -> 03, 04, 13 · 02 -> 05, 08, 09, 14 · 03 -> 04 · 04 -> 06 · 09 -> 10, 14 · 13 -> 04..07 · 03..10, 13, 14 -> 12 · 11 runs in parallel.

## Execution
Same hub as v1: briefs generated from the sections (tools/briefs/gen.mjs needs a new task prefix such as T-w to avoid clashing with T-s01..20), codex builds, agy reviews, the orchestrator verifies and commits. A demo at the end of each week.

## Totals
14 sections, 41 tasks, 4 weekly milestones (13 auth/pages and 14 AI added on request).

## Review Notes

### Review Date: 2026-11-08
- Completeness: every discovery priority maps to a section. Fixed: accessibility pass added to 07, synthetic-data labelling added to 02.
- Security: authorization and PII sweep in 10; threshold changes need approval and an audit event (09).
- Edge cases: API down and expired login covered in 03.
- Cost and complexity: no English toggle (not requested); the video is a script plus checklist, not production work.
- Open decision for you: the automated accessibility check needs a new dependency (approval needed, AGENTS rule 5).

### Update 2026-11-08 (owner request)
- Added section 13: one permission matrix shared by API and web, route guards for all four roles, session lifecycle, and every missing page, with one Playwright journey per role.
- Added section 14: an explainable AI layer as a second opinion. Rules stay in charge. Decision D-013: transparent models only (distance to baseline, logistic regression), numpy and scipy only, no new dependency. Trained on synthetic data it is labelled synthetic and non-clinical; real bench data (section 09) replaces it later.
