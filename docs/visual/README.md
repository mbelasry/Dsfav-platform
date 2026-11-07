# DSFAV Visual Control Room

A set of pages on your computer that show how DSFAV is built and whether it works. They update as files change.

## Start it

One command:

```
pnpm --filter @dsfav/visual dev
```

The root shortcut `pnpm visual` runs the same thing. Then open **http://localhost:4600**.

Ports:

- **4600**: the control room (this page set).
- **4610**: the live architecture server (LikeC4).
- **4010**: the mock API that the web app can use before the real API exists (Prism).

Stop everything with Ctrl+C.

## What each tab shows

- **Architecture**: the system drawn as C4 diagrams. Who uses DSFAV, the handheld device, the web app, the API, the signal-processing service and the databases. Click into a box to see its description and the pre-dev document it comes from. Edit files in `architecture/` and the diagram updates.
- **API**: the API contract (`pre-dev/05-api-contracts/openapi.yaml`) as a readable reference, with the mock base URL.
- **Data model**: the database tables, their fields and how they link, from the Prisma schema. Drag to move, scroll to zoom.
- **Code dependencies**: which code files import which, for the web app, the API and the shared types. Rules that must not break (no loops, web and API kept apart) are checked here.
- **Tests**: one row per use case (UC1 to UC13), per golden test (G1 to G9) and per cross-cutting check. Each row is PASS (all its tagged tests pass), FAIL (one fails) or MISSING (no passing test yet).
- **Knowledge graph**: the graphify map of the project. Run `/graphify` in Claude Code to create it.

## How the test tabs get their data

Tests report to `reports/junit/` as XML. A test counts toward a row when its name contains the row tag in square brackets, for example `"[UC7] baseline after third measurement"` or `"[G3] short motion burst"`.

Tags in use:

- `[UC1]` to `[UC13]`: use cases from `pre-dev/10-build-plan.md`, section 4.
- `[G1]` to `[G9]`: DSP golden tests from `pre-dev/10-build-plan.md`, section 5.
- `[DISCLAIMER]`: the medical disclaimer appears on every clinical response and page.
- `[NO-LOSS]`: no stored session is lost under drops and duplicate sends.
- `[PSEUDO-SCAN]`: no name, CIN or birth-date fields in the schema or API responses.
- `[AUTHZ-MATRIX]`: one test per row of the roles table.

Put the tag in the test name, not only in a comment.

## Regenerate by hand

`pnpm --filter @dsfav/visual gen` rebuilds the data files in this folder. The control room does this on its own when the watched folders change.

## Files in this folder

- `erd.mmd`: the data model, from the Prisma schema.
- `deps-web.mmd`, `deps-api.mmd`, `deps-shared.mmd`: code dependency diagrams.
- `traceability.json`: test status for each row.

These files are generated. Do not edit them by hand.
