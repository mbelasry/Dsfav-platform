// Starts the hub (4600), the live LikeC4 server (4610) and the Prism mock (4010) together.
// Output from each child is prefixed with its name. Ctrl+C stops all three.
import { spawn } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const VISUAL_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

const CHILDREN = [
  { name: 'hub', script: 'hub' },
  { name: 'c4', script: 'c4' },
  { name: 'mock', script: 'mock' },
];

const colors = { hub: '\x1b[36m', c4: '\x1b[35m', mock: '\x1b[33m' };
const reset = '\x1b[0m';
const useColor = process.stdout.isTTY && !process.env.NO_COLOR;

const procs = [];

function prefixer(name, stream) {
  let buf = '';
  const tag = useColor ? `${colors[name]}[${name}]${reset}` : `[${name}]`;
  stream.on('data', (chunk) => {
    buf += chunk.toString();
    let i;
    while ((i = buf.indexOf('\n')) >= 0) {
      process.stdout.write(`${tag} ${buf.slice(0, i).replace(/\r$/, '')}\n`);
      buf = buf.slice(i + 1);
    }
  });
  stream.on('end', () => {
    if (buf) process.stdout.write(`${tag} ${buf}\n`);
  });
}

for (const child of CHILDREN) {
  // npm run works in any install (pnpm or npm) and puts node_modules/.bin on PATH.
  const proc = spawn('npm', ['run', child.script], {
    cwd: VISUAL_DIR,
    shell: true,
    env: process.env,
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  prefixer(child.name, proc.stdout);
  prefixer(child.name, proc.stderr);
  proc.on('exit', (code) => {
    process.stdout.write(`[dev] ${child.name} exited with code ${code}\n`);
  });
  procs.push({ name: child.name, proc });
}

function killTree(proc) {
  if (!proc.pid || proc.exitCode !== null) return;
  if (process.platform === 'win32') {
    spawn('taskkill', ['/pid', String(proc.pid), '/T', '/F'], { stdio: 'ignore' });
  } else {
    try {
      process.kill(-proc.pid, 'SIGTERM');
    } catch {
      proc.kill('SIGTERM');
    }
  }
}

let stopping = false;
function stopAll(code = 0) {
  if (stopping) return;
  stopping = true;
  process.stdout.write('[dev] stopping hub, c4 and mock\n');
  for (const { proc } of procs) killTree(proc);
  setTimeout(() => process.exit(code), 800).unref();
}

process.on('SIGINT', () => stopAll(0));
process.on('SIGTERM', () => stopAll(0));
process.on('exit', () => {
  for (const { proc } of procs) killTree(proc);
});
