# DSFAV — agent entry point

DSFAV measures the thrill of a dialysis fistula (FAV) with a handheld ESP32-C3 device and turns it into a quality-checked, patient-specific signal record. It is a **decision aid, never a diagnosis**.

This workspace uses the **agent-hub-orchestrator** kit. One Claude session orchestrates; background executors build and review through a file-based hub; the autoloop handles the routine review cycle.

## 1. Start every session here

- **Main session = orchestrator.** Load the `agent-hub-orchestrator` skill. It plans tasks, dispatches workers, audits their work, and commits. It does not write feature code itself.
- **Worker or verifier** (subagent, Codex, Gemini, opencode): you were given an agent id and a task id. Read `.agent-hub/PROTOCOL.md`, then `.agent-hub/tasks/<TASK>.md`. Load `.claude/skills/dsfav-context/SKILL.md` plus the skills your brief lists. Nothing else.

## 2. Order of authority (when anything disagrees)

1. The user's latest explicit instruction.
2. `DSFAV_cahier_des_charges_FINAL_v3.pdf` and the `pre-dev/` documents.
3. `pre-dev/09-canonical-spec.md`: where the documents contradict each other, its decision wins (amendments pending sign-off).
4. `pre-dev/10-build-plan.md`: milestones, tests, gates.
5. This file, `docs/ARCHITECTURE.md`, `docs/DECISIONS.md`.
6. `.agent-hub/PROTOCOL.md`.

`artifacts/implementation-reference/` and the unified source `.txt` are **reference only**. They contain 15 known defects (build plan §7). Never copy them as-is.

## 3. Layout

```
apps/web-nextjs/        Next.js App Router (nurse, nephrologist, intern UI)
apps/api-nestjs/        NestJS API, Prisma, WebSocket relay, auth, sync
apps/dsp-python/        Pure DSP library dsfav_dsp + FastAPI wrapper (uv)
packages/shared-types/  Types generated from pre-dev/05-api-contracts/openapi.yaml
firmware/esp32c3-dsfav/ PlatformIO firmware (hardware track H0-H3)
scripts/simulator/      Virtual device, same protocol as the firmware
e2e/                    Playwright end-to-end tests
tools/visual/           Visual control room (C4, API, ERD, deps, test matrix)
tools/previews/         UI preview gallery generator
architecture/           LikeC4 model (live C4 diagrams)
pre-dev/  artifacts/    Specs and design system (read-only for workers)
.agent-hub/  docs/      Hub and project memory
```

## 4. Clinical hard rules (a violation is a FAIL, whatever else passes)

1. **One disclaimer, verbatim:** `Aide à la décision uniquement : la décision d’un examen écho-Doppler reste médicale.` On every screen, PDF and API response that shows a measurement. Never shortened, never in a tooltip. Import it from the one constant; never retype it.
2. **No personal data, anywhere.** Patients exist only as `idPseudo`. No name, CIN, birth date, phone or address field in schema, API, logs, fixtures or tests.
3. **Pressure gate (kPa):** below 2.5 blocked, 2.5-3.0 amber, 3.0-8.5 green, 8.5-9.0 amber, above 9.0 blocked (compression risk). 1.0 s continuous valid pressure before start.
4. **Quality gate:** motion epoch when LIS2DW12 > 0.08 g RMS in a 1 s epoch; reject when clean time < 12 s (`REJECTED_QUALITY`, reason `ARTIFACT` or `PRESSURE`); max 3 repositioning attempts.
5. **Baseline:** built from the first 3 sessions that pass the gate, then locked. **No alert while `BASELINE_BUILDING`.** Only a Néphrologue re-baselines, with a reason and an audit event. Rejected sessions never count.
6. **Thresholds are configuration**, not constants in code. Defaults come from the canonical spec and are marked "à calibrer au banc".
7. **Status vocabulary** is fixed: `NORMAL`, `TO_CONFIRM`, `UNUSUAL_EVOLUTION`, `REJECTED_QUALITY`, `BASELINE_BUILDING`.
8. **Never lose a session.** Unsynced data is never overwritten or deleted; sync is idempotent per `idempotencyKey`.
9. **Bench reveal rule** is enforced on the server: no objective data before the palpation answer is saved.
10. **No clinical claim from synthetic data.** Golden tests prove the math, not the medicine.

## 5. Engineering hard rules

1. **Test first.** Every use case has a named test (`pre-dev/10-build-plan.md` §4). Tag test names with `[UC1]`..`[UC13]`, `[G1]`..`[G9]`, `[DISCLAIMER]`, `[NO-LOSS]`, `[PSEUDO-SCAN]`, `[AUTHZ-MATRIX]` so the visual test matrix can find them.
2. **Contract first.** Change `openapi.yaml` and `schema.prisma` in the same task, regenerate `shared-types`, never hand-edit `src/generated/`.
3. **Edit only claimed files.** Workers claim before touching.
4. **No commits by workers.** Only the orchestrator commits accepted work.
5. **No new dependencies** without a brief that says the user approved them.
6. **No secrets in tracked files.** Only `.env.example` with placeholders. Device Wi-Fi credentials come from provisioning.
7. **Python runs through `uv`** (`uv run ...`). The bare `python` command on this machine is the Microsoft Store alias.
8. **UI copy is French**, direct, no hype, no "AI score" without the measured evidence beside it.

9. **UI work uses the modern design skills.** Any visual change loads `dsfav-design`, which makes `unslop`, `impeccable` (product register, reads `PRODUCT.md`) and `hallmark` (audit and self-critique) mandatory. `design-taste-frontend` is for brand pages only, never clinical screens. `ui-ux-pro-max` is not used. Tokens and shared primitives only, no raw ISO dates or enum codes on screen, every state designed. A UI task is not done without a real browser screenshot and zero console errors. Briefs for web tasks list these skills, and the done report quotes one rule applied from each.
10. **Academic dossier.** Every closed milestone gets a report in `docs/academic/` (skill `dsfav-academic`), then `pnpm academic` and `pnpm context-pack`.

## 6. Never

Deploy, publish, or upload anything. Claim a check passed without running it. Weaken a lint or type rule to make a build pass.
