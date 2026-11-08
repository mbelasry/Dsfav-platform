# Section 14: Explainable AI layer (second opinion, rules stay in charge)

## Overview
Add a transparent learning layer beside the rule engine. It learns a model of normal from baseline-style data and a simple classifier from labelled features, runs inside the DSP service, and returns a second opinion with the measured evidence. It never replaces the rule status, never raises an alert on its own, and is trained only on data clearly labelled synthetic until real bench data exists.

## Risk: [red] - must not look like a clinical result; the project rule forbids an AI score without evidence

## Dependencies
- Depends on: 02, 09 · Blocks: 12 · Week 2-4

## TDD Test Stubs
- Test: rule status is identical with the AI layer on or off [UC7] [UC9]
- Test: no AI output while the baseline is building [UC7]
- Test: the AI result always carries its evidence: features, baseline values, model version, training data label
- Test: a model trained on synthetic data displays the label Donnees synthetiques, non cliniques
- Test: model file is versioned and its version is stored on the measurement
- Test: training is deterministic from a fixed seed and reproduces the same metrics
- Test: the app works with the model file missing (graceful off)

## Tasks

<task type="auto" id="14-01">
  <name>Design note and decision</name>
  <files>docs/DECISIONS.md, docs/ai/design.md</files>
  <action>Write D-013: transparent models only (distance to baseline in feature space, logistic regression on features), implemented with numpy and scipy already installed, no new dependency. State what the AI may and may not do.</action>
  <verify>grep -n D-013 docs/DECISIONS.md</verify>
  <done>decision recorded</done>
</task>

<task type="auto" id="14-02">
  <name>Features and normality model</name>
  <files>apps/dsp-python/src/dsfav_dsp/ai/features.py, apps/dsp-python/src/dsfav_dsp/ai/normality.py, apps/dsp-python/tests/ai</files>
  <action>Per-patient robust distance of the new session from its locked baseline using several features (RMS, dominant frequency, ratio, spectral width). Returns distance and the top contributing features.</action>
  <verify>cd apps/dsp-python && uv run pytest tests/ai</verify>
  <done>tests green</done>
</task>

<task type="auto" id="14-03">
  <name>Trainable classifier on labelled features</name>
  <files>apps/dsp-python/src/dsfav_dsp/ai/classifier.py, apps/dsp-python/scripts/train.py</files>
  <action>Logistic regression written with numpy; trains from a CSV of labelled features (clamp 0/30/50/75 mapped to classes); saves a versioned model file with metrics and a training-data label.</action>
  <verify>cd apps/dsp-python && uv run pytest tests/ai</verify>
  <done>training reproducible, metrics file written</done>
</task>

<task type="auto" id="14-04">
  <name>Second-opinion output in the pipeline</name>
  <files>apps/dsp-python/src/dsfav_dsp/pipeline.py, apps/dsp-python/src/dsfav_dsp/api.py, pre-dev/05-api-contracts/openapi.yaml, apps/api-nestjs/prisma/schema.prisma</files>
  <action>Add an optional aiOpinion block to the result (level, evidence, model version, data label). Contract and schema change together. Rules unchanged.</action>
  <verify>cd apps/dsp-python && uv run pytest && pnpm contract</verify>
  <done>rule results byte-identical with the layer off</done>
</task>

<task type="auto" id="14-05">
  <name>Show it in the app</name>
  <files>apps/web-nextjs/src/features/patients, apps/web-nextjs/src/features/capture</files>
  <action>A discreet card Avis complementaire: the evidence first, then the level, always under the verbatim disclaimer; hidden while BASELINE_BUILDING and when no model is loaded.</action>
  <verify>pnpm --filter @dsfav/web test</verify>
  <done>tests green</done>
</task>

<task type="auto" id="14-06">
  <name>Real-data path</name>
  <files>docs/ai/real-data.md, apps/api-nestjs/src/modules/bench</files>
  <action>Export labelled features from the bench study (section 09) into the training format; document how to retrain, validate and replace the model, and the acceptance bar before it is shown to clinicians.</action>
  <verify>ls docs/ai</verify>
  <done>document present</done>
</task>
