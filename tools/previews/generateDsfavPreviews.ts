// DSFAV UI preview generator. Reads the V5 prompt file and builds one item per
// base screen, state frame and asset prompt. Default run is a dry run (gallery +
// manifest only). --run calls the KIE API. The key comes from KIE_API_KEY only and
// is never printed or written to disk.

import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const ROOT = join(import.meta.dirname, '..', '..');
const PROMPTS_PATH = join(ROOT, 'artifacts', 'DSFAV_GENERATION_PROMPTS_V5.md');
const DESIGN_PATH = join(ROOT, 'artifacts', 'DSFAV_DESIGN.md');
const OUT_DIR = join(ROOT, 'artifacts', 'dsfav-ui-previews');
const PROJECT = 'DSFAV';
const PROVIDER = 'kie';
const MODEL = 'gpt-image-2-image-to-image';
const API_BASE = 'https://api.kie.ai/api/v1/jobs';
const TASK_TIMEOUT_MS = 10 * 60_000;
const LOWER = 'abcdefghijklmnopqrstuvwxyz';
const UPPER = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';

const USAGE = `Usage: node tools/previews/generateDsfavPreviews.ts [options]
  (no flags)        dry run: write index.html and manifest.json only
  --run             call the KIE API (needs KIE_API_KEY in the environment)
  --only 01,02      screen numbers, or "assets"
  --states          include state frames in live runs
  --limit N         max live tasks
  --concurrency N   parallel tasks (default 2)
  --force           regenerate existing PNGs
  --aspect-ratio R  default 16:9
  --resolution R    default 1K`;

type Status = 'pending' | 'running' | 'done' | 'failed';
type Kind = 'screen' | 'state' | 'asset';

interface Marked { letter: string; text: string }
interface StateFrame { slug: string; text: string }
interface Screen { number: string; route: string; routeSlug: string; title: string; base: string; states: StateFrame[] }
interface Item {
  id: string;
  kind: Kind;
  screen: string;
  route: string | null;
  state: string | null;
  prompt: string;
  imagePath: string | null;
  status: Status;
  taskId?: string;
  error?: string;
}
interface Opts {
  run: boolean;
  help: boolean;
  force: boolean;
  states: boolean;
  only: Set<string> | null;
  limit: number | null;
  concurrency: number;
  aspectRatio: string;
  resolution: string;
}
interface Ctx {
  mode: 'dry-run' | 'live';
  generatedAt: string;
  opts: Opts;
  items: Item[];
  screenTitles: Record<string, string>;
  checklist: string[];
  warnings: string[];
  tokens: string[];
}

class FatalError extends Error {}
class UsageError extends Error {}

const sleep = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

function slugify(s: string): string {
  return s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
}

function esc(s: string): string {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

function safeMessage(err: unknown, key: string): string {
  const raw = err instanceof Error ? err.message : String(err);
  return (key ? raw.split(key).join('[redacted]') : raw).slice(0, 300);
}

function sectionsOf(md: string): string[] {
  return md.split(/^(?=## )/m);
}

function sectionByPrefix(md: string, prefix: string): string | null {
  return sectionsOf(md).find((s) => s.startsWith(prefix)) ?? null;
}

function fencedText(section: string | null): string | null {
  if (section === null) return null;
  const m = section.match(/```text\n([\s\S]*?)\n```/);
  return m ? m[1] : null;
}

function routeSlug(route: string): string {
  const base = slugify(route.replace(/\[[^\]]+\]/g, ' '));
  return /\[[^\]]+\]/.test(route) ? `${base}-detail` : base;
}

// Short slug from the first words of a state or asset, cut before ":", ".", "(" or "«".
function nameSlug(text: string): string {
  const head = text.split(/[:.(«]/)[0].trim() || text.replace(/[«»]/g, ' ').split(/[:.(]/)[0].trim();
  return slugify(head.split(/\s+/).slice(0, 4).join(' '));
}

// Finds "a) ", "b) " ... in order. States are often run together on one line.
function parseMarked(text: string, letters: string): Marked[] {
  const marks: { letter: string; at: number; from: number }[] = [];
  let pos = 0;
  for (const letter of letters) {
    const re = new RegExp(`(^|\\s)${letter}\\)\\s`, 'g');
    re.lastIndex = pos;
    const m = re.exec(text);
    if (!m) break;
    const from = m.index + m[0].length;
    marks.push({ letter, at: m.index + m[1].length, from });
    pos = from;
  }
  return marks.map((mk, i) => ({
    letter: mk.letter,
    text: text.slice(mk.from, i + 1 < marks.length ? marks[i + 1].at : text.length).trim(),
  }));
}

function parseShared(md: string): string {
  const shared = fencedText(sectionByPrefix(md, '## Shared block'));
  if (!shared) throw new Error('Shared block not found in the prompts file');
  return shared.trim();
}

function parseScreens(md: string, warnings: string[]): Screen[] {
  const screens: Screen[] = [];
  for (const section of sectionsOf(md)) {
    const m = (section.split('\n')[0] ?? '').match(/^## Screen (\d{2}):\s+`([^`]+)`\s*(.*)$/);
    if (!m) continue;
    const [, number, route, title] = m;
    const fence = fencedText(section);
    if (fence === null) {
      warnings.push(`screen ${number}: no text code block found`);
      continue;
    }
    const marker = fence.match(/^(STATE FRAMES|STATES:)/m) ?? fence.match(/States:\s/);
    const pre = marker ? fence.slice(0, marker.index) : fence;
    const rest = marker ? fence.slice((marker.index ?? 0) + marker[0].length) : '';

    let trailer = '';
    let states: StateFrame[] = [];
    const lettered = parseMarked(rest, LOWER);
    if (lettered.length) {
      // Text after the last state's line is a general rule, not a state.
      const last = lettered[lettered.length - 1];
      const nl = last.text.indexOf('\n');
      if (nl !== -1) {
        trailer = last.text.slice(nl).trim();
        last.text = last.text.slice(0, nl).trim();
      }
      states = lettered.map((s) => {
        const text = s.text.replace(/[;.]+$/, '').trim();
        return { slug: nameSlug(text) || s.letter, text };
      });
    } else if (rest.trim()) {
      const body = rest.trim().replace(/\.$/, '');
      const sep = body.includes(';') ? ';' : ', ';
      states = body.split(sep).map((p) => p.trim().replace(/[;.]+$/, '').trim()).filter(Boolean)
        .map((text, i) => ({ slug: nameSlug(text) || String(i + 1), text }));
      warnings.push(`screen ${number}: ${states.length} state frames have no letters, split on "${sep}"`);
    }
    if (!states.length) warnings.push(`screen ${number}: no state frames found`);

    const base = [pre.replace(/\[Shared block\]/g, '').trim(), trailer].filter(Boolean).join('\n\n');
    screens.push({ number, route, routeSlug: routeSlug(route), title: title.trim(), base, states });
  }
  if (screens.length !== 8) warnings.push(`expected 8 screens, found ${screens.length}`);
  return screens;
}

function parseAssets(md: string, warnings: string[]): Marked[] {
  const fence = fencedText(sectionByPrefix(md, '## Asset prompts'));
  if (fence === null) {
    warnings.push('asset prompts: block not found');
    return [];
  }
  const parsed = parseMarked(fence, UPPER);
  if (!parsed.length) warnings.push('asset prompts: no A) B) C) entries parsed');
  return parsed;
}

function parseChecklist(md: string): string[] {
  const sec = sectionByPrefix(md, '## Review checklist') ?? '';
  return [...sec.matchAll(/^\s*- \[[ xX]\] (.+)$/gm)].map((m) => m[1].trim());
}

function readTokens(design: string): string[] {
  const block = design.match(/```css\n([\s\S]*?)```/);
  const decls = block ? block[1].match(/--[\w-]+\s*:\s*[^;]+;/g) ?? [] : [];
  if (!decls.length) throw new Error('No :root tokens found in DSFAV_DESIGN.md');
  return decls.map((d) => d.trim());
}

function buildItems(shared: string, screens: Screen[], assets: Marked[]): Item[] {
  const used = new Set<string>();
  const uniqueId = (base: string) => {
    let id = base;
    let n = 2;
    while (used.has(id)) id = `${base}-${n++}`;
    used.add(id);
    return id;
  };
  const blank = { imagePath: null, status: 'pending' as Status };
  const items: Item[] = [];
  for (const s of screens) {
    const prompt = `${shared}\n\n${s.base}`;
    items.push({ ...blank, id: uniqueId(`${s.number}-${s.routeSlug}`), kind: 'screen', screen: s.number, route: s.route, state: null, prompt });
    for (const st of s.states) {
      items.push({
        ...blank,
        id: uniqueId(`${s.number}-${s.routeSlug}-${st.slug}`),
        kind: 'state',
        screen: s.number,
        route: s.route,
        state: st.text,
        prompt: `${prompt}\n\nSTATE FRAME (generate this state only): ${st.text}`,
      });
    }
  }
  for (const a of assets) {
    items.push({
      ...blank,
      id: uniqueId(`asset-${a.letter.toLowerCase()}-${nameSlug(a.text) || a.letter.toLowerCase()}`),
      kind: 'asset',
      screen: 'assets',
      route: null,
      state: null,
      prompt: a.text, // asset prompts are standalone, no Shared block
    });
  }
  return items;
}

function parseArgs(argv: string[]): Opts {
  const o: Opts = {
    run: false, help: false, force: false, states: false, only: null, limit: null,
    concurrency: 2, aspectRatio: '16:9', resolution: '1K',
  };
  const positiveInt = (v: string, flag: string): number => {
    const n = Number(v);
    if (!Number.isInteger(n) || n < 1) throw new UsageError(`${flag} needs a positive integer`);
    return n;
  };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    const next = (): string => {
      const v = argv[++i];
      if (v === undefined || v.startsWith('--')) throw new UsageError(`${a} needs a value`);
      return v;
    };
    switch (a) {
      case '--run': o.run = true; break;
      case '--states': o.states = true; break;
      case '--force': o.force = true; break;
      case '--help':
      case '-h': o.help = true; break;
      case '--only': {
        const vals = next().split(',').map((s) => s.trim()).filter(Boolean)
          .map((s) => (s.length === 1 ? `0${s}` : s));
        for (const v of vals) {
          if (!/^(\d{2}|assets)$/.test(v)) throw new UsageError(`--only: bad value "${v}"`);
        }
        o.only = new Set(vals);
        break;
      }
      case '--limit': o.limit = positiveInt(next(), a); break;
      case '--concurrency': o.concurrency = positiveInt(next(), a); break;
      case '--aspect-ratio': o.aspectRatio = next(); break;
      case '--resolution': o.resolution = next(); break;
      default: throw new UsageError(`Unknown option ${a}`);
    }
  }
  return o;
}

function selectItems(items: Item[], o: Opts): Item[] {
  return items.filter((it) => {
    if (it.kind === 'asset') return o.only?.has('assets') ?? false;
    if (it.kind === 'state' && !o.states) return false;
    return o.only ? o.only.has(it.screen) : true;
  });
}

async function kie(method: 'GET' | 'POST', url: string, key: string, body?: unknown): Promise<{ status: number; json: any }> {
  const res = await fetch(url, {
    method,
    headers: body ? { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' } : { Authorization: `Bearer ${key}` },
    body: body ? JSON.stringify(body) : undefined,
    signal: AbortSignal.timeout(30_000),
  });
  let json: any = null;
  try {
    json = await res.json();
  } catch {
    json = null;
  }
  return { status: res.status, json };
}

function checkFatal(status: number, json: any): void {
  if (status === 401 || json?.code === 401) throw new FatalError('401: missing or invalid KIE_API_KEY');
  if (status === 402 || json?.code === 402) throw new FatalError('402: insufficient KIE balance');
}

async function createTask(prompt: string, key: string, opts: Opts): Promise<string> {
  let waits429 = 0;
  let retries500 = 0;
  for (;;) {
    const res = await kie('POST', `${API_BASE}/createTask`, key, {
      model: MODEL,
      input: { prompt, aspect_ratio: opts.aspectRatio, resolution: opts.resolution },
    });
    checkFatal(res.status, res.json);
    if (res.status === 429) {
      if (++waits429 > 3) throw new Error('429: rate limited, gave up after 3 waits');
      await sleep(30_000 * waits429);
      continue;
    }
    if (res.status >= 500) {
      if (++retries500 > 1) throw new Error(`HTTP ${res.status} after one retry`);
      await sleep(5_000);
      continue;
    }
    const taskId = res.json?.data?.taskId;
    if (res.status === 200 && taskId) return String(taskId);
    throw new Error(`createTask rejected: ${String(res.json?.msg ?? `HTTP ${res.status}`).slice(0, 200)}`);
  }
}

async function pollTask(taskId: string, key: string): Promise<string> {
  const deadline = Date.now() + TASK_TIMEOUT_MS;
  let delay = 5_000;
  while (Date.now() < deadline) {
    await sleep(delay);
    delay = Math.min(Math.round(delay * 1.3), 10_000);
    const res = await kie('GET', `${API_BASE}/recordInfo?taskId=${encodeURIComponent(taskId)}`, key);
    checkFatal(res.status, res.json);
    if (res.status === 429 || res.status >= 500) continue;
    if (res.status !== 200) throw new Error(`recordInfo HTTP ${res.status}`);
    const data = res.json?.data;
    if (!data) continue;
    if (data.state === 'success') {
      const result = typeof data.resultJson === 'string' ? JSON.parse(data.resultJson) : data.resultJson;
      const url = result?.resultUrls?.[0];
      if (typeof url !== 'string' || !url.startsWith('https://')) throw new Error('success without an https resultUrls[0]');
      return url;
    }
    if (data.state === 'fail') throw new Error(`task failed: ${String(data.failMsg ?? 'no message').slice(0, 200)}`);
  }
  throw new Error('timed out after 10 minutes');
}

async function download(url: string): Promise<Buffer> {
  // No auth header here: the image URL is not the API.
  const res = await fetch(url, { signal: AbortSignal.timeout(60_000) });
  if (!res.ok) throw new Error(`download HTTP ${res.status}`);
  return Buffer.from(await res.arrayBuffer());
}

function writeOutputs(ctx: Ctx): void {
  const manifest = {
    project: PROJECT,
    generatedAt: ctx.generatedAt,
    mode: ctx.mode,
    provider: PROVIDER,
    model: MODEL,
    aspectRatio: ctx.opts.aspectRatio,
    resolution: ctx.opts.resolution,
    warnings: ctx.warnings,
    items: ctx.items.map((it) => ({
      id: it.id,
      kind: it.kind,
      screen: it.screen,
      route: it.route,
      state: it.state,
      promptChars: it.prompt.length,
      imagePath: it.imagePath,
      status: it.status,
      ...(it.taskId ? { taskId: it.taskId } : {}),
      ...(it.error ? { error: it.error } : {}),
    })),
  };
  writeFileSync(join(OUT_DIR, 'manifest.json'), `${JSON.stringify(manifest, null, 2)}\n`);
  writeFileSync(join(OUT_DIR, 'index.html'), renderGallery(ctx));
}

async function runLive(ctx: Ctx, key: string): Promise<{ fatal: FatalError | null; skipped: number; todo: number }> {
  const { opts, items } = ctx;
  const selected = selectItems(items, opts);
  const pending = selected.filter((it) => opts.force || it.status !== 'done');
  const todo = opts.limit ? pending.slice(0, opts.limit) : pending;
  const skipped = selected.length - pending.length;
  console.log(`Live run: ${todo.length} task(s), concurrency ${opts.concurrency}, model ${MODEL}. Skipped ${skipped} with existing PNG (use --force to redo).`);

  let next = 0;
  let fatal: FatalError | null = null;
  const worker = async () => {
    while (!fatal && next < todo.length) {
      const item = todo[next++];
      item.status = 'running';
      item.error = undefined;
      writeOutputs(ctx);
      try {
        item.taskId = await createTask(item.prompt, key, opts);
        writeOutputs(ctx);
        const url = await pollTask(item.taskId, key);
        writeFileSync(join(OUT_DIR, `${item.id}.png`), await download(url));
        item.imagePath = `${item.id}.png`;
        item.status = 'done';
      } catch (err) {
        item.status = 'failed';
        item.error = safeMessage(err, key);
        if (err instanceof FatalError) fatal = err;
      }
      console.log(`${item.status === 'done' ? 'done  ' : 'failed'} ${item.id}${item.error ? ` - ${item.error}` : ''}`);
      writeOutputs(ctx);
    }
  };
  await Promise.all(Array.from({ length: Math.min(opts.concurrency, todo.length) }, () => worker()));
  return { fatal, skipped, todo: todo.length };
}

function renderCard(it: Item, screenTitle: string): string {
  const id = esc(it.id);
  const frame = it.imagePath
    ? `<img src="${esc(it.imagePath)}" alt="Generated preview ${id}" loading="lazy" width="1600" height="900">`
    : '<div class="frame-empty" role="img" aria-label="No image yet">Not generated yet, 16:9</div>';
  const kindLabel = it.kind === 'state' ? 'State frame' : it.kind === 'asset' ? 'Asset' : 'Base screen';
  return `<article class="card" data-screen="${esc(it.screen)}" aria-labelledby="t-${id}">
  <div class="media">${frame}</div>
  <h2 id="t-${id}"><code>${id}</code></h2>
  <p class="chips"><span class="chip">${kindLabel}</span><span class="chip">${esc(it.route ?? 'asset')}</span><span class="chip status-${it.status}">${it.status}</span></p>
  <p class="title">${esc(screenTitle)}</p>
  ${it.state ? `<p class="state">${esc(it.state)}</p>` : ''}
  ${it.error ? `<p class="error">${esc(it.error)}</p>` : ''}
  <details><summary>Full prompt (${it.prompt.length} chars)</summary><pre id="p-${id}">${esc(it.prompt)}</pre></details>
  <div class="actions"><button type="button" data-copy="p-${id}">Copy prompt</button><span class="copy-status" role="status"></span></div>
</article>`;
}

const DARK_TOKENS = '--bg-canvas:#0B1120;--bg-surface:#111827;--bg-subtle:#0F172A;--border:#263244;--shadow-bento:0 4px 20px -2px rgba(0,0,0,0.4);--text-primary:#F1F5F9;--text-secondary:#CBD5E1;--text-label:#94A3B8;--accent:#818CF8;--accent-tint:#1E1B4B;--teal-flow:#2DD4BF;--normal:#34D399;--normal-tint:#052E24;--normal-text:#6EE7B7;--warning:#FBBF24;--warning-tint:#2A1F05;--warning-text:#FCD34D;--critical:#F87171;--critical-tint:#2A0F0F;--critical-text:#FCA5A5;--artifact:#A78BFA;--artifact-tint:#1E1538;--artifact-text:#C4B5FD;--on-accent:#0B1120;';

const CSS = `
*{box-sizing:border-box}
html{color-scheme:light dark}
body{margin:0;background:var(--bg-canvas);color:var(--text-primary);font:14px/1.5 system-ui,"Segoe UI",Roboto,sans-serif}
.wrap{max-width:1440px;margin:0 auto;padding:24px 16px}
h1{font-size:24px;font-weight:700;margin:4px 0 8px}
h2{font-size:14px;font-weight:600;margin:0;word-break:break-all}
code,pre,.mono{font-family:ui-monospace,Consolas,"Cascadia Mono",monospace}
.top{background:var(--bg-surface);border:1px solid var(--border);border-radius:var(--radius-bento);box-shadow:var(--shadow-bento);padding:20px;margin-bottom:24px}
.eyebrow{margin:0;color:var(--text-label);font-size:12px;text-transform:uppercase;letter-spacing:.04em}
.meta{margin:0;color:var(--text-secondary);font-size:13px}
.badge{display:inline-block;padding:2px 10px;border-radius:var(--radius-pill);border:1px solid var(--border);font-size:12px;font-weight:600}
.badge.dry-run{background:var(--warning-tint);color:var(--warning-text)}
.badge.live{background:var(--normal-tint);color:var(--normal-text)}
.toolbar{display:flex;flex-wrap:wrap;gap:12px;align-items:center;margin-bottom:16px}
select,button{font:inherit;min-height:44px;border-radius:var(--radius-control);padding:8px 14px}
select{border:1px solid var(--border);background:var(--bg-surface);color:var(--text-primary);max-width:100%}
button{border:1px solid var(--accent);background:var(--accent);color:var(--on-accent);cursor:pointer}
button:hover{filter:brightness(1.05)}
.layout{display:grid;gap:24px;grid-template-columns:minmax(0,1fr)}
@media (min-width:1100px){.layout{grid-template-columns:minmax(0,1fr) 320px}.side{position:sticky;top:24px;align-self:start}}
.grid{display:grid;gap:24px;grid-template-columns:repeat(auto-fill,minmax(min(100%,300px),1fr))}
.card{background:var(--bg-surface);border:1px solid var(--border);border-radius:var(--radius-bento);box-shadow:var(--shadow-bento);padding:16px;display:flex;flex-direction:column;gap:10px;min-width:0}
.card[hidden]{display:none}
.media img,.frame-empty{display:block;width:100%;aspect-ratio:16/9;object-fit:cover;border-radius:var(--radius-inner);border:1px solid var(--border);background:var(--bg-subtle)}
.frame-empty{display:grid;place-items:center;color:var(--text-label);font-size:12px;background:repeating-linear-gradient(135deg,var(--bg-subtle) 0 12px,var(--bg-canvas) 12px 24px)}
.chips{margin:0;display:flex;flex-wrap:wrap;gap:6px}
.chip{display:inline-block;padding:2px 8px;border-radius:var(--radius-pill);border:1px solid var(--border);background:var(--bg-subtle);color:var(--text-secondary);font-size:12px}
.status-done{background:var(--normal-tint);color:var(--normal-text)}
.status-failed{background:var(--critical-tint);color:var(--critical-text)}
.status-running{background:var(--accent-tint);color:var(--accent)}
.title{margin:0;color:var(--text-label);font-size:13px}
.state{margin:0;color:var(--text-secondary);font-size:13px}
.error{margin:0;color:var(--critical-text);font-size:13px}
details{border:1px solid var(--border);border-radius:var(--radius-control);background:var(--bg-subtle)}
summary{cursor:pointer;min-height:44px;display:flex;align-items:center;padding:0 12px;color:var(--text-secondary)}
pre{white-space:pre-wrap;overflow-wrap:anywhere;font-size:12px;margin:0;padding:12px;max-height:360px;overflow:auto;color:var(--text-primary)}
.actions{display:flex;flex-wrap:wrap;gap:8px;align-items:center}
.copy-status{font-size:13px;color:var(--text-secondary)}
.side{background:var(--bg-surface);border:1px solid var(--border);border-radius:var(--radius-bento);box-shadow:var(--shadow-bento);padding:20px}
.side h2{font-size:16px;margin-bottom:12px}
.checklist{list-style:none;margin:0 0 20px;padding:0}
.checklist label{display:flex;gap:10px;align-items:flex-start;min-height:44px;padding:6px 0}
.checklist input{margin-top:4px;width:18px;height:18px}
.notes{margin:0;padding-left:18px;color:var(--text-secondary);font-size:13px}
:focus-visible{outline:2px solid var(--accent);outline-offset:2px}
`;

const SCRIPT = `
(function () {
  var sel = document.getElementById('filter');
  var cards = document.querySelectorAll('.card');
  var count = document.getElementById('count');
  function apply() {
    var v = sel.value, n = 0;
    for (var i = 0; i < cards.length; i++) {
      var show = v === 'all' || cards[i].getAttribute('data-screen') === v;
      cards[i].hidden = !show;
      if (show) n++;
    }
    count.textContent = n + ' shown';
  }
  sel.addEventListener('change', apply);
  apply();
  document.addEventListener('click', function (e) {
    var b = e.target.closest ? e.target.closest('[data-copy]') : null;
    if (!b) return;
    var pre = document.getElementById(b.getAttribute('data-copy'));
    var st = b.parentNode.querySelector('.copy-status');
    var fail = function () {
      var r = document.createRange();
      r.selectNodeContents(pre);
      var s = window.getSelection();
      s.removeAllRanges();
      s.addRange(r);
      st.textContent = 'Clipboard blocked: text selected, press Ctrl+C';
    };
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(pre.textContent).then(function () { st.textContent = 'Copied'; }, fail);
      } else {
        fail();
      }
    } catch (err) {
      fail();
    }
  });
})();
`;

function renderGallery(ctx: Ctx): string {
  const { items } = ctx;
  const count = (k: Kind) => items.filter((i) => i.kind === k).length;
  const screenKeys = [...new Set(items.map((i) => i.screen))];
  const options = [`<option value="all">All (${items.length})</option>`, ...screenKeys.map((k) => {
    const n = items.filter((i) => i.screen === k).length;
    const label = k === 'assets' ? 'Assets' : `${k} · ${ctx.screenTitles[k] ?? ''}`;
    return `<option value="${esc(k)}">${esc(label)} (${n})</option>`;
  })].join('');
  const cards = items.map((it) => renderCard(it, ctx.screenTitles[it.screen] ?? '')).join('\n');
  const notes = ctx.warnings.length ? ctx.warnings.map((w) => `<li>${esc(w)}</li>`).join('') : '<li>None</li>';
  const checks = ctx.checklist.map((t, i) => `<li><label><input type="checkbox" id="cl-${i}"><span>${esc(t)}</span></label></li>`).join('');
  const badge = ctx.mode === 'live' ? '<span class="badge live">Live run</span>' : '<span class="badge dry-run">Dry run, no API calls</span>';

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="light dark">
<title>${PROJECT} UI previews</title>
<style>
:root { ${ctx.tokens.join(' ')} --on-accent: #FFFFFF; }
@media (prefers-color-scheme: dark) { :root:not([data-theme="light"]) { ${DARK_TOKENS} } }
${CSS}
</style>
</head>
<body>
<div class="wrap">
<header class="top">
  <p class="eyebrow">${PROJECT} · UI previews</p>
  <h1>Generated screen previews</h1>
  <p class="meta">Generated ${esc(ctx.generatedAt)} · ${PROVIDER} · <code>${MODEL}</code> · ${badge}</p>
  <p class="meta">${count('screen')} base screens · ${count('state')} state frames · ${count('asset')} asset prompts</p>
</header>
<div class="toolbar">
  <label for="filter">Screen</label>
  <select id="filter">${options}</select>
  <span id="count" class="meta" aria-live="polite"></span>
</div>
<div class="layout">
  <main class="grid">
${cards}
  </main>
  <aside class="side" aria-labelledby="cl-h">
    <h2 id="cl-h">Review checklist</h2>
    <ul class="checklist">${checks}</ul>
    <h2>Parse notes</h2>
    <ul class="notes">${notes}</ul>
  </aside>
</div>
</div>
<script>${SCRIPT}</script>
</body>
</html>
`;
}

function printSummary(ctx: Ctx): void {
  const count = (k: Kind) => ctx.items.filter((i) => i.kind === k).length;
  console.log(`Items: ${count('screen')} base screens, ${count('state')} state frames, ${count('asset')} asset prompts.`);
  console.log(`Gallery:  ${join(OUT_DIR, 'index.html')}`);
  console.log(`Manifest: ${join(OUT_DIR, 'manifest.json')}`);
  for (const w of ctx.warnings) console.log(`Parse note: ${w}`);
}

async function main(): Promise<void> {
  const opts = parseArgs(process.argv.slice(2));
  if (opts.help) {
    console.log(USAGE);
    return;
  }
  let key = '';
  if (opts.run) {
    key = (process.env.KIE_API_KEY ?? '').trim();
    if (!key) {
      console.error('KIE_API_KEY is not set. Put it in your environment (not in a file), then run again with --run.');
      process.exit(1);
    }
  }

  const md = readFileSync(PROMPTS_PATH, 'utf8');
  const warnings: string[] = [];
  const shared = parseShared(md);
  const screens = parseScreens(md, warnings);
  const assets = parseAssets(md, warnings);
  const checklist = parseChecklist(md);
  const tokens = readTokens(readFileSync(DESIGN_PATH, 'utf8'));
  const items = buildItems(shared, screens, assets);

  mkdirSync(OUT_DIR, { recursive: true });
  for (const it of items) {
    it.imagePath = existsSync(join(OUT_DIR, `${it.id}.png`)) ? `${it.id}.png` : null;
    it.status = it.imagePath ? 'done' : 'pending';
  }

  const screenTitles: Record<string, string> = { assets: 'Asset prompts' };
  for (const s of screens) screenTitles[s.number] = s.title;

  const ctx: Ctx = {
    mode: opts.run ? 'live' : 'dry-run',
    generatedAt: new Date().toISOString(),
    opts,
    items,
    screenTitles,
    checklist,
    warnings,
    tokens,
  };

  if (!opts.run) {
    writeOutputs(ctx);
    console.log('Dry run: no API calls made.');
    printSummary(ctx);
    console.log('Add --run to generate images (needs KIE_API_KEY in the environment).');
    return;
  }

  const result = await runLive(ctx, key);
  writeOutputs(ctx);
  const failed = items.filter((i) => i.status === 'failed').length;
  const done = items.filter((i) => i.status === 'done').length;
  console.log(`Finished: ${done} done, ${failed} failed, ${result.skipped} skipped. Gallery rebuilt.`);
  if (result.fatal) throw result.fatal;
  if (failed > 0) process.exitCode = 1;
}

main().catch((err: unknown) => {
  const msg = safeMessage(err, (process.env.KIE_API_KEY ?? '').trim());
  if (err instanceof UsageError) console.error(`${msg}\n\n${USAGE}`);
  else console.error(`Error: ${msg}`);
  process.exit(1);
});
