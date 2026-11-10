---
name: dsfav-web
description: Build or change DSFAV Next.js screens (apps/web-nextjs): the 8 routes, feature-first folders, server-first rendering with client islands for live capture, the DSFAV design system, French copy, accessibility and the offline IndexedDB buffer. Use for milestone M5 and any UI task.
---

# dsfav-web

Load `dsfav-context` and `dsfav-tdd` first. For any visual change also load `dsfav-design` (it makes `unslop`, `impeccable` and `hallmark` mandatory; not `ui-ux-pro-max`). Design source: `artifacts/DSFAV_DESIGN.md` (tokens), `artifacts/DSFAV_GENERATION_PROMPTS_V4.md` (per-screen layout and state frames), `artifacts/DSFAV_FIXTURE.md` (the only mock data). Preview images: `artifacts/dsfav-ui-previews/`.

## Structure

- Routes: `(auth)/login`, `(clinic)/{dashboard,capture,patients,patients/[idPseudo],training-bench,devices,settings/clinical}`.
- `src/features/<feature>/{model,data,ui,hooks,lib,server,validation}`. Features: capture, patients, queue, bench, devices, settings, auth. A feature never imports another feature's `ui/`.
- Server components by default. `"use client"` only for live streams, canvas waveforms, IndexedDB, forms with local state. Pattern: `*-section.tsx` (server) + `*-client.tsx` (island).
- API calls through `src/libs/http/fetcher.ts` with types from `@dsfav/shared-types`. No hand-written response types.
- Tailwind v4 tokens only; `next/image`, `next/link`; no raw `<img>` or internal `<a>`.

## Product rules on screen

- `/capture` is designed for **1024x768 landscape touch first**. One clear next action per state (pressure low/high, motion, battery, offline queue position).
- Evidence before interpretation: waveform, quality and features appear before any explanation text.
- Status always as text + icon + color, never color alone. Same vocabulary everywhere.
- `<Disclaimer/>` on every page that shows a measurement; tests assert it (`[DISCLAIMER]`).
- WCAG 2.2 AA: keyboard path, visible focus, reduced motion, usable at 200% zoom, chart text alternative.
- Avoid: generic AI dashboard look, rounded-card grids everywhere, neon/dark control rooms, decorative gradients, unexplained scores (PRODUCT.md anti-references).

## Proof

Vitest component tests per feature; Playwright scenarios from build plan §3 M5 drive the simulator. Builders prove statically (build, lint, typecheck, unit tests); visual parity is a separate pass.
