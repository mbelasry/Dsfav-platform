# DSFAV: plan after v1 (written 2026-11-08)

State: v1 (M0 to M7 on a virtual device) is built, verified and tagged `v1-rc1`. 20/20 hub tasks accepted; API 117, web 98, DSP 25, simulator 28 and 10 end-to-end tests pass. All data is synthetic: nothing here supports a clinical claim.

Principle (karpathy + ponytail): finish what v1 promised before adding anything new; one change per step, each with a check.

## Track A: software, no hardware needed (about 4 days)

| # | Step | Check |
|---|------|-------|
| A1 | Close the contract gaps: `GET` notes route, sync-failure and continuity fields in the device summary, retry route (BACKLOG). Change `openapi.yaml` and `schema.prisma` together, regenerate types. | `pnpm contract` clean, new tagged tests pass |
| A2 | Decide the browser offline queue: wire it to bench capture or delete `libs/offline/queue.ts`. | If kept, a Playwright test aborts the route and proves no session is lost |
| A3 | M6 polish: fleet and sync screens against real data (calibration, battery, last sync), `[NO-LOSS]` property on the web side. | e2e step 8 asserts the retry, not only the link drop |
| A4 | Hub hygiene: confirm perch can run a job (ping hung), squash the generic "(autoloop accept)" commit messages before any release tag, switch `acceptGate` back to `enforce` now that one lane runs at a time (D-009). | one perch task accepted; `git log` readable |
| A5 | Firmware skeleton (H3, compile only): PlatformIO project that frames data exactly like `docs/protocol/device-protocol.md`, tested against the simulator server. | `pio run` builds; a protocol conformance test against the simulator passes |

## Track B: hardware (the critical path)

| # | Step | Owner | Check |
|---|------|-------|-------|
| H0 | Order the parts (BOM 900 to 1 500 MAD) and confirm the ESP32-C3 flash size: it sets the offline buffer size. | you | invoice and flash size written in `docs/DECISIONS.md` |
| H1-H3 | Bring-up, pressure and battery calibration, Wi-Fi framing, offline ring buffer. | you + firmware lane | noise floor logged; framing matches the simulator |
| M8 | Replace the simulator with the device, same protocol. | joint | demo script (8 steps) passes with the real device |
| M9 | Bench study with the nephrologist phantom and sign-off with Pr. EL MOUMNI; calibrate the "à calibrer au banc" thresholds from real data. | you + supervisor | concordance report from the bench API; thresholds moved into configuration |

Track B decides the project date. Track A can run entirely without it.

## Track C: academic and presentation (parallel, light)

| # | Step | Check |
|---|------|-------|
| C1 | Reports LT-11 to LT-14: backend core, web and design system, bench and concordance, integration and demo. | each report has sources per number; `pnpm academic` builds the PDFs |
| C2 | Rehearse the 8-step demo script live on the stack, 5 minutes, with the nephrologist and nurse logins. | one recorded dry run, no error state |
| C3 | One-page "what is proven and what is not" for the jury (math proven by golden tests, medicine not proven before M9). | reviewed against AGENTS.md rule 10 |

## Order

1. Today: A4 (hub hygiene) and A1 (contract gaps).
2. Next two days: A2, A3, A5, with C1 reports written as each step closes.
3. Day 4: C2 rehearsal, tag `v1.0` after a clean final run.
4. In parallel from now: H0, which only you can do.

## Risks

- Hardware not ordered: nothing after A5 can start (R: schedule). Mitigation: order this week.
- Thresholds are defaults: any demo number is a default "à calibrer au banc", never a result.
- Agent capacity: codex builds, agy reviews; perch is untested; shared quota with another project.
