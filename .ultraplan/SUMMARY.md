# DSFAV v1 · Summary

**What:** the full DSFAV chain working on a virtual device: capture with quality gate, signal analysis, personal baseline and alerts, nurse and nephrologist screens, offline safety, device sync, intern bench. Decision aid only.

**When:** 3 days, 5 batches (A-E), 15 sections, 32 tasks. Critical path: contract → auth → measurements → relay → demo.

**Done means:** the 8-step demo script + bench scenario pass as Playwright tests from a clean database; every UC row in the visual test matrix is PASS.

**Cut line if late:** devices screen polish → dashboard calendar → STFT heatmap → bench screen (keep API) → devices screen (keep sync API). Never cut: quality gate, baseline rules, disclaimer, no-loss.

**Risks:** [red] schedule · [red] contract churn · [red] DSP math · [yellow] agent output quality · [yellow] no hardware yet.

**Execute:** orchestrator turns each `sections/section-NN-*.md` into hub task `T-snn` and dispatches by batch (`sections/index.md`).
