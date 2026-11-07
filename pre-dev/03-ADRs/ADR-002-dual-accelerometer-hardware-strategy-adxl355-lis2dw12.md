# ADR-002: Dual-Accelerometer Hardware Strategy (ADXL355 + LIS2DW12)

- **Status:** Accepted
- **Context:** Capturing vascular thrill vibrations (20–400 Hz, micro-g amplitude) is highly susceptible to macroscopic patient arm movements during a 20–30s dialysis chair recording (`FC4`).
- **Decision:** Pair an ultra-low-noise **ADXL355** ($22.5\,\mu g/\sqrt{\text{Hz}}$) on the skin-contact pad with a secondary low-cost **LIS2DW12** accelerometer on the outer casing to measure bulk arm movement (`UC4`).
- **Rationale:** Validated by 2026 *Nature Communications* vascular access sensing literature. Allows deterministic epoch rejection in Python whenever arm movement exceeds threshold, avoiding false stenosis alerts.

---

