# ADR-003: Patient-Specific Baseline vs Population Thresholds (`FP3` / `UC7`)

- **Status:** Accepted
- **Context:** Fistula acoustics/vibrations vary drastically between patients due to vessel depth, anastomosis angle, and blood pressure.
- **Decision:** Never diagnose against a static population average. Lock a **personal baseline vector** ($\mu_{patient}, \Sigma_{patient}$) from the patient's first 3 validated measurements and flag `Évolution inhabituelle` (`UC9`) based on intra-patient Mahalanobis/Z-score drift.

---

