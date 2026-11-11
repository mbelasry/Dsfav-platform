// Builds a clean copy of DSFAV for sharing with colleagues: the app, its tests, the firmware skeleton, the simulator
// and the academic dossier. The agent kit, planning, skills, artifacts, specs and tool output are left out.
// It copies from an ALLOWLIST (so nothing new leaks by accident), never deletes or modifies this repo, never pushes.
// Usage: node tools/export/share.mjs [targetDir]      default: ../dsfav-share (refuses a non-empty target)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const PATCH_ONLY = process.argv.includes('--patch-only');
const TARGET = path.resolve(process.argv.filter((a, i) => i > 1 && !a.startsWith('--'))[0] ?? path.join(ROOT, '..', 'dsfav-share'));

if (!PATCH_ONLY && fs.existsSync(TARGET) && fs.readdirSync(TARGET).length > 0) {
  console.error(`Refusing: ${TARGET} exists and is not empty. Pick another folder or empty it yourself.`);
  process.exit(1);
}
fs.mkdirSync(TARGET, { recursive: true });

// What is copied (paths relative to the repo root).
const ALLOW = [
  'apps', 'packages', 'e2e', 'firmware', 'scripts',
  'docs/academic', 'docs/visual/screens', 'docs/bench-study', 'docs/hardware',
  '.github', '.vscode/extensions.json',
  '.editorconfig', '.gitattributes', '.dockerignore', '.nvmrc', '.env.example',
  'docker-compose.yml', 'docker-compose.override.yml',
  'pnpm-lock.yaml', 'package.json',
];

// Never copied, at any depth.
const SKIP_DIR = new Set(['node_modules', '.next', 'dist', 'coverage', '.venv', '.pio', '__pycache__', '.pytest_cache', '.ruff_cache', '.mypy_cache', '.uv-cache', 'generated', 'reports', '.playwright-mcp', '.turbo']);
const SKIP_FILE = [/^\.env(\..*)?$/, /\.tsbuildinfo$/, /^\.render-.*\.html$/, /^\.body\.pdf$/, /^\.cover\.pdf$/, /^Thumbs\.db$/];
const keepEnvExample = (name) => name === '.env.example';

// Third-party code whose redistribution terms are not ours to grant (animation runtime used to render the film).
const SKIP_PATHS = ['docs/academic/video/film/runtime'];

function copy(rel) {
  const from = path.join(ROOT, rel);
  if (!fs.existsSync(from)) { console.log(`  skip (missing): ${rel}`); return; }
  const to = path.join(TARGET, rel);
  fs.mkdirSync(path.dirname(to), { recursive: true });
  fs.cpSync(from, to, {
    recursive: true,
    filter: (src) => {
      const relPath = path.relative(ROOT, src).split(path.sep).join('/');
      if (SKIP_PATHS.some((p) => relPath === p || relPath.startsWith(p + '/'))) return false;
      const name = path.basename(src);
      if (fs.statSync(src).isDirectory()) return !SKIP_DIR.has(name);
      return keepEnvExample(name) || !SKIP_FILE.some((re) => re.test(name));
    },
  });
}
if (!PATCH_ONLY) ALLOW.forEach(copy);

// Needed by the app but not worth a folder of their own: moved next to the code that uses them.
const RELOCATE = [
  ['pre-dev/05-api-contracts/openapi.yaml', 'packages/shared-types/openapi.yaml'],
  ['artifacts/DSFAV_FIXTURE.md', 'apps/api-nestjs/test/fixtures/DSFAV_FIXTURE.md'],
];
if (!PATCH_ONLY) {
  for (const [from, to] of RELOCATE) {
    fs.mkdirSync(path.dirname(path.join(TARGET, to)), { recursive: true });
    fs.copyFileSync(path.join(ROOT, from), path.join(TARGET, to));
  }
}

// ---- adapt the few files that pointed at the removed parts
const edit = (rel, fn) => { const p = path.join(TARGET, rel); fs.writeFileSync(p, fn(fs.readFileSync(p, 'utf8'))); };

edit('package.json', (text) => {
  const pkg = JSON.parse(text);
  for (const key of Object.keys(pkg.scripts)) if (/^(visual|previews$|context-pack$)/.test(key)) delete pkg.scripts[key];
  return JSON.stringify(pkg, null, 2) + '\n';
});

fs.writeFileSync(path.join(TARGET, '.gitignore'), `node_modules/
.next*/
dist/
coverage/
.env
.env.*.local
!.env.example
__pycache__/
.venv/
.pytest_cache/
.ruff_cache/
.mypy_cache/
reports/
packages/shared-types/src/generated/
*.tsbuildinfo
firmware/**/.pio/
.playwright-mcp/
docs/academic/pdf/*.html
.DS_Store
`);

fs.writeFileSync(path.join(TARGET, 'pnpm-workspace.yaml'), `packages:
  - "apps/*"
  - "packages/*"
  - "e2e"

allowBuilds:
  "@prisma/client": true
  prisma: true
  "@prisma/engines": true
  esbuild: true
  "@swc/core": true
  sharp: true
  unrs-resolver: true
  "@parcel/watcher": false
  '@scarf/scarf': false

onlyBuiltDependencies:
  - "@prisma/client"
  - prisma
  - "@prisma/engines"
  - esbuild
  - "@swc/core"
  - sharp
  - unrs-resolver
`);

// agent-kit entries in .dockerignore
edit('.dockerignore', (t) => t.split('\n').filter((l) => !/agent-hub|\.claude|graphify|ultraplan|context-pack|\.opencode|\.perch/.test(l)).join('\n'));

// code comments that cite files that are not part of the share
const reword = [
  ['apps/api-nestjs/src/realtime/capture-gate.ts', 'come from AGENTS.md §4.', 'come from the project rules (README, rules 3 and 4).'],
  ['apps/api-nestjs/test/no-loss.e2e-spec.ts', '(node .agent-hub/tools/heavy.mjs pnpm --filter @dsfav/api test).', '(pnpm --filter @dsfav/api test).'],
  ['apps/web-nextjs/src/components/shell/sidebar.tsx', 'per AGENTS.md §4)', 'per the project rules, README rule 2)'],
  ['apps/web-nextjs/src/components/ui/pressure-gauge.tsx', '(AGENTS.md §4).', '(README, rule 6).'],
  ['apps/web-nextjs/src/components/ui/status-pill.test.tsx', '(AGENTS.md §4 rule 5)', '(README rule 5)'],
  ['apps/web-nextjs/src/libs/auth/session.ts', 'Hard rule (AGENTS.md §4):', 'Hard rule (README rule 2):'],
  ['scripts/bench-study/run-virtual-study.mjs', 'conformément à la règle AGENTS.md.', 'conformément à la règle 2 du README.'],
  ['docs/bench-study/virtual-study-report.md', 'conformément à la règle AGENTS.md.', 'conformément à la règle 2 du README.'],
];
for (const [rel, from, to] of reword) {
  const p = path.join(TARGET, rel);
  if (!fs.existsSync(p)) continue;
  const t = fs.readFileSync(p, 'utf8');
  if (t.includes(from)) fs.writeFileSync(p, t.split(from).join(to));
}

fs.writeFileSync(path.join(TARGET, 'README.md'), fs.readFileSync(path.join(ROOT, 'tools/export/README.share.md'), 'utf8'));
fs.writeFileSync(path.join(TARGET, 'README.md'), fs.readFileSync(path.join(ROOT, 'tools/export/README.share.md'), 'utf8'));
const { spawnSync } = await import('node:child_process');
const patched = spawnSync(process.execPath, [path.join(ROOT, 'tools/export/patch-share.cjs'), TARGET], { stdio: 'inherit' });
if (patched.status !== 0) process.exit(patched.status ?? 1);
console.log(`share folder written to ${TARGET}`);
