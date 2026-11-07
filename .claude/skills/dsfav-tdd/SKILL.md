---
name: dsfav-tdd
description: Test-driven workflow for DSFAV. Red-green-refactor tied to the use-case traceability matrix, the test tag convention that feeds the visual test dashboard, runners per app (Vitest, Jest, pytest, Playwright) and where JUnit reports go. Use for any DSFAV task that adds or changes behavior, and for every review.
---

# dsfav-tdd

## Loop (every behavior change)

1. **Find the row.** Open `pre-dev/10-build-plan.md` §4 (or `tools/visual/traceability.json`). Name the UC or golden test your change proves.
2. **Red.** Write the failing test first, tag its name, run it, see it fail for the right reason. Paste the failing line in your report.
3. **Green.** Smallest change that passes.
4. **Refactor.** Keep tests green; no new behavior.
5. **Prove.** Run the app's full suite and the typecheck. The JUnit file updates and the dashboard row turns PASS.

## Tag convention (the dashboard matches on these)

Python (pytest) function names cannot contain brackets: write the tag as a whole snake_case token instead, e.g. `test_g3_uc4_two_second_burst`. The dashboard matches both forms on whole tokens. In TypeScript put the tag in square brackets in the test name: `[UC7] baseline locks after the third valid session`. Tags: `[UC1]`..`[UC13]`, `[G1]`..`[G9]`, `[DISCLAIMER]`, `[NO-LOSS]`, `[PSEUDO-SCAN]`, `[AUTHZ-MATRIX]`, `[HEALTH]`. One test may carry several tags.

## Runners

| App | Runner | Run | Watch / UI | JUnit |
|---|---|---|---|---|
| web-nextjs | Vitest + Testing Library | `pnpm --filter @dsfav/web test` | `test:ui` | reports/junit/web.xml |
| api-nestjs | Jest | `pnpm --filter @dsfav/api test` | `test:watch` | reports/junit/api.xml |
| dsp-python | pytest + hypothesis | `pnpm --filter @dsfav/dsp test` (uv run pytest) | `uv run pytest -f` if pytest-watch absent: rerun | reports/junit/dsp.xml |
| e2e | Playwright + simulator | `pnpm e2e` | `pnpm e2e --ui` | reports/junit/e2e.xml |

## Rules

- A UC is done when its tagged test passes in CI, not when its screen exists.
- DSP math is proven with the synthetic generator in build plan §5 (target RMS R, ratio ρ, envelope 1 + 0.5 sin(2π·1.2t), amplitude sqrt(2P/1.125)). Never with real patient data in the repo.
- Boundaries are tested on both sides and at equality (G7: equality is **not** unusual).
- Integration tests in the API run the real DSP service, not a mock of its math.
- Never delete or skip a failing test to go green. Report it.
