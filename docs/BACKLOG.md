# Backlog

Non-blocking items from reviews and setup. One line each: `- [area] item (source)`.

- [contract] Update openapi.yaml and prisma schema to canonical spec §6-7 (PROGRESS.md, M1)
- [pre-dev] Fill market, competition and business-case evidence (PROGRESS.md, phase 1)
- [pre-dev] Full reference for the "Nature Communications 2026" citation (canonical spec conflict 13)
- [hardware] H0: order parts, confirm ESP32-C3 flash size (build plan §2)
- [decision] Supervisor answers the 7 open decisions (canonical spec §13)
- [executors] claude-ds1/2/3 need DeepSeek balance top-up (ping 2026-11-07)

- **T-s01** (review review-T-s01-mw6jiz9n): The run prompt permits blocking only functional, accessibility, or visible layout defects after Rework sections exist. The requested OpenAPI and Prisma scan cases are present, and `name`/`in` are absent from property structural keys. I did not rerun tests.

- **T-s03** (review review-T-s03-mw6js9gb): [Certain] `session.ts` falls back to `usr-unknown` when a verified token has no `sub` or `id`; reject tokens without a pseudonymous ID. | [Certain] The login 401 test is tagged `[UC5]`, but the brief does not identify the relevant UC, so its traceability mapping remains unconfirmed. | [Certain] The gauge and status pill still use malformed-looking French labels in console output; the required byte check found no UTF-8 replacement characters, so this is not a confirmed encoding defect.

- **T-s01** (review review-T-s01-mw6k4lvi): Required proof reruns were blocked by read-only permissions: `pseudo-scan` could not write Jest’s temp cache, and `pnpm contract` could not write the generated API file.

- **T-s06** (review review-T-s06-mw6slc5a): [Likely] Scenario thresholds and frequencies are hardcoded in `scenarios.py`; AGENTS.md requires thresholds to come from configuration and be marked “à calibrer au banc.” The single-rework stop rule makes this non-blocking.

- **T-s15** (review review-T-s15-mw6v1dr4): [Certain] The web suite has 4 failing assertions in the out-of-scope `patient-detail.test.tsx`, as reported in the changelog. They are unrelated to this rename; handle them in T-s10.

- **T-s15** (review review-T-s15-mw6v1dr4): [Certain] The web suite has 4 failing assertions in the out-of-scope `patient-detail.test.tsx`, as reported in the changelog. They are unrelated to this rename; handle them in T-s10.

- **T-s05** (review review-T-s05-mw6vc3gh): [Certain] `apps/api-nestjs/src/main.ts` does not load `apps/api-nestjs/.env`; local API startup requires `DATABASE_URL` and `JWT_SECRET` to be exported by the caller. Tests load `.env` separately. This is outside the blocking rework criteria.

- **T-s05** (review review-T-s05-mw6vc3gh): [Certain] `apps/api-nestjs/src/main.ts` does not load `apps/api-nestjs/.env`; local API startup requires `DATABASE_URL` and `JWT_SECRET` to be exported by the caller. Tests load `.env` separately. This is outside the blocking rework criteria.
- [api] app.module.ts holds placeholder controllers for devices, bench, config and audit that return fake success; T-s07/T-s11/T-s12 must replace them (review of T-s05, 2026-11-07)
- [api] main.ts does not load apps/api-nestjs/.env: local start needs DATABASE_URL and JWT_SECRET exported (review of T-s05)
- [web] dev login accepts password123 and example emails infirmiere@/nephrologue@dsfav.local, while the seed uses nurse@/nephro@dsfav.local and demo1234; make them one set before the demo
- [ports] DSFAV API default port 3001 collides with the Morene UI dev server; run the API with PORT=3101 and API_URL=http://localhost:3101 for the web, or change the defaults

- **T-s16** (review review-T-s16-mw6vlfwf): dsfav-tdd calls for a tagged UC test for behavior changes. This task only renames the Next.js route guard, keeps its rules unchanged, and explicitly excludes tests, so no test was added.

- **T-s16** (review review-T-s16-mw6vlfwf): dsfav-tdd calls for a tagged UC test for behavior changes. This task only renames the Next.js route guard, keeps its rules unchanged, and explicitly excludes tests, so no test was added.

- **T-s09** (review review-T-s09-mw6w3uz5): `quality-card.tsx` uses a hard-coded 12 s minimum, `capture-client.tsx` creates an unknown patient locally without an API call, and `use-capture-socket.ts` simulates sync retry in memory. These are outside the final rework’s blocking items.

- **T-s10** (review review-T-s10-mw6wdx1v): [Certain] `apps/web-nextjs/src/features/patients/data/patients-api.ts:43` calls `GET /patients/{idPseudo}/notes`, absent from the frozen contract; remove the read or add it through a contract task. | [Certain] `apps/web-nextjs/src/features/patients/model/types.ts:33` and `adapters.ts:19` accept/map raw database rows despite the orchestrator’s rework decision to keep the adapter on the frozen contract shape; remove the raw-row fallback and leave backend alignment to T-s07. | [Certain] `apps/web-nextjs/src/features/queue/ui/dashboard-view.test.tsx:8` duplicates the disclaimer text in a fixture; import the shared disclaimer constant as required.
- [web] dashboard/patients: Next.js warning 'uncached data during prerendering' (wrap data reads in Suspense or await connection())

- **T-s13** (review review-T-s13-mw6wt2vl): [Certain] `devices/page.tsx:37` leaves sync failures and patient continuity unavailable because the frozen contract has no source for either; the orchestrator explicitly moved this item to backlog. | [Certain] The builder’s full web test run reported two failures in the untouched bench test file, a cross-lane break outside T-s13’s changed files.

- **T-s13** (review review-T-s13-mw6wt2vl): [Certain] `devices/page.tsx:37` leaves sync failures and patient continuity unavailable because the frozen contract has no source for either; the orchestrator explicitly moved this item to backlog. | [Certain] The builder’s full web test run reported two failures in the untouched bench test file, a cross-lane break outside T-s13’s changed files.
- [bench] confirm with T-s08 whether the web must send captureDone after RESULT in the capture socket (review of T-s17); set BENCH_DEVICE_ID to a seeded device uuid in apps/web-nextjs/.env.local for the demo
- [sandbox] codex sandbox cannot follow pnpm links (@prisma/adapter-pg looks missing to agents); API tests are run by the orchestrator at acceptance; consider node-linker=hoisted for apps/api-nestjs if agents need to run them (reported by T-s07 and T-s11)
- [api] sync batches need the 16mb JSON body limit in main.ts (T-s19) or real captures get 413

- **Offline queue and the web capture screen (found by T-s14, 2026-11-08).** The web capture screen only relays live frames over the WebSocket; the raw upload comes from the device, and the offline path is the device sync (`POST /devices/sync`, proven by the [NO-LOSS] API e2e and the simulator link-drop step). `libs/offline/queue.ts` is therefore not used by the capture hook. Decide before M6 whether a browser-side queue is needed at all (for a browser-initiated bench capture) or whether the file should be removed. No test proves a browser IndexedDB retry today.
- **Flaky `realtime.e2e-spec.ts` (2026-11-08).** Failed once in a parallel full run, then passed three times. Likely a timing race; rerun with `--runInBand` to confirm before changing it.

- **Failed sync items cannot be listed or retried from the UI (2026-11-08, T-w04).** `POST /sync-queue/{id}/retry` (nurse only) needs a SyncQueueItem id, but `DeviceSummary` only exposes `failedCount`. Add a nurse-visible `failedItems[{id, idempotencyKey, lastError}]` to the device detail contract, then the retry button on the device screen. The battery-trend chart was dropped (canonical spec only needs the last battery percentage).

- **Config version history and admin drafts have no API (2026-11-08, T-w06).** Only `GET /config/active`, `POST /config/threshold-proposals` and `.../approve` exist. Add `GET /config/versions` (history with status, author, reviewer, dates) and an ADMIN draft route (canonical spec section 10: admin may only draft), then the history list and admin draft form on the settings page.

- **Patient trend chart has a baseline mean line, not a band (2026-11-08, T-w06).** `PatientHistory` returns only baseline means (rmsG, peakFreqHz, stenosisRatio). `BaselineVersion` stores the standard deviations; add them to the history contract (`baseline.rmsStd`, etc.) and draw the band on the chart.

- **Demo history is too uniform (2026-11-09, T-w19).** The seeded sessions of the same scenario have identical features (for example rms 0.145, ratio 0.32, 68 Hz for the three healthy ones), so the trend and sparklines look like clean steps. Add small seeded jitter (about 3 to 5 percent) to the simulator presets. Also the "moderate" preset lowers RMS (0.131 g) while raising the ratio; decide with the supervisor whether stenosis should raise or lower RMS in the model.


- **No list route for threshold proposals (2026-11-10, T-w22).** The settings page can only show the proposal created in the current session; add `GET /config/threshold-proposals` (id, author role, date, proposed value, status) so a second nephrologist can approve from the list. Same gap as the missing config version history.

- **Devices page says "Configuration indisponible" (2026-11-10, tour).** The active clinical configuration has no battery or gain thresholds (canonical spec: warn below 20 %, block below 15 %), so the fleet cards show "Seuils indisponibles". Add `batteryWarnPct`, `batteryBlockPct` and `gainTolerancePct` to the config values and the seed, or hide the banner.
- **Notes page shows raw ISO dates (2026-11-09T02:37:59.360Z) and wraps the pseudonym over two lines (2026-11-10, tour).** Format dates in French (dd/MM/yyyy HH:mm) and add `whitespace-nowrap` to the pseudonym cell.

- **Metric tiles on the patient page show flat sparklines (2026-11-10, LT-21).** With 2 sessions the lines carry no information; unslop says stat cards are numbers. Remove them or show them only from 5 sessions, and update the sparkline tests.
- **Devices page values are seed values and not live (2026-11-10, LT-21).** Battery 95/78/54/12 and the gain of UNIT-04 come from `prisma/seed.ts`; last sync is when the seed or tests ran; the 8 failed items of UNIT-01 are leftovers of negative tests. Add a 30 s auto-refresh, make `demo:reset` clear test-made failed sync items, and run the simulator to produce real battery and sync values.
- **Acquisition layout (2026-11-10, LT-21).** Three equal top cards and pressure shown twice (card and strip). At 900 px high the sticky footer covers the bottom of the chart; shrink the top row so the whole chart fits.
- **Design context files (2026-11-10, LT-21).** `hallmark audit` was not run on the reworked pages and `impeccable document` has not produced `DESIGN.md`.
- Resolved: raw ISO dates and the wrapped pseudonym on the notes page (2026-11-10, LT-21).
