// Turns .ultraplan/sections/section-NN-*.md into hub tasks T-SNN with full briefs.
// Usage: node tools/briefs/gen.mjs 01 02 03      (add --dry to print without touching the hub)
// Scope, deps and the proposed executor come from the manifest table in .ultraplan/sections/index.md.
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const SEC = path.join(ROOT, '.ultraplan', 'sections');
const dry = process.argv.includes('--dry');
// 30-day plan uses T-wNN (v1 used T-sNN). Override with --prefix=T-s for the archived v1 plan.
const PREFIX = (process.argv.find((a) => a.startsWith('--prefix=')) ?? '--prefix=T-w').slice(9);
const nums = process.argv.slice(2).filter((a) => /^\d+$/.test(a)).map((n) => n.padStart(2, '0'));

const SKILL_WHY = {
  'dsfav-context': 'domain, canonical numbers, enums, roles; read first',
  'dsfav-tdd': 'red-green-refactor, test tags, runners and JUnit reports',
  'dsfav-dsp': 'DSP pipeline order, gate, golden tests, known defects',
  'dsfav-backend': 'NestJS, Prisma, contract-first, roles, audit',
  'dsfav-web': 'Next.js screens, design system, French copy, accessibility',
  'dsfav-design': 'MANDATORY for any visual change: which modern design skills to load, DSFAV checklist, screenshot proof',
  unslop: 'audit and fix AI-looking UI in nine passes; keep the chrome quiet',
  impeccable: 'product-register design laws, states, hierarchy, polish; reads PRODUCT.md',
  hallmark: 'anti-slop audit with six-axis self-critique, honest copy, in-place edits only',
  'dsfav-academic': 'academic report structure and source-citation rule',
};
const SKILLS = {
  '01': ['context', 'backend', 'tdd'], '02': ['context', 'dsp', 'tdd'], '03': ['context', 'web', 'tdd'],
  '04': ['context', 'web', 'tdd'], '05': ['context', 'web', 'tdd'], '06': ['context', 'web', 'tdd'],
  '07': ['context', 'web', 'tdd'], '08': ['context', 'tdd'], '09': ['context', 'backend', 'dsp', 'tdd'],
  '10': ['context', 'backend', 'tdd'], '11': ['context', 'academic'], '12': ['context', 'tdd'],
  '13': ['context', 'backend', 'web', 'tdd'], '14': ['context', 'dsp', 'backend', 'web', 'tdd'],
};

// one level of {a,b} expansion, "dir/**" becomes "dir" (hub scope is prefix based)
function expand(p) {
  const m = p.match(/^(.*?)\{([^{}]*)\}(.*)$/);
  if (!m) return [p.replace(/\/\*\*$/, '')];
  return m[2].split(',').flatMap((alt) => expand(m[1] + alt + m[3]));
}
const clean = (v) => { const left = v.split(/\s+(?:→|->)\s+/)[0].trim(); return /^(pnpm|node|npm|npx|bash)\s[^;&|<>`]*$/.test(left) ? '`' + left + '`' : left; }; // accept.mjs runs every backtick span that starts with pnpm/node/npm/npx/bash
// accept.mjs needs at least one command it can run (node/npm/npx/pnpm/bash); add one per package in scope
const gateLines = (scope) => [
  scope.includes('apps/api-nestjs') && '`node .agent-hub/tools/heavy.mjs pnpm --filter @dsfav/api test` -> the API test suite passes',
  scope.includes('apps/web-nextjs') && '`node .agent-hub/tools/heavy.mjs pnpm --filter @dsfav/web test` -> the web test suite passes',
  scope.includes('apps/dsp-python') && '`node .agent-hub/tools/heavy.mjs pnpm --filter @dsfav/dsp test` -> the DSP test suite passes',
  scope.includes('scripts/simulator') && '`bash -c "cd scripts/simulator && uv run pytest -q"` -> simulator tests pass',
].filter(Boolean);
const splitTop = (s) => s.split(/,\s+/).map((x) => x.trim()).filter(Boolean);

const index = fs.readFileSync(path.join(SEC, 'index.md'), 'utf8');
const rows = Object.fromEntries(index.split('\n').filter((l) => /^\| \d\d \|/.test(l)).map((l) => {
  const c = l.split('|').map((x) => x.trim());
  return [c[1], { title: c[2], risk: c[3], batch: c[4], deps: c[5], owns: c[7], executor: c[8] }];
}));

for (const n of nums) {
  const file = fs.readdirSync(SEC).find((f) => f.startsWith(`section-${n}-`));
  const row = rows[n];
  if (!file || !row) { console.error(`section ${n}: not found`); continue; }
  const text = fs.readFileSync(path.join(SEC, file), 'utf8');
  const id = `${PREFIX}${n}`;
  const deps = row.deps === "none" ? [] : row.deps.split(",").map((d) => `${PREFIX}${d.trim().padStart(2, "0")}`);
  const scope = splitTop(row.owns).flatMap(expand);
  const overview = text.match(/## Overview\n([\s\S]*?)\n## /)?.[1].trim() ?? '';
  const stubs = text.match(/## TDD Test Stubs\n([\s\S]*?)\n## /)?.[1].trim() ?? '';
  const tasks = [...text.matchAll(/<task [^>]*id="([^"]+)">\s*<name>([\s\S]*?)<\/name>\s*<files>([\s\S]*?)<\/files>\s*<action>([\s\S]*?)<\/action>\s*<verify>([\s\S]*?)<\/verify>\s*<done>([\s\S]*?)<\/done>/g)]
    .map((m) => ({ id: m[1], name: m[2].trim(), files: m[3].trim(), action: m[4].replace(/\n\s{4}/g, '\n').trim(), verify: m[5].trim(), done: m[6].trim() }));
  const skills = SKILLS[n].flatMap((s) => (s === 'web' ? ['dsfav-web', 'dsfav-design', 'unslop', 'impeccable', 'hallmark'] : [`dsfav-${s}`]));
  const agentNote = '';

  const brief = `# ${id} · build · ${row.title}

Depends on: ${deps.join(', ') || 'none'}. Allowed scope: ${scope.join(', ')}.

## Goal
${overview}

Section file with the full plan: \`.ultraplan/sections/${file}\`. Risk: ${row.risk}. Batch ${row.batch}.${agentNote}

## Skills
${skills.map((s) => `- \`${s}\`: ${SKILL_WHY[s]}`).join('\n')}

## Load (just in time, nothing else)
- \`.agent-hub/PROTOCOL.md\` (worker section), \`AGENTS.md\` sections 4 and 5, \`docs/GATES.md\`
- \`.ultraplan/sections/${file}\`
- Inputs named in the steps below

## Allowed scope
Claim exactly these paths (anything else: \`say\` to the orchestrator first):
${scope.map((s) => `- ${s}`).join('\n')}

## Out of scope
Every path not listed above, including \`pre-dev/\`, \`artifacts/\`, \`docs/DECISIONS.md\`, other sections' folders and lock files (the orchestrator owns \`pnpm-lock.yaml\`; if you must add a dependency from the approved list in \`.ultraplan/PLAN.md\`, say so and the orchestrator installs it). Report problems you see there instead of fixing them. Never create real credentials; dev seed values come from the steps.

## Steps
Work test-first. Tests listed here must exist, be tagged in their names, and fail before the change.

Test targets:
${stubs}

${tasks.map((t, i) => `### ${i + 1}. ${t.name} (${t.id})\nFiles: ${t.files}\n\n${t.action}`).join('\n\n')}

## Done when
${gateLines(scope.join(',')).map((l) => '- ' + l).join('\n')}
${tasks.map((t) => `- ${t.id}: ${clean(t.verify)} -> ${t.done}`).join('\n')}
- Typecheck and lint pass for every package you touched (run typecheck and lint scoped to that package, through the heavy lock).
- \`git status --short\` shows nothing outside the allowed scope.

## Report back
\`done --summary\` states what exists now and ends with "skills used: " followed by each skill and ONE rule you applied from it, quoted. \`--verify\` quotes the real last lines of the red run, the green run, typecheck and lint. Out-of-scope problems and decisions to log go through \`say\`.
`;

  if (dry) { console.log(`--- ${id} deps=[${deps}] scope=[${scope}] executor(proposed)=${row.executor}`); continue; }
  const hub = (args) => spawnSync(process.execPath, [path.join(ROOT, '.agent-hub', 'hub.mjs'), ...args], { cwd: ROOT, encoding: 'utf8' });
  const add = hub(['add', id, '--agent', 'orchestrator', '--phase', n === '11' ? 'chore' : 'build', '--title', row.title, ...(deps.length ? ['--deps', deps.join(',')] : []), '--scope', scope.join(',')]);
  if (add.status !== 0) { console.error(`${id}: hub add failed: ${add.stderr || add.stdout}`); continue; }
  fs.writeFileSync(path.join(ROOT, '.agent-hub', 'tasks', `${id}.md`), brief, 'utf8');
  const chk = spawnSync(process.execPath, [path.join(ROOT, '.agent-hub', 'tools', 'skills.mjs'), 'check', id], { cwd: ROOT, encoding: 'utf8' });
  console.log(`${id}  scope ${scope.length} paths  deps [${deps}]  skills ${chk.status === 0 ? 'OK' : 'FAIL ' + (chk.stderr || chk.stdout).trim().slice(0, 120)}`);
}
