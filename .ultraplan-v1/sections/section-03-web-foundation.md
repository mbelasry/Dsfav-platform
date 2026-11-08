# Section 03: Web foundation (M5a)

## Overview
The « Soft Bento » design system in code, the app shell, the small set of UI primitives every screen reuses, the typed API client and the login screen. Works against the Prism mock until the API exists.

## Risk: [green] - well-known patterns

## Dependencies
- Depends on: none (uses the frozen design doc; types after S01) · Blocks: 09, 10, 12, 13 · Batch A

## TDD Test Stubs
- Test: [DISCLAIMER] still passes
- Test: StatusPill renders icon + French word for each of the 5 statuses (never color only)
- Test: PressureGauge places the knob in the right zone for 1.8, 2.7, 4.8, 8.7, 10.2 kPa
- Test: login form shows « Identifiant ou mot de passe incorrect » on 401

## Tasks

<task type="auto" id="03-01">
  <name>Tokens and shell</name>
  <files>apps/web-nextjs/src/app/globals.css, apps/web-nextjs/src/app/(clinic)/layout.tsx, apps/web-nextjs/src/components/shell/sidebar.tsx</files>
  <action>Map `artifacts/DSFAV_DESIGN.md` §2 tokens into Tailwind v4 @theme; Manrope via next/font. Sidebar per design §1.7 (teal active pill with chevron, groups « Menu »/« Autres », user card with initials, role-filtered items). Two-tone PageTitle component. Tablet ≤1024 px collapses sidebar to icons.</action>
  <verify>pnpm --filter @dsfav/web build && lint</verify>
  <done>shell renders on every (clinic) route</done>
</task>

<task type="auto" id="03-02">
  <name>UI primitives</name>
  <files>apps/web-nextjs/src/components/ui/{card,metric-card,status-pill,pill-button,pill-bars,pressure-gauge,progress-pill}.tsx (+ .test.tsx)</files>
  <action>Plain SVG/CSS, no chart library (ponytail: pill bars are rounded rects; add a lib only if a screen needs zoom/brush). Hatched pattern via SVG pattern. Pressure zones read from props (config), not constants.</action>
  <verify>pnpm --filter @dsfav/web test</verify>
  <done>primitive tests pass</done>
</task>

<task type="auto" id="03-03">
  <name>API client, auth session, login screen</name>
  <files>apps/web-nextjs/src/libs/http/fetcher.ts, apps/web-nextjs/src/libs/auth/session.ts, apps/web-nextjs/src/app/(auth)/login/page.tsx</files>
  <action>Typed fetcher from @dsfav/shared-types; JWT in an httpOnly cookie set by a Next route handler that proxies POST /auth/login; a route handler `/api/session/ws-token` returns a 60 s JWT for opening the capture WebSocket (the session cookie stays httpOnly); middleware redirects unauthenticated users to /login and routes each role to its home (nurse → /capture, nephro → /dashboard, intern → /training-bench, admin → /devices). Login screen per prompts V5 screen 07 (no demo role picker in v1: seeded accounts listed under the form only when NODE_ENV=development).</action>
  <verify>web tests + build; manual login against Prism mock</verify>
  <done>login works against mock; role redirect test passes</done>
</task>
