# UI audit (2026-11-09)

Method: screenshots of the running app (`docs/visual/screens/before-*.png`, `audit-*.png`) and a scan of `apps/web-nextjs/src`.

## Why it looks home-made

| Fact | Evidence |
|---|---|
| Approved design libraries are installed but barely used | files importing `radix-ui`: 0, `class-variance-authority`: 0, `sonner`: 0, `recharts`: 1, `@tanstack/react-table`: 1 |
| Base components are hand-written | `components/ui`: card, dialog, tabs, slider, toggle-group, pill-button, status-pill, progress-pill are custom code |
| Charts and illustrations are hand-drawn SVG | 16 files draw `<svg>` or `<path>` by hand, for example `forearm-visual.tsx`, `rms-history-chart.tsx`, `live-signal.tsx` |
| Colors are typed in the code, not taken from design tokens | 100 hard-coded `#hex` or `rgb()` values in `.tsx` files |
| Demo data sits inside screens | demo capture, demo bench, recorded frames used by components |

## Problems found per page

| Page | Problems |
|---|---|
| All pages (sidebar) | Newer menu entries show a letter ("N", "H", "H", "A") instead of an icon. The user name is cut ("Néphrolo…") and collides with "Déconnexion". No favicon (404). |
| Acquisition `/capture` | Empty graph box without axes, units or idle state. A screen-reader sentence is printed visibly. Demo mode does nothing. |
| Dashboard `/dashboard` | Plain rows, not a table component. Native browser `<select>` for the filter. Device column shows an internal id ("dev-01-0"), not the device name. Every row is the same patient (test data). No summary numbers or trend. |
| Patient detail `/patients/:id` | Session chart is a flat row of pills with no scale. Every session says "Date inconnue" (the API sends no date). "73 séances" but 8 listed. Decimal point instead of comma ("21.73"). Tiles show numbers only. The fistula drawing is decorative and hand-made. |
| Clinical settings | Raw English keys shown ("Pressure Low Kpa", "Clean Time Min Sec", "Motion Threshold G"). Numbers use a decimal point. Thresholds not grouped or sorted, no units. The user must type a draft UUID to validate: it should be a list with an Approve button. Disabled buttons give no reason. |
| Other pages | Not yet screenshotted: devices, notes, baseline history, bench history, training bench, audit log, users. Task T-w17 audits them. |

## Plan (revised 2026-11-09: no full UI change)

The owner wants the graph and medical parts on proper libraries, not a new design for the whole app.

1. T-w16 (running): data and behavior (dates from the API, demo playback, live signal, spectrogram, French decimals).
2. T-w17: replace hand-drawn charts with Recharts (trends, sparklines, bars), keep uPlot for the live signal, and an ECharts heatmap for the spectrogram if the owner approves the dependency. Plus the cheap page fixes listed above.

No mature medical-specific React chart library exists that fits (checked: Medplum, Terra UI, NHS React components, Carbon, Medical UI CLI); the approach is general chart libraries with clinical components on top.

## After T-w17 (2026-11-09, Rework 1 complete)

| Page | Before | After (T-w17 Rework 1) | Proof / Visual |
|---|---|---|---|
| Sidebar (all pages) | Letter fallbacks ("N", "H", "A", "U"), truncated user role ("Néphrolo…") overlapping Déconnexion, missing favicon | Real Lucide icons (`ClipboardList`, `History`, `GraduationCap`, `ShieldCheck`, `Users`), stacked user card with full role label and clean Déconnexion link, medical pulse favicon SVG/ICO in `public/` and `app/layout.tsx` | `after-capture.png`, `after-patient.png` |
| Acquisition `/capture` | Y/X axis labels overlapping signal and buttons; inline pressure gauge with collision; raw comparison bars | Aligned uPlot canvas padding and SVG margins `[16, Math.round(width * 28/600), 36, Math.round(width * 76/600)]` preventing any waveform overlap with Y (+0,50 g ... -0,50 g) and X ticks (0 s ... 25 s), moved freeze button to top-right, stacked active zone and recommended range on pressure card with zero collision, reusable `PressureStrip` with 5 zones (<2.5, 2.5-3.0, 3.0-8.5, 8.5-9.0, >9.0 kPa) and 1.0 s stable pressure gate, `ReferenceBarChart` for value vs baseline, `SpectrogramChart` (240px) with token colormap and energy legend underneath | `after-capture.png`, `after-capture-mid.png`, `after-capture-mobile.png` |
| Patient detail `/patients/:id` | Tiny 120px unreadable RMS chart, stretched metric tiles with clipped sparklines and empty gaps, oversized 500px fistula card, endless session list | Readable 260px `RmsHistoryChart` (`SessionTrendChart` on Recharts) with 12px tick labels, axis titles ("Énergie (g)", "Date"), readable baseline reference line, legend, and accessible table behind "Afficher les données" disclosure; 4 metric tiles at natural 170px height with label, value+unit, delta badge, and 56px full-width unclipped sparkline directly below; grid with `items-start`; compact 220px `ForearmVisual` with static asset `/fistula-arm.svg` and 3 chips; 6-row `SessionsCard` with "Voir tout" opening accessible Dialog; 240px `Spectrogram` with energy legend | `after-patient.png`, `after-patient-mobile.png` |
| Dashboard `/dashboard` & Queue | Internal device id shown ("dev-01-001"), no formatted name | `formatDeviceName` converts internal device ids to canonical serial format (`DSFAV-UNIT-01`) | `after-dashboard.png`, `after-dashboard-mobile.png` |
| Clinical settings `/settings/clinical` | Raw English keys ("Pressure Low Kpa"), decimal points | French clinical dictionary (`SETTINGS_METADATA`) with labels ("Pression basse autorisée", "Durée minimale propre", "Seuil d'accélération LIS2DW12"), units ("kPa", "s", "g", "Hz", "σ"), French decimal commas | `after-settings.png`, `after-settings-mobile.png` |

## After T-w21 (2026-11-10, Visual polish after T-w17)

| Item | Problem (Before T-w21) | Resolution (After T-w21) | Proof / Visual |
|---|---|---|---|
| 1. Metric tiles delta badges | Squeezed into narrow column next to label, wrapping 1 word per line | Badges positioned on dedicated row with `whitespace-nowrap` below tile label | `after-patient.png` |
| 2. Fistula card & top area | Empty gap under fistula card because right column was taller | Fistula card (`ForearmVisual`) uses `h-full` with centered drawing to match right column height; no empty rectangles | `after-patient.png` |
| 3. Sparkline y-domain & baseline | Scaled min to max making small changes look like giant V's | Sensible y-domain starting at 0 for energy/pressure with 25% padding, lighter 1.6px stroke, faint dashed reference line at baseline value | `after-patient.png` |
| 4. Spectrogram height | Rendered ~400px tall due to narrow SVG viewBox scaling on wide screens | Explicit 240px height (`viewBox="0 0 800 240"`, `h-[240px]`), axes and energy legend placed directly underneath | `after-patient.png` |
| 5. RMS trend chart x labels | Repeated dates ("08/11 08/11 ...") when sessions shared a day | Shows time when same day (`08/11 08:00`), single label when unique, and interval capped at max 6 labels | `after-patient.png` |
| 6. Sessions card status pills | "Évolution inhabituelle" broke into two lines | Single-line pill with `whitespace-nowrap` and 12px font (`size="sm"`) preserving verbatim clinical vocabulary | `after-patient.png` |
| 7. Capture y-axis labels | Y labels (+0,50 g ... -0,50 g) overlapped the signal | Reserved 48px left margin in uPlot and SVG, signal plotted strictly to the right | `after-capture.png`, `after-capture-mid.png` |
| 8. Capture x-axis ticks & freeze button | X labels overlapped lower trace and "Figer l'affichage" button | Reserved 24px bottom margin for tick labels; moved freeze button to top right of chart card | `after-capture.png`, `after-capture-mid.png` |
| 9. Pressure card label collision | "Recommandé" and "Plage recommandée : 3,0 à 8,5 kPa" collided on 1 line | Stacked on two lines (`flex-col gap-0.5`) in `PressureGauge` | `after-capture.png` |


