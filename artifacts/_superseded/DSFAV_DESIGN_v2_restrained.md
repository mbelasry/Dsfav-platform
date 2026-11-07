# DSFAV: Design System v2

Register: **product** (design serves the task). Supersedes v1 (kept in `_superseded/`).

## 1. Scene and strategy

**Scene:** a dialysis nurse standing beside a chair under bright ward lighting, tablet in one hand, sensor in the other, 25 seconds to get a clean signal. Later, a nephrologist at a desk comparing sessions across months. Both need evidence first, calm second.

**Theme:** light. Bright clinical lighting and long reading sessions decide it, not habit.

**Color strategy:** *Restrained.* Cool tinted neutrals plus one action color. Status colors appear only to mean status, never as decoration.

**What changed from v1 and why**
- Dropped 20px "bento" cards, glass surfaces, shadows-as-style, and the teal + emerald + indigo trio (teal and emerald read as the same signal, so "normal" and "signal trace" were confusable).
- Dropped two-reference mood language ("DocuVerse", "SynthCare"). Image generators copy those names literally; describe the product instead.
- Radii capped at 12px. One border OR one shadow, never both.

## 2. Tokens (OKLCH)

Verify every text/background pair with a contrast checker before build. Targets: body 4.5:1 or more, large text and UI borders 3:1 or more.

```css
:root {
  /* Neutrals, tinted toward the action hue (≈255). Not warm. */
  --canvas:      oklch(0.985 0.004 255);
  --surface:     oklch(1 0 0);
  --surface-2:   oklch(0.965 0.006 255);   /* table headers, drawers */
  --border:      oklch(0.90 0.008 255);
  --border-strong: oklch(0.78 0.012 255);

  --ink:         oklch(0.22 0.02 255);     /* main text */
  --ink-2:       oklch(0.40 0.02 255);     /* secondary text */
  --ink-3:       oklch(0.50 0.02 255);     /* labels, units; still ≥4.5:1 on white */

  /* Single action color */
  --action:      oklch(0.47 0.17 265);
  --action-hover:oklch(0.41 0.17 265);
  --action-tint: oklch(0.95 0.025 265);
  --focus:       oklch(0.55 0.19 265);     /* 2px ring + 2px offset */

  /* Status. Each has text, tint (background) and mark (icon/chart) */
  --ok-text:   oklch(0.40 0.09 160);  --ok-tint:   oklch(0.96 0.03 160);  --ok-mark:   oklch(0.62 0.14 160);
  --warn-text: oklch(0.42 0.09 70);   --warn-tint: oklch(0.96 0.05 85);   --warn-mark: oklch(0.72 0.15 75);
  --crit-text: oklch(0.45 0.17 27);   --crit-tint: oklch(0.96 0.03 27);   --crit-mark: oklch(0.58 0.21 27);
  --art-text:  oklch(0.42 0.14 300);  --art-tint:  oklch(0.95 0.03 300);  --art-mark:  oklch(0.60 0.17 300);

  /* Signal (charts only, never used for status) */
  --sig-thrill:  oklch(0.38 0.07 235);     /* ADXL355, deep blue-ink */
  --sig-motion:  var(--art-mark);          /* LIS2DW12 */
  --sig-baseline-band: oklch(0.92 0.02 255);
  --sig-threshold: var(--warn-mark);

  --r-control: 8px;  --r-panel: 12px;  --r-pill: 999px;
  --space: 4px;      /* scale: 4 8 12 16 24 32 48 */
  --shadow-overlay: 0 4px 12px oklch(0.22 0.02 255 / 0.12);  /* drawers, menus only */
}
/* Dark theme is not designed for V1. Do not generate dark variants. */
```

## 3. Typography

- **Inter** for all UI text. **JetBrains Mono** only for IDs (PT-CAS-8841), serials, timestamps and measured values with units. Two families, no more.
- All numbers: `font-variant-numeric: tabular-nums` so live values do not jitter.
- Scale (ratio ≥1.25 between steps): 12 labels / 14 body and table / 16 inputs and drawer text / 20 panel title / 28 page title. Nothing larger in the app; no hero numbers.
- Weights: 400 body, 500 labels and nav, 600 titles. Sentence case everywhere. Uppercase only for status chips of 3 words or fewer.
- Line length 65ch max for explanations. `text-wrap: pretty` on prose, `balance` on titles.

## 4. Layout

- Desktop 1440×900: 216px nav rail, fluid workspace, optional 320 to 360px inspector drawer. 16px gutter, 24px page padding.
- **Tablet 1024×768 landscape is the primary target for `/capture`.** Rail collapses to 64px icons, inspector becomes a bottom sheet. Targets 48px minimum.
- Structure with **split panes, tables, tabs, drawers, and ruled sections**. Panels get a 1px `--border` and 12px radius; never nested panels, never a grid of equal tiles.
- Page anatomy: command bar (patient/context + one primary action) → one dominant work area → inspector. One primary action per view.
- Reflow at 200% zoom: inspector moves under the main area, tables scroll inside their own container, never the page.

## 5. Components (behavior contract)

Every interactive component has: default, hover, focus-visible, active, disabled, loading, error. Disabled controls explain why in adjacent text ("Appui insuffisant : le bouton s'active à 2,5 kPa").

| Component | Rule |
|---|---|
| Status chip | Icon + text + tint. Fixed vocabulary only (§6). Never color alone. |
| Primary button | Verb + object ("Démarrer la mesure"). Exactly one per view. |
| Table | 40px rows, sticky header, sortable columns marked with an icon and `aria-sort`, row focus opens the drawer. |
| Drawer | Inline at the right edge, `Esc` closes, focus returns to the row. Not a modal. |
| Modal | Only for destructive or irreversible confirmation (publish config, restore version, re-baseline). |
| Inline error | Next to the failed element, states what failed, what is safe, and the action ("Réessayer", "Exporter la session"). |
| Skeleton | Matches final layout. No spinners over data areas. |
| Toast | Confirmations only (saved, copied). Never for errors or clinical alerts. |
| Stepper | Real sequence only (Patient → Appui → Acquisition → Résultat). Current step announced via `aria-current`. |

## 6. Status vocabulary (fixed, French)

| State | Chip text | Color | Icon | Meaning |
|---|---|---|---|---|
| NORMAL | Mesure correcte | ok | check-circle | Valid and within the patient's baseline |
| BASELINE_BUILDING | Référence 2/3 | neutral | circle-dashed | No alert yet |
| TO_CONFIRM | À confirmer | warn | clock | First session above threshold |
| UNUSUAL_EVOLUTION | Évolution inhabituelle | warn | trending-up/alert-triangle | Two in a row above threshold |
| REJECTED_QUALITY | Mesure à refaire | crit | refresh | Pressure or artifact gate failed |
| ARTIFACT_MASKED | Artéfact écarté | art | scissors/eraser | Epoch removed from analysis |
| SYNC_QUEUED | En attente hors ligne | warn | cloud-off | Stored, not yet sent |
| SYNC_FAILED | Échec de synchronisation | crit | cloud-alert | Needs a retry |

Words never used: "diagnostic", "sténose confirmée", "thrombose", "danger", "critique" for a patient state. Red is reserved for *measurement or device failure and FAV compression risk*, never for a patient's condition.

## 7. Signal visualization rules

- **Axes are always labeled with units**: time (s), acceleration (g), frequency (Hz). Axes, gridlines and scales never animate.
- Capture view: ADXL355 trace (top, `--sig-thrill`) and LIS2DW12 trace (below, `--sig-motion`) share one time axis. Rejected epochs are a translucent `--art-tint` band spanning **both** traces with a text label ("Artéfact écarté, 2,0 s").
- Live sweep: render at display rate on canvas; the **timer and numeric readouts update at 4 Hz**, not every frame.
- Longitudinal chart: one aligned track per metric (RMS, stenosis ratio, dominant frequency). Baseline = shaded band (mean ± std). Threshold = thin dashed line labeled with its value. Selected session = filled marker + vertical guide. Artifact sessions = hollow marker.
- No gradient fills, no smoothing curves that invent data between sessions (straight segments only).
- Spectrogram: single-hue sequential scale (light to dark), color bar with Hz-per-power legend, frequency 0 to 500 Hz on Y, time on X. Masked windows hatched with `--art-mark` outline.
- **Every chart has a table twin** (button "Afficher les données") and a one-sentence text summary in the DOM.
- Anatomy map: a restrained line illustration (single stroke weight, neutral ink) with one marked measurement point. Not a decorative hero, not photographic.

## 8. Motion

- 150 to 250 ms, ease-out (cubic-bezier(0.25, 1, 0.5, 1)). Opacity and transform only.
- Motion communicates state change only: gate turns valid, drawer opens, row expands.
- **Never animated:** axes, gridlines, clinical alert banners, the disclaimer, status chips' text.
- No bounce, no springs, no shake on errors (a shake on a clinical warning reads as alarm; use the inline message plus an icon).
- `prefers-reduced-motion`: replace transitions with instant state change; keep the live trace (it is data, not decoration) but offer "Figer l'affichage".

## 9. Accessibility (WCAG 2.2 AA)

- Visible focus ring on all controls (2px `--focus`, 2px offset). Target size 44px minimum, 48px on `/capture`.
- Live regions: pressure gate state changes announced politely ("Appui valide"), rejection announced assertively once.
- Color is never the only signal; each status has icon and text.
- Forms: visible label, helper text, error tied via `aria-describedby`; errors never rely on placeholder text.
- French language attribute (`lang="fr"`), numeric format with comma decimals and a thin space before units in prose ("4,8 kPa"); mono readouts may use a point **only if** consistent per screen. Pick comma.
- Keyboard: every drawer/table/row action reachable; session timeline operable with arrow keys.

## 10. Content rules

- Direct French, short sentences. Verb + object on buttons ("Recommencer la mesure", "Publier la configuration").
- Errors: what happened, what is safe, what to do. Example: "Connexion perdue. La mesure est enregistrée sur cette tablette (2 en attente). Réessayer l'envoi."
- AI/DSP explanations cite numbers: "La fréquence dominante est passée de 68 Hz à 184 Hz (référence de 3 séances)." Never a score without its evidence.
- Pseudonyms only (`PT-CAS-XXXX`). No names, CIN, birth dates, photos. Staff may be shown by role + initials.
- No em dashes in UI copy.

## 11. Anti-patterns for DSFAV (reject on sight)

Equal-size metric tile grids; big gradient numbers; glass or blur surfaces; colored side-stripes on alerts; emoji or stock medical imagery (hearts, stethoscopes, DNA); green "AI score" rings with no evidence; modal-first error handling; a colored dot as the only status; dark ICU-monitor styling; bouncing or shaking alerts.
