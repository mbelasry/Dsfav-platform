# Decisions log

One entry per deviation from the pre-dev documents or the kit defaults. Format: `D-NNN · date · decision`, then Why and Effect. Clinical decisions belong in `pre-dev/09-canonical-spec.md`, not here.

## D-001 · 2026-11-07 · Next.js 16 instead of 15
Why: the pre-dev stack names Next.js 15; 16 is the current stable at bootstrap and the App Router model is the same.
Effect: `agentRules: false` set in `next.config.ts` so `next dev` never rewrites agent files.

## D-002 · 2026-11-07 · Python 3.12 instead of 3.11, managed by uv
Why: 3.12 is installed on the dev machine; numpy/scipy support it. The bare `python` command is the Microsoft Store alias, so everything runs through `uv run`.
Effect: `apps/dsp-python` pins `requires-python >=3.12`; Docker image `python:3.12-slim`.

## D-003 · 2026-11-07 · Each app keeps its native test runner; JUnit unifies the reports
Why: Nest ships with Jest, the web uses Vitest, the DSP uses pytest. Forcing one runner costs setup time and adds risk for no gain.
Effect: every runner writes `reports/junit/<app>.xml`; the visual test matrix reads them via the `[TAG]` convention (`dsfav-tdd` skill).

## D-004 · 2026-11-07 · Generic hub pack, DSFAV skills and agents written for the project
Why: the kit's `ui-migration` pack targets site cloning, which does not fit a device + clinical app.
Effect: `.claude/skills/dsfav-*` and `.claude/agents/dsfav-*` carry the project rules.

## D-007 · 2026-11-07 · v1 runs without Redis, MinIO and Timescale features
Why: the API calls the DSP synchronously in under 1.5 s and one API instance serves the demo; a raw session is about 180 KB, fine as Postgres bytea. Each extra service is setup and failure surface for a 3-day v1.
Effect: compose keeps the services available, but v1 code does not use them. Upgrade path: Redis pub/sub when the API runs more than one instance; MinIO when raw storage outgrows the database.

## D-006 · 2026-11-07 · Visual language moved to "Soft Bento" (design v4, prompts V5)
Why: the V4 output was correct but read as a dense technical form; the user's target references (Medicare, Medkit) are airy consumer-grade health dashboards.
Effect: `artifacts/DSFAV_DESIGN.md` v4 and `DSFAV_GENERATION_PROMPTS_V5.md`; v3 design and V4 prompts in `artifacts/_superseded/`. PRODUCT.md anti-references updated (rounded cards, one decorative 3D ribbon and a 3D anatomical model are now allowed). Clinical content, numbers and rules unchanged.

## D-005 · 2026-11-07 · Knowledge graph excludes kit plumbing and the raw source dump
Why: `.agent-hub/`, kit docs and the unified source `.txt` duplicate or drown the DSFAV content.
Effect: see `.graphifyignore`. Re-run `/graphify . --update` after doc changes; code changes are picked up by the post-commit hook.

## D-008 · 2026-11-07 · Dev ports and database image for the v1 stack
Why: other stacks on the dev machine hold 5432, 6379, 9000 and 8000, and the v1 code uses neither Redis nor MinIO nor Timescale features (D-007).
Effect: dev Postgres on host port 5433 and DSP on 8010 (container ports unchanged); compose uses `postgres:16` (swap back to the Timescale image when hypertables are needed); Redis and MinIO stay defined but are not published.

## D-009 · 2026-11-07 · Acceptance gate in warn mode while four lanes share one tree
Why: the gate ran package-wide lint and tests, so one lane's unfinished files failed another lane's task (T-s02 was rejected for T-s04's ruff errors), producing rework loops and idle agents.
Effect: `acceptGate: "warn"` in `.agent-hub/config.json`. Failures are logged in `.agent-hub/runs/<task>.gate.log` and the task is still accepted after an independent review passes. The orchestrator re-runs the full suites (`pnpm -r test`, typecheck, lint) after every batch and before any milestone is called closed. Switch back to `enforce` once only one lane is active.

## D-010 · 2026-11-07 · Chart and UI libraries approved (supersedes the "no chart library" choice of the v1 plan)
Why: the hand-built pill bars (182 lines) and waveform canvas (383 lines) cost review rounds; the owner asked for better, maintained libraries. Checked on npm 2026-11-07: recharts 3.10.1 (React 19, updated 2026-11-03), uplot 1.6.32 (last release 2025-03, kept small and stable), radix-ui 1.8.1, motion 14.10.1, sonner 2.0.8, @tanstack/react-table 9.3.1, react-day-picker 10.0.2, lucide-react. Rejected: Tremor (React 18 only, stale since 2025-01), Nivo (stale since 2025-05), Mantine (own styling system, breaks the Tailwind-only rule), HeroUI (hard to re-skin).
Effect: installed in apps/web-nextjs; task T-s18 migrates the charts and widgets behind unchanged props. ECharts 6.1 is reserved for the spectrogram heatmap (Could, cut line 3); not installed.

## D-011 · 2026-11-08 · Motion epochs are aligned, non-overlapping 1 s windows; gravity removed per axis
Why: the LIS2DW12 signal contains 1 g of gravity, and overlapping windows made a 2 s motion burst mask 3 seconds, breaking golden test G3. A median of the vector magnitude failed on long bursts (G4).
Effect: `gate.py` uses aligned 1 s epochs and subtracts the per-axis median before the RMS. Gain stays a multiplier; the API sends `1/deviceGain`. Golden tests G1-G9 pass (25/25 DSP tests).

## D-012 · 2026-11-08 · Browser offline queue removed; capture resumes by measurement id
Why: the browser never holds the raw capture. The device keeps it and syncs through `POST /devices/sync`, already proven by the [NO-LOSS] API e2e and the simulator link-drop step. The old `libs/offline/queue.ts` payload (deviceSerial, patient, rawB64) cannot be built from the WebSocket capture session, so it was dead code.
Effect: `libs/offline` deleted. `features/capture` keeps `measurementId`, patient pseudonym and device in sessionStorage and resumes the same server measurement after a reload, API loss or re-login, never creating a second one. Proven by `e2e/tests/offline.spec.ts` (run on a production build because dev hot reload aborts the page).

## D-013 · 2026-11-09 · DSFAV dev ports: API 3101, web 3000 (3001 is taken by another project)
Why: the API and web defaulted to port 3001, which another project on the dev machine uses. The web login then posted to the wrong server and answered "Identifiant ou mot de passe incorrect" although the credentials were right.
Effect: defaults in `libs/env/client.ts`, `libs/http/backend-proxy.ts`, `.env.example` files and `main.ts` are now 3101. `apps/web-nextjs/.env.local` (git-ignored) must set `API_URL`, `NEXT_PUBLIC_API_URL` and `JWT_SECRET=dev-only-local`. The capture socket default in `use-capture-socket.ts` still says 3001 and is fixed by T-w16.

## D-014 · 2026-11-10 · Modern design skills are mandatory for UI work
Why: screens built from neighbouring components without a design pass showed raw ISO dates and enum codes, buried primary actions and 2000 px pages (LT-21). The owner asked for the modern skills (unslop, impeccable, hallmark), not ui-ux-pro-max, and for the theme tokens to be used.
Effect: `.claude/skills/dsfav-design/SKILL.md` names which skill applies (design-taste-frontend only for brand pages, never clinical screens); AGENTS.md section 5 rule 9 and CLAUDE.md state the rule; `tools/briefs/gen.mjs` lists the skills in every web brief; the done report quotes one rule applied per skill. A UI task needs a real browser screenshot and zero console errors.
