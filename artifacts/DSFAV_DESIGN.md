# DSFAV: Design System v4 "Soft Bento"

Target look: the two references in [`design-references/`](./design-references/): **01 Medicare** (teal + mustard, airy sidebar, pill bar charts, calendar and timeline, 3D anatomy with callouts) and **02 Medkit** (soft lavender canvas, big light numerals, icon chips in tinted circles, hatched pill bars, dark feature card). `00-current-output-capture-v4.png` shows what v3 produced: correct content, but too dense, too many borders and mono numbers, so it read as a technical form. v3 is in `_superseded/`.

Clinical content does not change: same screens, numbers, states, thresholds and disclaimer as before. Only the visual language changes.

## 1. Thesis
**"Calm consumer-grade health app, clinical-grade evidence."** Lots of air, few things per card, one big number per card, soft rounded shapes, color used in small doses. A nurse should read the screen from 1,5 m away.

Ten signature moves (the generator must show most of them on every screen):
1. **Soft canvas, borderless white cards.** Canvas `#F2F3F7`. Cards white, radius 28 px, **no border**, almost no shadow. Separation comes from the canvas gap, not lines.
2. **Two-tone page title**, 40 px: first words near-black, the rest grey (« Acquisition **du thrill** », like « Dashboard Healthcare »).
3. **Big light numerals.** Values 36 to 48 px, weight 500, proportional font with tabular figures, unit small and grey right after (« 4,8 kPa », « 0,142 g »). No monospace except pseudonym codes.
4. **Icon chips.** Every metric card starts with a 44 px circle in a soft tint holding a colored line icon (heart-pulse, waves, gauge, battery, hand, cpu).
5. **Pill bar charts.** Fully rounded columns 24 to 32 px wide. Reference/baseline bars use a **diagonal hatch**; today/selected bar is solid. A dotted average line with a small dark label chip (« Baseline 0,145 g »). The selected bar carries a value above it.
6. **Pill progress gauges.** Thick rounded bars (14 px) for pressure, battery, clean time, with the remainder hatched in grey.
7. **Sidebar like reference 01.** Light grey panel inside the canvas, logo top, a search pill with ⌘K, group labels « Menu » / « Autres », the active item is a **filled teal pill with a chevron**, user card at the bottom (initials avatar, role, chevron).
8. **Calendar and timeline.** Month calendar with colored dots under days that had sessions; a vertical timeline of sessions with colored ring nodes, date, time and a status word in the state color.
9. **One dark feature card per screen max** (navy `#141B34`, radius 28): the Signal Explainer or the device card, with a soft 3D teal-to-periwinkle ribbon shaped like a pulse wave in the corner and a round cyan arrow button.
10. **3D anatomy with callouts** on the patient screen: a clean semi-realistic 3D render of a left forearm showing the radial artery (red), cephalic vein (blue) and the anastomosis, floating on white with a soft ellipse shadow, thin colored leader lines ending in small white chips with a colored value (like the Medicare body).

## 2. Tokens
```css
:root {
  /* Surfaces */
  --bg-canvas: #F2F3F7;
  --bg-sidebar: #F7F8FA;
  --bg-surface: #FFFFFF;
  --bg-well: #F5F6FA;            /* inner tiles inside a card */
  --bg-dark: #141B34;            /* the one dark feature card */
  --hairline: #ECEEF3;           /* table row dividers only */
  --shadow-card: 0 1px 2px rgba(20, 27, 52, 0.04);
  --radius-card: 28px;
  --radius-tile: 20px;
  --radius-control: 14px;
  --radius-pill: 9999px;

  /* Text */
  --text-primary: #16192C;
  --text-secondary: #5B6075;
  --text-muted: #8A8FA3;         /* second half of titles, units; 3.4:1, use at >= 18px or for non-essential text only */
  --text-label: #6B7085;         /* small labels, AA on white */

  /* Brand */
  --primary: #2B7A6F;            /* deep teal: active nav, primary button, thrill trace */
  --primary-tint: #E6F2EF;
  --accent: #F4C752;             /* mustard: second data series, highlights */
  --accent-tint: #FDF6DF;
  --periwinkle: #6F6CF2;         /* LIS2DW12 trace, artifact zones, tertiary series */
  --periwinkle-tint: #EEEDFE;
  --cyan: #3CC4E4;               /* arrow buttons on the dark card, small accents */

  /* Clinical states: fill / tint / readable text */
  --normal: #23A26D;   --normal-tint: #E7F6EF;   --normal-text: #146C47;
  --warning: #E9A621;  --warning-tint: #FDF3DD;  --warning-text: #7A5200;
  --critical: #E5484D; --critical-tint: #FDECEC; --critical-text: #A8272C;
  --artifact: #6F6CF2; --artifact-tint: #EEEDFE; --artifact-text: #4B47C9;
}
```
Fills are for bars, dots, traces and rings. Text on a tint always uses the `-text` shade. Status is never color alone: icon + word + tint.

Palette option: if the Medkit look is preferred over Medicare, swap `--primary` to `#5B5FEF` (periwinkle) and `--periwinkle` to `#2B7A6F`. Everything else stays.

## 3. Typography
- One family: **Manrope** (fallback Inter), `font-variant-numeric: tabular-nums` on every value.
- Page title 40 px / 600, two-tone. Card title 18 px / 600. Big value 40 px / 500 (44 px for the capture timer and the deviation score). Unit 16 px / 500 muted. Label 13 px / 500. Body 15 px. Micro 12 px.
- Pseudonym codes (PT-CAS-8841) and device serials: JetBrains Mono 14 px. Nothing else in mono.
- Decimal comma everywhere (French).

## 4. Layout
- Canvas padding 28 px; card gap 20 px; card padding 24 to 28 px. Max width 1440.
- Sidebar 248 px (collapses to 80 px icons on 1024 px tablet).
- Top of main area: two-tone title left; right side controls as pills (period selector « Cette semaine ˅ », primary pill button « Exporter ˅ », round icon buttons for settings and notifications).
- **Rule of one:** each card has one job, one big number or one chart, max 3 secondary facts. If a card needs more, split it.
- Bento grids: 12 columns; typical rows 8 + 4 or 4 + 4 + 4. Cards in one row share height.

## 5. Components
- **Nav item:** 44 px, radius 14; active = teal fill, white text, chevron right; inactive = secondary text, icon 20 px line.
- **Metric card:** icon chip, label, big value + unit, one delta line (arrow + % in state color), optional mini pill-bar sparkline (8 bars, last one solid).
- **Status pill:** radius full, tint background, no border, 16 px icon + word in `-text` color.
- **Pill buttons:** primary teal filled with white text (radius full, 44 px, 48 on capture); secondary white with hairline; round 40 px icon buttons; dark round arrow button `→` like reference 02.
- **Segmented control:** pill track `--bg-well`, selected segment white with soft shadow or teal fill.
- **Pressure gauge:** a 14 px pill track split into the 5 canonical zones in soft tints, a white round knob with a teal ring at the value, big value above (« 4,8 kPa »), zone word under the knob.
- **Waveform tile:** inside a `--bg-well` tile, smooth anti-aliased line, no grid except a dotted zero line and light time ticks every 5 s; ADXL355 in teal, LIS2DW12 in periwinkle; motion artifact = rounded **hatched periwinkle band** with a white pill label « Artéfact écarté · 2,0 s ».
- **Baseline comparison:** pill bars, baseline hatched grey, today solid in state color, values above bars; dotted threshold line with a dark label chip.
- **Calendar:** reference 01 style, today in a teal filled circle, session dots under dates (teal normal, mustard to confirm, coral rejected).
- **Timeline:** ring nodes in state color, dashed connector, date + time left, status word right.
- **Avatars:** initials in a tinted circle. Never a face photo.

## 6. Pressure gate zones (canonical, `../pre-dev/09-canonical-spec.md` §2)
Below 2,5 kPa « Insuffisant » (critical tint, blocks) · 2,5 to 3,0 « Toléré » (warning tint) · **3,0 to 8,5 « Recommandé » (normal tint, widest)** · 8,5 to 9,0 « Toléré » · above 9,0 « Risque de compression » (critical, blocks). Scale 0 to 12 kPa.

## 7. Motion
Soft and slow: cards fade-up 8 px on load (staggered 40 ms), pill bars grow from the bottom in 0,6 s ease-out, gauge knob springs (stiffness 260, damping 26), live trace sweeps left to right at 60 fps. Compression risk: one gentle 4 px shake. Never animate axes, alerts or the disclaimer. `prefers-reduced-motion`: no grow, no shake; the live trace keeps running with « Figer l’affichage ».

## 8. Accessibility (WCAG 2.2 AA)
Focus ring 2 px teal + 2 px offset; 44 px targets (48 on capture); icon + word on every status; every chart has « Afficher les données »; contrast AA for all essential text (muted grey only for the second half of titles and units ≥ 16 px); usable at 200% zoom; `lang="fr"`.

## 9. Content rules
French, warm and direct. Buttons verb + object. Explanations cite the numbers. Pseudonyms only (PT-CAS-XXXX). Flagged = « Évolution inhabituelle ». Disclaimer always visible and static: « Aide à la décision uniquement : la décision d’un examen écho-Doppler reste médicale. »

## 10. Avoid
Borders around cards, monospace numbers, dense four-readout rows, gridded oscilloscope look, dark full-page themes, face photos, emoji, patient names, English text, "upgrade/pro plan" or any marketing card, unexplained scores, and the words « diagnostic », « sténose confirmée », « thrombose ».
