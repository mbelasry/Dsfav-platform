# DSFAV UI previews

Dry run (default, no API calls): `node tools/previews/generateDsfavPreviews.ts`
Live run: `node tools/previews/generateDsfavPreviews.ts --run` (needs `KIE_API_KEY` in your environment)
Flags: `--only 01,02` (screen numbers or `assets`), `--states` (include state frames), `--limit N`, `--concurrency 2`, `--force` (redo existing PNGs), `--aspect-ratio 16:9`, `--resolution 1K`
Output: `artifacts/dsfav-ui-previews/` (`index.html`, `manifest.json`, `<id>.png`)
Key rule: the key is read only from the `KIE_API_KEY` environment variable. Never put it in a file, the manifest, or chat.
