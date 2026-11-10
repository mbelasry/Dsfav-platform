# DSFAV · poster and film prompts

Prompt kit for the academic poster (A2) and the presentation film. It follows the artifact pattern of `app-design-prompt-factory` (context, design rules, production prompts, exclusions) and the techniques of `prompt-images` (natural sentences, exact materials and lighting, text in quotes, say what stays fixed) and `prompt-library` (role, constraints, success criteria). The design rules are the app's own: `artifacts/DSFAV_DESIGN.md`, `PRODUCT.md`, `apps/web-nextjs/src/app/globals.css`.

Nothing in this file has been run through a paid image or video service. The poster and film in `docs/academic/` were built in code from real screenshots (`tools/poster/build.mjs`, `tools/video/capture-assets.mjs`). Use these prompts when you want a generated variant. Choose the model at that moment (query the model catalogue; do not rely on a name written here), and never put an API key in a tracked file.

## 1. Product context (what any generator must know)
DSFAV measures the thrill of a dialysis fistula (FAV) with a handheld sensor in a 25 s measurement, checks the quality of the signal, and compares it with the patient's own reference. It is a decision aid, never a diagnosis. All data shown are synthetic. Audience of the poster: an academic jury and clinical staff. Register: product, calm, precise, humane (`PRODUCT.md`).

## 2. Design logic carried over from the UI (non-negotiable)
- **Ground and surfaces:** soft neutral canvas `#F2F3F7`, white borderless rounded cards (radius about 30 px at A2), one dark feature card `#141B34`. No other dark areas except the footer band.
- **One accent with one meaning:** teal `#2B7A6F` is the sensor point (the ring), nothing else. Status colours carry meaning only (green normal, amber to confirm or tolerated, red blocked).
- **Quiet chrome, one rich moment:** the only rich element is the fistula schematic with its sensor ring. No glow, no gradient fills, no gradient text, no glass, no emoji, no icons-in-circles grid.
- **Type:** one sans family (the app uses a humanist sans; the poster uses Inter), weights 400 to 600, sentence case, large calm numerals for results.
- **Status vocabulary** (when a status appears): `NORMAL`, `TO_CONFIRM`, `UNUSUAL_EVOLUTION`, `REJECTED_QUALITY`, `BASELINE_BUILDING`, always as text plus icon plus colour.
- **Copy:** French, direct, no hype, no "AI score".

## 3. Clinical and honesty rules for every generated output
1. The disclaimer appears verbatim, once, in a footer band: "Aide à la décision uniquement : la décision d’un examen écho-Doppler reste médicale." (curly apostrophe, from `apps/web-nextjs/src/libs/clinical/disclaimer.ts`).
2. No invented number. Allowed figures are only those in `docs/academic/LT-20` §6 and `LT-21` §6: web 186 tests, API 145, signal 43, simulator 30, end-to-end 19; pressure zone 3,0 à 8,5 kPa (blocked below 2,5 and above 9,0); 25 s measurement; 12 s clean minimum; motion above 0,08 g in a 1 s window excluded; baseline from the first 3 valid sessions.
3. No patient, no face, no name, no photograph of a person. Identifiers are pseudonyms only.
4. State that the data are simulated and that no clinical validation exists.
5. Never show or imply a diagnosis, a stenosis grade or an efficacy claim.

## 4. Prompt A · full poster layout (for a layout-capable image model)
```
A portrait A2 scientific poster, 420 by 594 millimetres, for a university project on dialysis fistula monitoring.
Flat, calm editorial layout on a very light cool-grey ground. Content is arranged as soft white rounded cards without borders or heavy shadows, one deep navy card for limits, and a navy footer band. Typeface: a clean humanist sans, large calm headlines, sentence case.
Top left, the large wordmark "DSFAV" in near-black, preceded by a teal ring with a centre dot. Under it, the title "Mesurer et documenter le thrill d’une fistule artério-veineuse, sans comprimer la fistule". Top right, small grey text "Prototype d’aide à la décision pour l’équipe de dialyse" and "Encadrement : Pr. S. EL MOUMNI".
Hero card: on the left a precise, flat schematic of a right arm with a white outline, a red artery, a cyan vein, a soft amber glow around the vein, a yellow ringed anastomosis dot and one teal ring marking the sensor site, with thin leader lines labelled "Site du capteur", "Anastomose", "Veine", "Artère d’apport (non mesurée)". On the right, the headline "Un capteur sur la fistule. 25 secondes de signal. Une trace comparable d’une séance à l’autre." with "25 secondes" in teal, and a small amber pill "Données simulées · appareil virtuel".
Row of three cards numbered "1 · PLACER", "2 · MESURER", "3 · COMPARER", each with a crisp screenshot-style fragment of a clinical web interface (a pressure gauge reading 4,8 kPa inside a green zone; a live teal vibration trace with one violet excluded band; a fistula schematic with four zone buttons and a value panel) and two lines of caption.
Below, a software chain diagram of five rounded boxes joined by thin arrows: Appareil, API, Signal, Base, Web. Next to it a card listing four roles. Then a card of five large numerals with captions and a source line, beside the navy card titled "Limites" with the sentence "Les résultats synthétiques prouvent le calcul, pas la médecine."
Footer band text, exactly: "Aide à la décision uniquement : la décision d’un examen écho-Doppler reste médicale."
Keep all French text exactly as written, spelled correctly, with accents. No people, no photographs, no logos other than the ring, no gradients, no glow, no emoji, no stock medical imagery.
```
Check after generation: every French string, every number, the verbatim footer. Image models often corrupt long text; if so, generate the hero visual only (Prompt B) and keep the typography in HTML (`docs/academic/poster/affiche.html`).

## 5. Prompt B · hero schematic only (safer for text accuracy)
```
A flat vector-style anatomical schematic of a right forearm and elbow seen from the side, on a transparent or plain white background, no text.
Soft off-white arm with a thin pale-grey outline, a slightly curved red brachial artery running lengthwise, an arterialised cyan vein joining it near the elbow crease at a small yellow-ringed anastomosis dot, a pale amber elliptical glow along the vein to suggest vibration, and one teal ring with a centre dot on the vein as the sensor site.
Soft even studio light, no shadows, no texture, no gradients except the very subtle amber glow. Keep the proportions simple and diagrammatic, like a medical illustration for a textbook, not photographic. Keep the composition horizontal with generous empty space around it.
```
Keep unchanged when editing: the position of the sensor ring on the vein, the red/cyan/amber colour roles. Edit one thing at a time.

## 6. Prompt C · LLM designer role (for iterating the HTML poster)
```
Act as a senior information designer working in a product-register design system. You edit one HTML file, docs/academic/poster/affiche.html, an A2 portrait poster (1587 x 2245 CSS px at 96 dpi).
Constraints: use only the CSS variables already defined; keep the teal accent meaning "sensor point"; keep one dark feature card; no gradients, glow, glass, emoji or invented numbers; French copy; the disclaimer footer must stay verbatim.
When asked for a change, first list the files and selectors you will touch, make the smallest edit, then run `node tools/poster/build.mjs` and look at affiche-dsfav.png. The build prints the page height: it must equal 2245.
Success criteria: nothing overflows or is cut, no orphan word on the last line of a caption, the three numbered cards stay equal in height, text stays readable from 2 metres (body 21 px or more).
```

## 7. Prompt D · film regeneration brief (for the motion director skill)
```
Make a 40 s silent French-language film, 1920 x 1080 at 30 fps, for a jury. One idea: a teal sensor ring travels through the product (fistula schematic, pressure gauge, live trace, interactive zone map, queue tiles) and ends on the verbatim disclaimer on a navy ground.
Use only real captures of the running app (tools/video/capture-assets.mjs, device scale 2.5, demo mode labelled "Données simulées"). Each beat buys one belief: sensor on the fistula; measurement starts only with the right pressure; noisy seconds are excluded; each zone is read against the patient's own reference; no alert before three valid sessions.
Cuts land mid-move, arrivals decelerate from oversize, the ring is the only carried object, final hold at most 1,4 s, no page chrome, no counters, no kicker lines.
Deliver final.mp4, index.html and NOTE.md with the computed gates (G0, G2, G3, G5) and your one-sentence description of every sheet frame.
```
Source of this film: `docs/academic/video/film/`.

## 8. Exclusions (repeat in every prompt)
No faces or photographs of people. No stock medical imagery (stethoscopes, hearts, DNA). No neon, no dark control-room look. No gradients except one decorative ribbon (not used on the poster). No invented statistics, no efficacy or diagnosis claims. No text rendered by a model for the disclaimer: set it in HTML.

## 9. Files
| File | Role |
|---|---|
| `docs/academic/poster/affiche.html` | Poster source (A2) |
| `docs/academic/poster/affiche-dsfav.pdf`, `.png` | Rendered poster (`node tools/poster/build.mjs`) |
| `docs/academic/video/dsfav-presentation.mp4` | Film (40,8 s, silent) |
| `docs/academic/video/film/` | Film source, assets, runtime, `NOTE.md` |
| `tools/video/capture-assets.mjs`, `tools/video/crop.py` | Real-UI capture for both |
