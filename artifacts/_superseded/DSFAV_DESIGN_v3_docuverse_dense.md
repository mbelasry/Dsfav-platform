# DSFAV: Design System (DocuVerse + SynthCare bento)

This is the original design logic from the unified source file, kept intact and tightened. Only readability, status and safety rules were added. Older variants are in `_superseded/`.

## 1. Thesis
**"Tactile hemodynamics made visible."** An airy, daylight-first bento workspace. Calm clinical clarity (DocuVerse) plus structured diagnostic callouts and a plain-language signal explainer (SynthCare). Complex signals (ADXL355 waveform, STFT, LIS2DW12 artifact gate) must read in 3 seconds. No dark ICU look, no cyberpunk.

Signature elements (every screen should have the ones that fit):
1. Alabaster canvas with white rounded bento cards.
2. Indigo pill for the active navigation item and for the one primary action.
3. A central **anatomical forearm vector map** with an emerald/amber glowing zone and **callout pins** linked to measurement cards.
4. **Compact vital cards** (value + unit + small sparkline + delta) in a 2×2 group.
5. **Horizontal baseline comparison bars** (patient baseline vs today).
6. A right-hand **Signal Explainer** card in plain French, with the non-diagnostic badge and the indigo follow-up button.
7. Left rail bottom: a **device card** (serial, Wi-Fi, battery bar) and a **protocol card** (emerald-tinted, reminds the 20 to 30 s non-compressive rule).

## 2. Tokens
```css
:root {
  /* Surfaces */
  --bg-canvas: #F3F6F8;
  --bg-surface: #FFFFFF;
  --bg-subtle: #F8FAFC;          /* inner wells inside a card */
  --border: #E2E8F0;
  --shadow-bento: 0 4px 20px -2px rgba(15, 23, 42, 0.05);
  --radius-bento: 20px;          /* cards */
  --radius-inner: 16px;          /* wells, nested blocks */
  --radius-control: 12px;        /* buttons, inputs */
  --radius-pill: 9999px;

  /* Text. Labels use slate-500, NOT slate-400: #94A3B8 on white fails contrast */
  --text-primary: #0F172A;
  --text-secondary: #475569;
  --text-label: #64748B;

  /* Brand */
  --accent: #4F46E5;             /* active nav, primary CTA, selected controls */
  --accent-tint: #EEF2FF;
  --teal-flow: #0D9488;          /* arterial flow and primary thrill trace */

  /* Clinical states: fill / border / readable text */
  --normal: #10B981;   --normal-tint: #ECFDF5;   --normal-text: #047857;
  --warning: #F59E0B;  --warning-tint: #FFFBEB;  --warning-text: #92400E;
  --critical: #EF4444; --critical-tint: #FEF2F2; --critical-text: #B91C1C;
  --artifact: #8B5CF6; --artifact-tint: #F5F3FF; --artifact-text: #6D28D9;
}
```
Fills (`--normal`, `--warning`…) are for bars, dots, chart marks and glows. **Text on tint uses the `-text` shade** so it stays readable.

## 3. Typography
- UI: Plus Jakarta Sans (or Inter). Card titles 600, nav 500.
- Numerals and DSP values: JetBrains Mono, `tabular-nums` (timers, kPa, Hz never jitter).
- Scale: hero vital 36 px / 700 (use only on the capture timer and the baseline deviation value), page title 24 px / 700, card title 16 to 18 px / 600, body 14 px, small 12 px, micro-badge 11 to 12 px uppercase with 0.04em tracking (badges only).

## 4. Layout
- Canvas padding 24 px, card gap 24 px, card inner padding 20 to 24 px. Max width 1440.
- **Patient insights (reference layout):** 12-column grid → left rail 2 cols (white card), center 6 cols, right 4 cols.
- **Capture:** stacked full-width cards under a header bar: 1) pressure gate, 2) dual oscilloscope. On tablet, rail collapses to icons.
- **Bench:** header bar, then 4 / 8 split (setup left, comparison right).
- **Fleet:** header bar, 4-card KPI row, full-width table card, optional right feed.
- Left rail contents: logo (emerald rounded square with pulse icon), role badge, nav links, then device card and protocol card at the bottom.

## 5. Components
- **Nav item:** rounded-xl; active = indigo fill + white text; inactive = slate text, light hover.
- **Status pill (UC9 etc.):** rounded-full, tint background, 1px border, icon + text. Never color alone.
- **Wells:** `--bg-subtle` blocks inside a card with 16 px radius and a `--border` hairline. (Never place a well inside a well.)
- **Sparkline card:** label (12 px label color), value (JetBrains Mono, 20 to 24 px), delta line in a state color with an arrow, 40 px-high sparkline of the last 8 sessions with the baseline as a thin dashed line.
- **Baseline bar:** 12 px high rounded bar on a slate-100 track; baseline bar in slate-400; today's bar emerald-to-amber fill with the value at the right in mono.
- **Callout pin:** a 10 px white-ringed dot on the map, a 1 px leader line to a small white label chip (title + one value).
- **Pressure gate bar:** segmented 12 px bar in zones, dark needle with spring motion, large mono readout.
- **Primary button:** indigo, 12 px radius, white text, verb + object; one per card group. Disabled = slate-300 plus a visible reason in text.

## 6. Pressure gate zones (canonical, see `../pre-dev/09-canonical-spec.md` §2)
Below 2,5 kPa insufficient (amber-red, blocks) · 2,5 to 3,0 tolerated low (amber) · **3,0 to 8,5 recommended (emerald)** · 8,5 to 9,0 tolerated high (amber) · above 9,0 compression risk (red, blocks). Scale runs 0 to 12 kPa.

## 7. Motion
- Pressure needle: spring (stiffness 280, damping 24). Optimal zone: soft emerald ripple on lock. Compression risk: short horizontal shake (x: 0, -4, 4, -4, 0), disabled under reduced motion.
- Waveform: phosphor-style left-to-right sweep on canvas (60 fps). ADXL355 trace teal, LIS2DW12 trace violet. When motion exceeds the threshold, a translucent violet curtain (`rgba(139,92,246,0.18)`) covers that time span on both traces with the pill « Artéfact mouvement écarté ».
- Baseline bars animate width in 0,6 s ease-out on load.
- **Never animated:** axes, gridlines, frequency scales, alert banners, the disclaimer.
- `prefers-reduced-motion`: no shake, no ripple, instant bar widths; the live trace keeps running (it is data) with a « Figer l'affichage » control.

## 8. Accessibility (WCAG 2.2 AA)
Visible focus rings (2 px indigo, 2 px offset), 44 px touch targets (48 px on capture), icon + text on every status, chart table twin (« Afficher les données »), labeled form fields, usable at 200% zoom, `lang="fr"`, decimal comma.

## 9. Content rules
French, direct. Buttons: verb + object. Explanations cite numbers. Pseudonyms only (PT-CAS-XXXX). Flagged = « Évolution inhabituelle », never a diagnosis word. Disclaimer, always visible and static: « Aide à la décision uniquement : la décision d’un examen écho-Doppler reste médicale. »

## 10. Still avoid
Dark themes, stock photography, glowing neon, real faces, emoji, unexplained "AI score" rings, and any wording like « sténose confirmée », « thrombose », « diagnostic ».
