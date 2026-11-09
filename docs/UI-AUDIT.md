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
