# DSFAV: UI Generation Runbook

## Manual (works today)
1. Open `DSFAV_GENERATION_PROMPTS_V5.md`.
2. Paste the **Shared block**, then one screen prompt. One screen per request.
3. Run each listed **state frame** as its own request, reusing the same Shared block.
4. For code generators also paste the `:root` token block from `DSFAV_DESIGN.md`.
5. Check the output against the checklist at the end of the prompts file. Regenerate on any failed line, quoting the failed rule in the follow-up prompt.
6. Name files `NN-screen-state.png` (example `02-capture-pressure-low.png`) in `artifacts/dsfav-ui-previews/`.

Suggested order (V5 numbering): 01 capture, 02 patient detail, 03 dashboard, 05 bench, 06 devices, 08 settings, 04 patients, 07 login. Capture and patient detail carry the product; fix the system there before generating the rest.

## Scripted generation
Dry run (no API calls, writes the gallery and manifest):
```text
node tools/previews/generateDsfavPreviews.ts
```
Live run (needs `KIE_API_KEY` in your environment, never in a file):
```text
node tools/previews/generateDsfavPreviews.ts --run --only 01,02 --states --limit 5
```
Flags and details are in `tools/previews/README.md`. Existing PNGs are skipped unless `--force`.

Never commit keys. Rotate any key that has appeared in a source file or chat.
