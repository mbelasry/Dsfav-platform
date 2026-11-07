# DSFAV — Design System, UI Logic & Motion Architecture

## 1. Design Thesis
**"Tactile Hemodynamics Made Visible."**
DSFAV blends the calm, high-trust medical clarity of **DocuVerse** with the structured diagnostic callouts and intelligent clinical summaries of **SynthCare**. It avoids dark, cluttered ICU monitor tropes in favor of an airy, daylight-first bento workspace where complex signal processing (ADXL355 vibration waveforms, STFT spectrograms, and LIS2DW12 artifact gates) feels effortless to read in 3 seconds.

## 2. Color Tokens (CSS Variables)
```css
:root {
  /* Surfaces (DocuVerse Alabaster & Pure Bento Cards) */
  --bg-canvas: #F3F6F8;
  --bg-surface-primary: #FFFFFF;
  --bg-surface-subtle: #F8FAFC;
  --bg-surface-glass: rgba(255, 255, 255, 0.85);

  /* Typography Hierarchy */
  --text-primary: #0F172A;      /* Deep Slate */
  --text-secondary: #475569;    /* Clinical Muted Slate */
  --text-tertiary: #94A3B8;     /* Labels & Units */

  /* Brand & Interactive Accents (SynthCare Indigo + DocuVerse Emerald) */
  --accent-primary: #4F46E5;    /* SynthCare Royal Indigo - Active Nav & Primary CTA */
  --accent-teal: #0D9488;       /* Vascular Arterial/Venous Flow Accent */
  
  /* Semantic Clinical States */
  --status-normal: #10B981;     /* DocuVerse Emerald: "Mesure correcte" / Baseline OK */
  --status-warning: #F59E0B;    /* Amber: "Évolution inhabituelle" (UC9) / Reposition Sensor (UC3) */
  --status-critical: #EF4444;   /* Crimson: Severe Stenosis Shift / FAV Compression Warning */
  --status-artifact: #8B5CF6;   /* Violet: LIS2DW12 Arm Motion Artifact Masked (UC4) */

  /* Borders & Elevation */
  --border-subtle: #E2E8F0;
  --shadow-bento: 0 4px 20px -2px rgba(15, 23, 42, 0.05);
  --radius-bento: 20px;
  --radius-pill: 9999px;
}

3. Typography System

  - UI & Clinical Headings: Plus Jakarta Sans or Inter (SemiBold 600 for card
    titles, Medium 500 for navigation).
  - Biometric Numerals & DSP Metrics: JetBrains Mono with font-variant-numeric:
    tabular-nums (ensures live 20–30s countdowns, kPa pressure readouts, and Hz
    frequencies never jitter horizontally).
  - Scale:
      - Hero Vital Readout: 2.25rem (36px), Weight 700 (184 Hz, 0.14 g RMS)
      - Section Title: 1.125rem (18px), Weight 600
      - Micro-Badge / Axis Label: 0.75rem (12px), Uppercase tracking 0.04em

4. Layout Grid & App Shell

  - Desktop Viewport (1440x900): 3-Zone Bento Shell inside a 24px outer padded
    frame:
    1.  Left Navigation Rail (240px fixed): DSFAV logo, role badge (Infirmier,
        Néphrologue, Interne), primary view links, connected ESP32-C3 hardware
        pill (live battery % UC13 + Wi-Fi badge UC12), and a bottom
        DocuVerse-style "Clinical Protocol Card" reminding the operator of
        the 20–30s non-compressive placement rule.
    2.  Center Primary Workspace (7fr): Anatomical Vascular Arm Map + Real-time
        Waveform/Spectrogram Canvas + Longitudinal Baseline Sliders.
    3.  Right Clinical Context Column (4fr): Pseudonymized Patient Header Card
        (ID: PT-CAS-8841), 2x2 Biometric Sparkline Grid (RMS Energy, Dominant
        Freq, Contact Pressure, Artifact Index), and the SynthCare-inspired
        "DSFAV Signal Explainer" card.

5. Motion Design Logic & Micro-Interactions

1.  Pressure Gate Spring Gauge (UC2 / UC3):
      - As the nurse places the device on the skin, a horizontal target bar
        animates using Framer Motion spring physics (stiffness: 280,
        damping: 24).
      - Too Low (<2 kPa): Bar pulses soft amber ("Appui insuffisant").
      - Optimal Zone (3–8 kPa): Bar locks into --status-normal (#10B981) with a
        subtle ripple and enables the 30s auto-countdown.
      - Too High (>10 kPa — FAV Compression Risk): Bar flashes --status-critical
        (#EF4444) with an immediate shake micro-animation (x: [-4, 4, -4, 0])
        and banner "Attention : Ne pas comprimer la FAV — Repositionner le
        capteur".
2.  Real-Time Dual-Stream Waveform (UC1 & UC4):
      - Rendered on a 60fps HTML5 Canvas sweep (left-to-right phosphor-style
        medical trace).
      - Top trace: ADXL355 thrill vibration in surgical teal (#0D9488).
      - Bottom trace: LIS2DW12 arm movement in slate-violet. Whenever LIS2DW12
        spikes above threshold, a translucent violet curtain
        (rgba(139, 92, 246, 0.18)) smoothly overlays that exact time segment on
        the top trace with a pill badge "Artéfact mouvement écarté (UC4)".
3.  What Must NEVER Animate:
      - Axis scales, frequency gridlines, clinical alert banners, and the
        mandatory medical disclaimer footer must remain rock-steady to prevent
        visual fatigue in a busy clinic.


---


