// Shared paths and helpers for the visual generators.
// DSFAV_ROOT overrides the repo root (used to test generators against a scratch folder).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const VISUAL_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const REPO = process.env.DSFAV_ROOT
  ? path.resolve(process.env.DSFAV_ROOT)
  : path.resolve(VISUAL_DIR, '../..');
export const DOCS_VISUAL = path.join(REPO, 'docs', 'visual');

export function log(name, msg) {
  console.log(`[gen:${name}] ${msg}`);
}

// Write through a temp file so the hub never serves a half-written file.
export function writeFileAtomic(file, content) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const tmp = `${file}.tmp`;
  fs.writeFileSync(tmp, content, 'utf8');
  fs.renameSync(tmp, file);
}
