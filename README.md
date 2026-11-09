# DSFAV

Handheld device and web app that measure the vibration ("thrill") of a dialysis fistula and turn it into a quality-checked, patient-specific record. **A decision aid, never a diagnosis.** All patients are pseudonyms; all current data is synthetic.

Start here:

| You want to | Read |
|---|---|
| Run it and see every page, by role | [docs/GUIDE-PAGES.md](docs/GUIDE-PAGES.md) |
| Understand the rules (clinical and engineering) | [AGENTS.md](AGENTS.md) |
| See how it is built | [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) |
| Know who may do what | [docs/AUTHZ.md](docs/AUTHZ.md) |
| Know why choices were made | [docs/DECISIONS.md](docs/DECISIONS.md) |
| Know what is missing | [docs/BACKLOG.md](docs/BACKLOG.md) |
| Follow the 30-day plan | [docs/PLAN-30-JOURS.md](docs/PLAN-30-JOURS.md) |
| Present it to a teacher | [docs/academic/](docs/academic/00-sommaire.md) (French reports and PDFs) |

## Layout

```
apps/web-nextjs/        web app (Next.js)
apps/api-nestjs/        API, database access, permissions, sync
apps/dsp-python/        signal processing and the explainable AI layer
packages/shared-types/  types generated from the API contract
firmware/esp32c3-dsfav/ device firmware skeleton
scripts/simulator/      virtual device
e2e/                    browser tests
docs/                   documentation
```

## Status

Software: complete for the virtual device. Hardware: parts not ordered, firmware never run on a board. Clinical validity: not established; thresholds are defaults to calibrate on a bench study.
