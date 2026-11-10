# DSFAV: guide to every page

DSFAV is a **decision aid, never a diagnosis**. Every screen that shows a measurement carries the same sentence: *Aide à la décision uniquement : la décision d’un examen écho-Doppler reste médicale.* All data you see today is **synthetic** (a virtual device and a database seeded for the demo).

## Run it

| Service | Address | Start |
|---|---|---|
| Web app | http://localhost:3000 | `cd apps/web-nextjs && pnpm exec next dev -p 3000` |
| API | http://localhost:3101 | `cd apps/api-nestjs && pnpm build && PORT=3101 node dist/main.js` |
| Signal processing (DSP) | http://localhost:8010 | `cd apps/dsp-python && uv run uvicorn dsfav_dsp.api:app --port 8010` |
| Database | port 5433 | `docker compose up -d postgres` |

Demo accounts (password `demo1234`): `nurse@`, `nephro@`, `intern@`, `admin@dsfav.local`.
Virtual device: `scripts/simulator` (see its README). The 8-step demo script is in `e2e/tests/demo.spec.ts`.

## Who sees what

Source of truth: `docs/AUTHZ.md` (same table is used by the web and the API).

| Page | Nurse | Nephrologist | Intern | Admin |
|---|:--:|:--:|:--:|:--:|
| Capture | yes | | | |
| Dashboard (queue) | yes | yes | | |
| Patients, patient detail | yes (read) | yes | | |
| Notes and follow-ups | | yes | | |
| Baseline history | | yes | | |
| Training bench | | | yes | |
| Bench history | | read | yes | |
| Devices | view | view | | calibrate |
| Clinical settings | | publish | | draft only |
| Audit log | | yes | | yes |
| Users | | | | yes |

Home page after login: nurse `/capture`, nephrologist `/dashboard`, intern `/training-bench`, admin `/devices`.

## The pages

| Page | Address | What it does | Rule it enforces |
|---|---|---|---|
| Login | `/login` | Email and password; lists the demo accounts in development | Wrong credentials give one generic message |
| Capture | `/capture` | The nurse picks a patient pseudonym and runs a 25 s measurement. Live signal, pressure gauge, quality gate, result card | Pressure zones 2.5/3.0/8.5/9.0 kPa; 1 s stable pressure before start; motion above 0.08 g in a 1 s window is excluded; under 12 s clean time means rejected; at most 3 repositioning attempts |
| Result card | inside Capture | Status, features (RMS, dominant frequency, ratio), explanation with numbers, optional *Avis complémentaire* | Statuses: NORMAL, TO_CONFIRM, UNUSUAL_EVOLUTION, REJECTED_QUALITY, BASELINE_BUILDING |
| Dashboard | `/dashboard` | Today's patient queue. Five tiles count the queue per status (inhabituelle, à confirmer, à refaire, référence en cours, correcte); clicking a tile filters the table below, clicking it again clears the filter | No alert while the baseline is building. Bench (phantom) sessions never appear here |
| Patients | `/patients` | List of pseudonymised patients with baseline state | No name, birth date or contact data anywhere |
| Patient detail | `/patients/PT-CAS-8841` | Trend chart with the baseline mean, accessible data table, sessions, notes, re-baseline | Baseline = first 3 valid sessions, then locked; only a nephrologist re-baselines, with a reason and an audit event |
| Notes | `/notes` | Clinical notes and follow-up intents per patient | Nephrologist only |
| Baseline history | `/baseline-history` | Archived baseline versions with reason and date | Nephrologist only |
| Devices | `/devices` | Fleet: battery, last sync, failed items, gain, calibration history | Only admin calibrates; sync is idempotent, no session is lost |
| Clinical settings | `/settings/clinical` | Active configuration, threshold proposals and approvals | Every default threshold is marked "à calibrer au banc"; reviewer must differ from author |
| Training bench | `/training-bench` | Intern trains on a phantom: palpation answer first, then objective data | Server blocks the objective data until the palpation answer is saved |
| Bench history | `/bench-history` | Past bench sessions and concordance | Intern sees own sessions; nephrologist read only |
| Audit log | `/admin/audit` | Who did what and when, filterable | Never shows personal data |
| Users | `/admin/users` | Role and status of accounts | Admin only |
| Forbidden / Not found | `/forbidden`, any bad address | French messages | Disallowed pages redirect to the role's home |

## What is real and what is simulated

| Part | State |
|---|---|
| Web, API, database, signal processing, permissions, audit, sync, bench | **Real software**, tested |
| Signals | **Synthetic**: made by the simulator and the signal model |
| Thresholds (for example 3.4) | **Defaults**, "à calibrer au banc"; not clinically validated |
| Explainable AI card | **Demo grade**: trained on synthetic data only, labelled "Données synthétiques, non cliniques"; never changes the status, never alerts |
| Firmware | **Skeleton** that compiles on the PC and matches the protocol; **not run on a real board** |

## Where to read more

| Need | File |
|---|---|
| Project rules (clinical and engineering) | `AGENTS.md` |
| Architecture | `docs/ARCHITECTURE.md` |
| Decisions and why | `docs/DECISIONS.md` |
| Permissions | `docs/AUTHZ.md` |
| Security and privacy checks | `docs/SECURITY.md` |
| Device protocol | `docs/protocol/device-protocol.md` |
| Bench study protocol and forms | `docs/bench-study/` |
| Hardware bring-up checklist | `docs/hardware/bringup.md` |
| AI design | `docs/ai/design.md` |
| Known gaps | `docs/BACKLOG.md` |
| 30-day plan | `docs/PLAN-30-JOURS.md` |
| Academic reports (French, with PDFs) | `docs/academic/` |
| Visual map (architecture, API, database) | `pnpm visual` (control room on port 4600) |

## Tour

Screenshots taken by `e2e/tests/tour.spec.ts` on the demo data (`pnpm demo:reset -- --yes`). Retake them with:
`cd e2e && WEB_URL=http://localhost:3000 pnpm exec playwright test tests/tour.spec.ts --workers=1 --timeout=240000`.

### 1. Login
![Login](visual/screens/tour-login.png)
Email and password. In development the four demo accounts are listed.

### 2. Nurse
**Capture** (`/capture`, demo mode on): live thrill and motion traces, pressure strip with the 3.0 to 8.5 kPa zone, quality card, result.
![Capture](visual/screens/tour-nurse-capture.png)
**Dashboard**: the day's queue. Five count tiles (click one to filter the table) and the list of patients to review.
![Dashboard](visual/screens/tour-nurse-dashboard.png)
**Patients** and **patient detail**: trend of RMS per session against the baseline, metric tiles, session list, spectrogram, notes.
![Patients](visual/screens/tour-nurse-patients.png)
![Patient detail](visual/screens/tour-nurse-patient-detail.png)
**Devices** (view only for the nurse).
![Devices](visual/screens/tour-nurse-devices.png)

### 3. Nephrologist
**Dashboard**, then **Clinical settings** (thresholds marked "à calibrer au banc", proposals), **Notes and follow-ups**, **Baseline history**, **Bench history**, **Audit log**.
![Nephrologist dashboard](visual/screens/tour-nephro-dashboard.png)
![Clinical settings](visual/screens/tour-nephro-settings.png)
![Notes](visual/screens/tour-nephro-notes.png)
![Baseline history](visual/screens/tour-nephro-baseline-history.png)
![Bench history](visual/screens/tour-nephro-bench-history.png)
![Audit log](visual/screens/tour-nephro-audit.png)

### 4. Intern
**Training bench**: configure the phantom, describe the palpation, then compare (the server hides the objective data until the palpation is saved). **Bench history**.
![Training bench](visual/screens/tour-intern-training-bench.png)
![Intern bench history](visual/screens/tour-intern-bench-history.png)

### 5. Admin
**Devices** (calibration), **Users**, **Audit log**, **Clinical settings** (drafts only).
![Admin devices](visual/screens/tour-admin-devices.png)
![Admin users](visual/screens/tour-admin-users.png)
![Admin audit](visual/screens/tour-admin-audit.png)
![Admin settings](visual/screens/tour-admin-settings.png)

### 6. Refused access
A role that opens a page it may not use is redirected to its home page with a French message.
![Forbidden](visual/screens/tour-forbidden.png)
