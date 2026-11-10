---
name: dsfav-design
description: Mandatory design pass for any DSFAV screen or component change. Names the modern design skills to load (unslop, impeccable, hallmark), says which one applies to this product-register app, and gives the DSFAV checklist and proof. Load it before dsfav-web for any visual work.
---

# dsfav-design

DSFAV is a **product-register** app (`PRODUCT.md`: register `product`): the interface serves a nurse or nephrologist doing a task. Design quality here means calm, familiar, dense where needed, and never templated. This skill makes the modern design skills a gate, not a suggestion.

## 1. Which skills, and when

| Skill | Use it for | Notes |
|---|---|---|
| `impeccable` | Every UI task. Shape, critique, polish, harden, clarify. | Load `PRODUCT.md` first (register: product, read `reference/product.md`). Run `impeccable document` once to create `DESIGN.md` if missing. |
| `unslop` | Any screen that looks generic or AI-made, and every finished page as a last pass. | Audit with its signs list, fix in its nine passes (spacing, color, icons, copy, type, layout, details, visuals, motion). Polish mode when the screen is mostly good: fix only what the audit finds, keep palette and layout. |
| `hallmark` | `hallmark audit <page>` before and after a redesign; pre-emit self-critique (six axes, anything under 3 is revised). | Honest copy rule: no invented metrics. Safety rail: edit in place, never delete routes or components without approval. |
| `design-taste-frontend` | Brand or marketing pages only (landing, portfolio). | Its own header says "not dashboards, not product UI". Do NOT apply it to clinical screens. |
| `ui-ux-pro-max` | Not used on DSFAV. | The owner asked for the modern set above instead. |

Orchestrator and workers both name these in the brief `## Skills` section (the kit stages them into the worker cache). The done report must quote one rule applied from each.

## 2. DSFAV checklist (what the skills mean here)

1. **Tokens only.** Colors, radius and shadow come from `globals.css` tokens (`bg-surface`, `text-text-primary`, `--shadow-card`). No hex, no ad hoc gradients. Reuse `Card`, `StatusPill`, `MetricCard`, `PillButton`, `ProgressPill`, `PatientNav` before writing new markup.
2. **Quiet chrome, one rich moment.** Cards and navigation stay calm. Color and craft go to the content that matters: the signal, the trend, the status. Never glow, gradient text, emoji or "AI" badges.
3. **4px rhythm, one density.** Same thing same size: list rows share a height and gap, cards in a row share padding. No one-off `mt-[13px]`.
4. **Status is text + icon + color,** with the fixed vocabulary only (`NORMAL`, `TO_CONFIRM`, `UNUSUAL_EVOLUTION`, `REJECTED_QUALITY`, `BASELINE_BUILDING`).
5. **Every state exists:** default, hover, focus-visible, disabled, loading, empty, error. Empty states teach (what it is, what to do next), never "Aucun résultat".
6. **No raw machine output.** No ISO dates, enum codes, UUIDs or JSON keys on screen. Dates `10/11/2026 11:23`, codes translated to French, long ids truncated with a title.
7. **Targets and focus:** 44 px touch targets, visible focus, `cursor-pointer` on clickable things, no color-only meaning, text contrast 4.5:1, reduced motion respected.
8. **Motion only conveys state,** 150 to 250 ms.
9. **French copy,** direct, no hype. The single disclaimer constant on every screen that shows a measurement.
10. **Data routes** fetch inside `<Suspense>` after `connection()`, so no console error in dev.

## 3. Proof (a UI task is not done without it)

- Red test first for any behavior or structure change; tags per `dsfav-tdd`.
- A real browser screenshot of the changed page at 1440 px and at mobile width, saved under `docs/visual/screens/`, looked at and compared with the audit list. A passing unit test alone is not proof for a visual task.
- Zero console errors on the page.
- The report lists the `unslop` audit signs found and fixed, and the `hallmark` six scores if an audit was run.
