# Real Bench Data Pipeline and Model Lifecycle

> [!IMPORTANT]
> **Clinical Hard Rule:**
> Aide à la décision uniquement : la décision d’un examen écho-Doppler reste médicale.

## 1. Overview and D-013 Architecture

In accordance with Decision D-013, DSFAV incorporates an explainable machine learning layer designed as a transparent second opinion beside the deterministic rule engine. The model is a multinomial logistic regression classifier trained on named, reproducible physical features extracted from dialysis fistula thrill signals.

Until an approved real bench dataset is collected and validated, all model artifacts, training scripts, and evaluations operate under the explicit label:
`Données synthétiques, non cliniques`.

This document specifies the exact protocol to transition from synthetic simulation data to real physical bench data, including dataset formatting, retraining, automated validation against clinical acceptance bars, and governance boundaries.

---

## 2. Replacing Synthetic Data with Real Bench Measurements

Real bench data is gathered on an in-vitro dialysis fistula training phantom with a calibrated peristaltic flow circuit and controlled clamp stenosis.

### CSV Format Requirements

The training and validation pipelines ingest UTF-8 comma-separated CSV files conforming to the bench import specification (`docs/bench-study/import-format.md`).

#### Mandatory Columns
| Column Name | Type | Allowed Values | Clinical/Physical Meaning |
|---|---|---|---|
| `clamp_stenosis_pct` | Integer | `0`, `30`, `50`, `75` | Stenosis level imposed by the phantom clamp |
| `pump_flow_ml_min` | Float | `> 0` (e.g. `450.0`) | Circuit pump flow rate |
| `perceived_thrill` | Enum | `ABSENT`, `WEAK_DAMPENED`, `CONTINUOUS_SOFT`, `SYSTOLIC_ROUGH`, `HYPERPULSATILE` | Intern manual palpation sensation |
| `perceived_intensity` | Integer | `1` to `5` | Intern subjective intensity score |
| `measured_intensity_level` | Integer | `1` to `5` | Objective intensity tier from DSP RMS |
| `rms` | Float | Finite `> 0` | Acceleration root-mean-square in fistula thrill band |
| `dominant_hz` | Float | `15.0` to `450.0` | Peak Welch spectral frequency (Hz) |
| `ratio` | Float | Finite `> 0` | High-to-low band energy ratio ($E_{100-350} / E_{20-80}$) |
| `spectral_width` | Float | Finite `> 0` | Spectral centroid variance |
| `intern_notes` | String | Free text | Observations restricted strictly to phantom behavior |

#### Class Label Mapping
The classifier maps the 4 clamp conditions to discrete target classes:
- Clamp `0 %` $\rightarrow$ Class `"0"` (Normal baseline thrill)
- Clamp `30 %` $\rightarrow$ Class `"30"` (Mild stenosis)
- Clamp `50 %` $\rightarrow$ Class `"50"` (Moderate stenosis)
- Clamp `75 %` $\rightarrow$ Class `"75"` (Severe stenosis / hyperpulsatile)

#### Personal Data Prohibition
In accordance with AGENTS.md Section 4 Rule 2, any column or field identifying a natural person (e.g., `name`, `nom`, `prenom`, `cin`, `birth`, `date_of_birth`, `phone`, `telephone`, `address`, `email`, `patient`, `id_patient`) is strictly forbidden. The CSV ingestion logic in `train.py` and `validate_model.py` rejects non-compliant files immediately with exit code 2.

---

## 3. Retraining Procedure

Retraining is executed deterministically with NumPy and SciPy only (no heavyweight or opaque ML frameworks):

```bash
cd apps/dsp-python
uv run python scripts/train.py \
  --csv data/real-bench-features.csv \
  --output data/model-v2.json \
  --metrics data/model-v2.metrics.json \
  --seed 17
```

### Properties Guaranteed during Training
1. **Determinism:** Given the same CSV and seed, the resulting model artifact has an identical SHA256 checksum and identical weights.
2. **Feature Normalization:** Training standardizes features ($z = \frac{x - \mu}{\sigma}$) with a variance floor of $10^{-12}$ to avoid division by zero.
3. **Artifact Provenance:** The output JSON includes the feature names in canonical order, class names, normalization vectors, weight matrix, bias vector, metrics summary, and the data label.

---

## 4. Model Acceptance Bar

Before a newly trained model artifact can be deployed or presented to clinicians, it must be validated against a held-out test split of real bench recordings using `validate_model.py`:

```bash
cd apps/dsp-python
uv run python scripts/validate_model.py \
  --model data/model-v2.json \
  --csv data/held-out-bench-features.csv \
  --min-accuracy 0.85 \
  --min-per-class-accuracy 0.75
```

### Proposed Clinical Acceptance Bar
*(Propose numbers and mark them "to confirm with the supervisor")*

- **Overall Test Accuracy:** $\ge$ **85.0 %** *(to confirm with the supervisor)*
- **Per-Class Sensitivity (Recall):** $\ge$ **75.0 %** for every class (`"0"`, `"30"`, `"50"`, `"75"`) *(to confirm with the supervisor)*
- **Severe Stenosis (75%) Sensitivity:** $\ge$ **90.0 %** to prevent missing high-risk obstructions *(to confirm with the supervisor)*
- **Cross-Entropy Loss:** $\le$ **0.45** on the held-out validation split *(to confirm with the supervisor)*
- **Numerical Sanity:** Zero NaN, zero infinite values, and strictly positive scaling parameters across all features.

If any criterion fails, `validate_model.py` prints the rejection reasons and exits with exit code `1`, blocking deployment.

---

## 5. Model Versioning and Deployment

1. **Version Identifier:** Increment the version identifier (e.g. `dsfav-logreg-v2`) in `MODEL_VERSION` within `classifier.py`.
2. **Label Update:** Once a real bench study protocol is approved and signed off by the supervising nephrologist (Pr. El Moumni), update `training_data_label` from `"Données synthétiques, non cliniques"` to the official study reference code.
3. **Model Artifact Deployment:** Copy the validated model artifact to `apps/dsp-python/data/model.json`. The DSP service reloads the model on startup and fails closed if the file is absent or malformed.

---

## 6. What the AI Model May NEVER Do

To preserve clinical safety and regulatory boundaries:

1. **Never alter rule status:** The clinical state (`NORMAL`, `TO_CONFIRM`, `UNUSUAL_EVOLUTION`, `REJECTED_QUALITY`, `BASELINE_BUILDING`) is computed exclusively by the deterministic rule engine. The AI output is an auxiliary second opinion.
2. **Never configure clinical thresholds:** Thresholds (such as $3.4\sigma$, consecutive alerts count, pressure ranges) originate in audited `ConfigVersion` records approved by nephrologists.
3. **Never generate medical alerts:** The model cannot trigger an alarm, notify emergency staff, or substitute for an Echo-Doppler referral.
4. **Never run during baseline building:** While a patient's baseline is being established (`BASELINE_BUILDING`), no AI opinion is attached to API responses.
5. **Never ingest patient identity:** Model training and inference are blind to patient identity and demographic data.
6. **Fail closed:** If the model artifact is missing, unreadable, or uncalibrated, the DSP pipeline operates in pure rule-based mode without interruption.
