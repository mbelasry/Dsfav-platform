# DSFAV v1 · PRD (plain language)

Detailed rules live in `pre-dev/09-canonical-spec.md`; this PRD only fixes what v1 is.

## 1. What we're building
A working DSFAV platform that a supervisor can watch end to end on a laptop, without the physical device: a virtual device sends a 25-second measurement, the system checks its quality, analyses the signal, compares it with the patient's own history, stores it, and shows it to the nurse and the nephrologist. It also keeps measurements safe when the network drops, and lets an intern train on the phantom bench.

## 2. The problem
Fistula monitoring today relies on touch (subjective) or Echo-Doppler (too costly to repeat 3 times a week). DSFAV v1 must prove the full chain works on software, so the hardware can plug in later behind the same protocol.

## 3. Who it's for
Nurse (captures at the chair, tablet), nephrologist (reviews history, decides), intern (bench training), supervisor (watches the demo). Admin exists only as a seeded account that sees devices.

## 4. What it does (priority order)
**Must (the demo fails without it)**
1. Log in with one of 4 seeded roles; each role sees only what the roles table allows.
2. Nurse picks a pseudonymous patient code; an unknown code asks for confirmation before creating a history.
3. Live capture from the virtual device: pressure gauge, battery, live waveform; start blocked outside the safe pressure window; 25 s capture; motion seconds masked.
4. Quality gate: rejected under 12 s of clean signal, with the reason (motion or pressure); 3 repositioning attempts max.
5. Analysis under 1.5 s: RMS, dominant frequency, spectral ratio, spectrogram; first 3 valid sessions build the baseline (no alert), then each session is compared; one session above threshold = « À confirmer », two in a row = « Évolution inhabituelle ».
6. Every attempt stored, accepted or rejected; nephrologist sees history, comparison bars, explanation with numbers, can add a note and record a follow-up intention (no order sent).
7. The exact disclaimer on every measurement screen and API response.
**Should (v1 promise, cut last)**
8. Offline: if the network drops, the measurement waits on the tablet and syncs later; duplicate sends never create duplicates; nothing is lost.
9. Device list with battery, sync state and gain calibration value; patient continuity across two devices.
10. Intern bench: configure flow and narrowing, describe palpation (locked), then capture; objective data is refused by the server before the palpation is saved; concordance score labelled « indicateur pédagogique ».
**Could (only if time remains)**
11. Dashboard calendar and timeline, patients list sparklines, STFT heatmap polish.

## 5. How it should feel
The « Soft Bento » look (`artifacts/DSFAV_DESIGN.md`): airy, big light numbers, one job per card, French, readable from 1.5 m.

## 6. What it connects to
Virtual device (WebSocket), API, signal engine, database. No hospital system, no email, no external service.

## 7. What it does NOT do (v1)
Diagnosis. Real firmware. Clinical settings editing screen (thresholds are seeded config, changes by file with an audit entry). Password reset, refresh tokens, multi-clinic. Redis queues, TimescaleDB features, MinIO (raw sessions stored in Postgres). Mobile app.

## 8. How we'll know it works
The demo script (`pre-dev/10-build-plan.md` §8, 8 steps) runs green as one Playwright test from a clean database, plus the bench scenario. Golden tests G1-G9 pass. Traceability matrix: every UC1-UC12 row PASS (UC13 battery covered by simulator). No-loss property test passes.

## 9. Business model
Academic prototype; no revenue in v1. Cost targets (FC2) are hardware and stay on the hardware checklist.

## 10. Risks
1. **3-day schedule** for work sized at weeks: mitigated by frozen contract on day 1, parallel executors, and a cut line.
2. **Contract churn** breaks parallel lanes: contract frozen first, changes only through the orchestrator.
3. **DSP math wrong but green**: golden tests written before the pipeline, by a different agent.
4. **Agent output quality**: every task reviewed by a separate verifier against the clinical rules.
5. **No hardware yet**: simulator speaks the exact protocol the firmware will use.
