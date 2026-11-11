// Applies the share-specific rewrites to the already exported tree. Run by share.mjs (node tools/export/patch-share.cjs <targetDir>).
const fs = require('fs');
const path = require('path');

const TARGET = path.resolve(process.argv[2]);
const read = (rel) => fs.readFileSync(path.join(TARGET, rel), 'utf8');
const write = (rel, text) => fs.writeFileSync(path.join(TARGET, rel), text);
const exists = (rel) => fs.existsSync(path.join(TARGET, rel));
function replaceAll(rel, pairs) {
  if (!exists(rel)) return;
  let text = read(rel);
  for (const [from, to] of pairs) text = typeof from === 'string' ? text.split(from).join(to) : text.replace(from, to);
  write(rel, text);
}

// 1. the API contract and the test fixture now live inside the app folders
replaceAll('packages/shared-types/package.json', [['../../pre-dev/05-api-contracts/openapi.yaml', './openapi.yaml']]);
replaceAll('apps/api-nestjs/test/pseudo-scan.spec.ts', [
  ["'pre-dev/05-api-contracts/openapi.yaml'", "'packages/shared-types/openapi.yaml'"],
  ["'artifacts/DSFAV_FIXTURE.md'", "'apps/api-nestjs/test/fixtures/DSFAV_FIXTURE.md'"],
]);

// 2. root scripts: the document builders are not part of the share
const pkg = JSON.parse(read('package.json'));
for (const key of Object.keys(pkg.scripts)) if (/^(visual|previews$|context-pack$|academic$)/.test(key)) delete pkg.scripts[key];
write('package.json', JSON.stringify(pkg, null, 2) + '\n');

// 3. code comments that cite specification files that are not in the share
const spec = [
  ['pre-dev/09-canonical-spec.md section 6', 'the canonical specification, section 6'],
  ['(pre-dev/09-canonical-spec.md §7)', '(canonical specification §7)'],
  ['(pre-dev/09-canonical-spec.md, "à calibrer au banc")', '(canonical specification, "à calibrer au banc")'],
  ['(pre-dev/09-canonical-spec.md)', '(canonical specification)'],
  ['(pre-dev/09)', '(canonical specification)'],
  ['see pre-dev/10-build-plan.md section 5', 'see the build plan, section 5'],
  ['see `pre-dev/10-build-plan.md`', 'see the build plan'],
];
for (const rel of [
  'apps/api-nestjs/prisma/schema.prisma', 'apps/api-nestjs/src/modules/devices/devices.service.ts',
  'apps/api-nestjs/src/realtime/capture-gate.ts', 'apps/dsp-python/src/dsfav_dsp/__init__.py',
  'apps/web-nextjs/src/components/ui/pressure-gauge.tsx', 'apps/web-nextjs/src/features/capture/model/constants.ts',
  'firmware/esp32c3-dsfav/README.md',
]) replaceAll(rel, spec);

// 4. documents: no pointers to files that are not in the share
const rule = (n) => `(règle ${n} du README)`;
replaceAll('docs/academic/poster/affiche.md', [
  [/\(AGENTS\.md §4 règle (\d+)\)/g, (_, n) => rule(n)],
  [/, générée depuis `affiche\.html` par `node tools\/poster\/build\.mjs`/, ', dont la source est `affiche.html`'],
  [/générée depuis `affiche\.html` par `node tools\/poster\/build\.mjs`\./, 'dont la source est `affiche.html`.'],
  [/ Les invites de génération sont dans `artifacts\/DSFAV_POSTER_PROMPTS\.md`\./, ''],
]);
replaceAll('apps/api-nestjs/prisma/seed.ts', [['per pre-dev/09-canonical-spec.md', 'per the canonical specification']]);
replaceAll('docs/academic/video/script-demo.md', [
  ['; seuils `pre-dev/09-canonical-spec.md`, §3', '; seuils de pression : règle 3 du README'],
  [/ \( `\.agent-hub\/tasks\/T-w11\.md`, objectif\)/, ''],
  [/\(AGENTS\.md, §4 règle (\d+)\)/g, (_, n) => rule(n)],
  [/\(`e2e\/tests\/demo\.spec\.ts`; AGENTS\.md, §4 règle (\d+)\)/g, (_, n) => `(\`e2e/tests/demo.spec.ts\`; règle ${n} du README)`],
  [/\(AGENTS\.md, §5 règle 6; §4 règle 2\)/g, '(règles 2 et « aucun secret » du README)'],
  [/\(AGENTS\.md, §6\)/g, '(le projet ne se déploie pas depuis cette copie)'],
  [/ \(règle hub, prompt T-w11\)/, ''],
  [/\(`docs\/BACKLOG\.md`; `e2e\/tests\/demo\.spec\.ts`\)/g, '(`e2e/tests/demo.spec.ts`)'],
]);
if (exists('docs/academic/video/film/NOTE.md')) {
  let note = read('docs/academic/video/film/NOTE.md');
  note = note.replace(/\(`tools\/video\/capture-assets\.mjs`, échelle 2,5, démo « Données simulées »\)/, '(captures à l’échelle 2,5, démo « Données simulées »)');
  note = note.replace(/\(AGENTS\.md §4 règle 1\)/, '(règle 1 du README)');
  note = note.replace(/ et prévaut sur la règle générale « pas d'avertissement à l'écran » du guide de réalisation/, '');
  note = note.replace(/\n## Reproduire[\s\S]*$/, '\n');
  write('docs/academic/video/film/NOTE.md', note);
}

// 5. README: the share has no builders
let readme = read('README.md');
readme = readme.replace(/\| `pre-dev\/05-api-contracts\/` \|[^\n]*\n/, '');
readme = readme.replace(/\| `packages\/shared-types\/` \|[^\n]*\n/, '| `packages/shared-types/` | Contrat d\'API (`openapi.yaml`) et types TypeScript générés à partir de lui |\n');
readme = readme.replace(/\| `tools\/academic\/`[^\n]*\n/, '');
readme = readme.replace(/ Pour régénérer les PDF : `pnpm academic` \(nécessite Microsoft Edge et un accès réseau pour Markdown et Mermaid\)\./, ' Les PDF sont fournis déjà générés.');
readme = readme.replace(/Le film se re-rend avec le moteur d'animation de l'auteur \(non inclus : son code tiers n'est pas redistribué ici\)\./, 'Le film est fourni déjà rendu.');
readme = readme.replace(/\(environnement de travail, plans, spécifications de pré-développement\)/, '(environnement de travail, plans, spécifications de pré-développement, outils de génération)');
write('README.md', readme);

console.log('patched share');
