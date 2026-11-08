# PRD: DSFAV 30-day development plan

## 1. What we are building
Four weeks that turn the finished virtual-device v1 into a polished, defensible project: a believable simulator, finished screens for the four roles, proven offline safety, a firmware skeleton ready for the day parts arrive, a complete bench-study kit, and the academic dossier for the jury. The product stays a decision aid, never a diagnosis.

## 2. The problem
v1 proves the pipeline on synthetic data, but it still has loose ends (missing routes, no browser-side offline proof), plain-looking synthetic signals, no firmware and no ready-to-run bench study. The hardware is not ordered, so the month must deliver value without it.

## 3. Who it is for
Nurse (captures), Nephrologue (reviews and calibrates), Intern (bench training), Admin (fleet). The month's final audience is the teacher and the jury.

## 4. What it does (by priority)
Must: a single role permission matrix enforced on API and web, with every page each role needs, tested per role; an explainable AI second opinion that never replaces the rules; close contract gaps; realistic signal model; offline and expired-login resilience with a test; polished screens for all four roles with keyboard and screen-reader support; fleet and sync screens; firmware that builds and speaks the protocol; academic dossier, poster and demo video script.
Should: bench-study kit (protocol, forms, import, concordance report, threshold proposal tool); hardening and performance pass.
Could: extra scenario presets; more charts.

## 5. How it should feel
Soft Bento design system v4, French copy, direct, no hype. No AI score without the measured evidence beside it.

## 6. What it connects to
Existing API, DSP service, simulator, Playwright e2e and the agent hub. Later (not this month): a real ESP32-C3 with ADXL355, LIS2DW12 and a pressure sensor.

## 7. What it does NOT do
No real hardware run, no patients, no clinical claim, no black-box model, no AI result without its evidence, no AI alert on its own, no deployment or upload, no new dependency without approval, no personal data of any kind.

## 8. How we will know it works
All suites green in one run on a fresh database (API, web, DSP, simulator, firmware native tests, e2e including the offline scenario); every use case tag still found by the test matrix; academic PDFs built; the 8-step demo rehearsed live without an error state; tag v1.0 on a clean tree.

## 9. Business model
None. Academic project.

## 10. Risks
Hardware not ordered (blocks M8 and M9 execution, mitigated by the kit and the skeleton); agent quota shared with another project; the signal model may be mistaken for clinical truth (mitigated by labels); visual work needs your eyes; perch untested.
