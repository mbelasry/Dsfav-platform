# DSFAV Pre-Development Progress

This package was normalized from the unified source file into the eight-phase pre-development structure required by `pre-dev-orchestrator`.

| Phase | Status | Primary deliverables |
|---|---|---|
| 0 — Project Charter | Complete from source | `00-project-charter.md` |
| 1 — Discovery & Research | Partially complete | `01-user-personas.md`; market, competition, and business-case evidence still required |
| 2 — Product Requirements | Complete from source | `02-PRD.md`, `02-SRS.md`, `02-user-stories.md` |
| 3 — System Architecture | Complete from source | architecture overview, C4 diagrams, component diagram, ADRs |
| 4 — UX & Information Architecture | Complete from source | `04-ux-and-ia.md` |
| 5 — Data & API Design | Complete from source | data/API document, OpenAPI contract, schema reference |
| 6 — Security & Compliance | Baseline complete | `06-security-and-privacy.md`; formal regulatory review remains open |
| 7 — Execution Blueprint | Complete from source | execution blueprint, risk register, definition of done |
| 8 — Client Sign-Off | Draft complete | `08-sign-off-package.md`; signatures and approvals remain open |

## Review pass (2026-11-03)

- Added `09-canonical-spec.md`: resolves 15 cross-document conflicts, defines baseline/threshold logic, data additions, API surface, flows, and 7 open decisions for the supervisor. It lists amendments for sign-off; see `10-build-plan.md` for the build order.
- Design system restored to the original DocuVerse + SynthCare bento look (`artifacts/DSFAV_DESIGN.md`), shared fixture added, prompts rebuilt as `DSFAV_GENERATION_PROMPTS_V4.md` (8 screens with state frames). Older prompt sets moved to `artifacts/_superseded/`.
- Still to do: update `openapi.yaml` and `prisma-schema-reference.md` to match section 6 and 7 of the canonical spec; fix the cahier-derived "à définir" values on the bench.

## Normalization notes

- The original file mixed phase documents, design artifacts, implementation snippets, and a packager script. Those concerns are now separated.
- Hardware/software code was retained as implementation reference under `artifacts/implementation-reference/`; it is not presented as production-ready code.
- Any credentials appearing in the source were not copied into the normalized package. Use environment variables and local secret management.
- Clinical thresholds and claims remain project specifications, not validated medical evidence.


- Added `10-build-plan.md`: milestones M0 to M9 with a parallel hardware track, use-case to test matrix, DSP golden tests, 15 defects found in the reference code, demo script and gates.
