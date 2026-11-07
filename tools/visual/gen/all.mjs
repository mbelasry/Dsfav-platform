// Runs every generator once. A generator that fails does not stop the others.
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { log } from './common.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const GENERATORS = ['erd.mjs', 'deps.mjs', 'traceability.mjs'];

let failed = 0;
for (const file of GENERATORS) {
  const res = spawnSync(process.execPath, [path.join(here, file)], { stdio: 'inherit', env: process.env });
  if (res.status !== 0) {
    failed += 1;
    log('all', `${file} exited with code ${res.status ?? res.signal}`);
  }
}
log('all', failed === 0 ? 'done, all generators ran' : `done with ${failed} failing generator(s)`);
process.exitCode = failed === 0 ? 0 : 1;
