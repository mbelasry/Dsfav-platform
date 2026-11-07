// DSFAV Visual Control Room hub (node:http only, port 4600).
// Serves the single page, the OpenAPI file, generated docs, the static C4 build and the graph.
// Watches the source folders and reruns the matching generator; pushes a reload event over SSE.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const VISUAL_DIR = path.dirname(fileURLToPath(import.meta.url));
const REPO = process.env.DSFAV_ROOT ? path.resolve(process.env.DSFAV_ROOT) : path.resolve(VISUAL_DIR, '../..');
const PORT = Number(process.env.VISUAL_HUB_PORT || 4600);
const C4_PORT = 4610;
const MOCK_PORT = 4010;
const PUBLIC_DIR = path.join(VISUAL_DIR, 'public');
const DOCS_VISUAL = path.join(REPO, 'docs', 'visual');
const OPENAPI = path.join(REPO, 'pre-dev', '05-api-contracts', 'openapi.yaml');
const C4_DIST = path.join(VISUAL_DIR, 'dist', 'c4');
const GRAPH_HTML = path.join(REPO, 'graphify-out', 'graph.html');
const GEN_DIR = path.join(VISUAL_DIR, 'gen');
const DEBOUNCE_MS = 800;
const RECHECK_MS = 10000;

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.mmd': 'text/plain; charset=utf-8',
  '.yaml': 'text/yaml; charset=utf-8',
  '.yml': 'text/yaml; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
  '.txt': 'text/plain; charset=utf-8',
};

const log = (msg) => console.log(msg); // dev.mjs adds the [hub] prefix

// ---- static file helpers -------------------------------------------------

// Returns the absolute file path under base, or null when it escapes base or is missing.
function safeFile(base, urlPath) {
  let rel;
  try {
    rel = decodeURIComponent(urlPath);
  } catch {
    return null;
  }
  const abs = path.resolve(base, '.' + path.posix.normalize('/' + rel));
  if (abs !== base && !abs.startsWith(base + path.sep)) return null;
  try {
    const st = fs.statSync(abs);
    if (st.isDirectory()) {
      const index = path.join(abs, 'index.html');
      return fs.existsSync(index) ? index : null;
    }
    return abs;
  } catch {
    return null;
  }
}

function sendFile(res, abs, extra = {}) {
  const type = MIME[path.extname(abs).toLowerCase()] || 'application/octet-stream';
  res.writeHead(200, { 'Content-Type': type, 'Cache-Control': 'no-store', ...extra });
  fs.createReadStream(abs).pipe(res);
}

function sendText(res, status, type, body) {
  res.writeHead(status, { 'Content-Type': type, 'Cache-Control': 'no-store' });
  res.end(body);
}

function notFound(res, msg = 'Not found') {
  sendText(res, 404, 'text/plain; charset=utf-8', msg);
}

// ---- status probes -------------------------------------------------------

function probe(port) {
  return new Promise((resolve) => {
    // 'localhost', not 127.0.0.1: LikeC4 (Vite) binds IPv6 ::1 only on Windows.
    const req = http.get({ host: 'localhost', port, path: '/', timeout: 800 }, (res) => {
      res.resume();
      resolve(true);
    });
    req.on('timeout', () => {
      req.destroy();
      resolve(false);
    });
    req.on('error', () => resolve(false));
  });
}

async function statusPayload() {
  const [c4Live, mockLive] = await Promise.all([probe(C4_PORT), probe(MOCK_PORT)]);
  const gen = (f) => fs.existsSync(path.join(DOCS_VISUAL, f));
  return {
    at: new Date().toISOString(),
    c4: { live: c4Live, port: C4_PORT, built: fs.existsSync(path.join(C4_DIST, 'index.html')) },
    mock: { live: mockLive, port: MOCK_PORT },
    graph: { built: fs.existsSync(GRAPH_HTML) },
    generated: {
      erd: gen('erd.mmd'),
      depsWeb: gen('deps-web.mmd'),
      depsApi: gen('deps-api.mmd'),
      depsShared: gen('deps-shared.mmd'),
      traceability: gen('traceability.json'),
    },
    watching: [...watchers.keys()],
  };
}

// ---- generators and live reload -----------------------------------------

const clients = new Set();

function broadcast(payload) {
  const data = `event: reload\ndata: ${JSON.stringify(payload)}\n\n`;
  for (const res of clients) res.write(data);
}

const IGNORED_SEGMENTS = new Set([
  'node_modules',
  '.next',
  '.git',
  '.turbo',
  'dist',
  'build',
  'out',
  'coverage',
  '.venv',
  '__pycache__',
  '.pytest_cache',
  '.idea',
  '.vscode',
]);

// Maps a changed file (repo-relative, forward slashes) to the generators and tabs it affects.
function classify(relFile) {
  const parts = relFile.split('/');
  if (parts.some((p) => IGNORED_SEGMENTS.has(p)) || relFile.endsWith('.tmp')) return null;

  if (relFile.startsWith('architecture/')) return { gens: [], tabs: ['arch'] };
  if (relFile.startsWith('pre-dev/05-api-contracts/')) return { gens: [], tabs: ['api'] };
  if (relFile.startsWith('reports/junit/')) return { gens: ['traceability'], tabs: ['tests'] };

  if (relFile.startsWith('apps/') || relFile.startsWith('packages/')) {
    const gens = new Set();
    const tabs = new Set();
    if (/(^|\/)prisma\//.test(relFile) && relFile.endsWith('.prisma')) {
      gens.add('erd');
      tabs.add('erd');
    }
    if (/\.(m?[jt]sx?|c?js)$/.test(relFile)) {
      gens.add('deps');
      tabs.add('deps');
    }
    return gens.size || tabs.size ? { gens: [...gens], tabs: [...tabs] } : null;
  }
  return null;
}

const pending = { gens: new Set(), tabs: new Set() };
let debounceTimer = null;
let generating = false;

function schedule(gens, tabs) {
  for (const g of gens) pending.gens.add(g);
  for (const t of tabs) pending.tabs.add(t);
  clearTimeout(debounceTimer);
  debounceTimer = setTimeout(flush, DEBOUNCE_MS);
}

function runGenerator(name) {
  return new Promise((resolve) => {
    const child = spawn(process.execPath, [path.join(GEN_DIR, `${name}.mjs`)], {
      cwd: VISUAL_DIR,
      env: { ...process.env, DSFAV_ROOT: REPO },
    });
    const pipe = (stream) => {
      let buf = '';
      stream.on('data', (chunk) => {
        buf += chunk.toString();
        let i;
        while ((i = buf.indexOf('\n')) >= 0) {
          log(buf.slice(0, i));
          buf = buf.slice(i + 1);
        }
      });
      stream.on('end', () => buf && log(buf));
    };
    pipe(child.stdout);
    pipe(child.stderr);
    child.on('close', (code) => resolve(code));
    child.on('error', (err) => {
      log(`could not start ${name}: ${err.message}`);
      resolve(1);
    });
  });
}

async function flush() {
  if (generating) {
    debounceTimer = setTimeout(flush, DEBOUNCE_MS);
    return;
  }
  const gens = [...pending.gens];
  const tabs = [...pending.tabs];
  pending.gens.clear();
  pending.tabs.clear();
  if (gens.length === 0 && tabs.length === 0) return;

  generating = true;
  try {
    for (const g of gens) {
      log(`running generator: ${g}`);
      await runGenerator(g);
    }
  } finally {
    generating = false;
  }
  broadcast({ tabs, gens, at: new Date().toISOString() });
}

// fs.watch on a missing folder throws, so watch only folders that exist and re-check periodically.
const WATCH_ROOTS = ['apps', 'packages', 'architecture', 'pre-dev/05-api-contracts', 'reports/junit'];
const watchers = new Map();

function tryWatch(rel) {
  if (watchers.has(rel)) return;
  const abs = path.join(REPO, rel);
  try {
    if (!fs.statSync(abs).isDirectory()) return;
  } catch {
    return;
  }
  try {
    const w = fs.watch(abs, { recursive: true }, (_event, filename) => {
      if (!filename) return;
      const relFile = path.posix.join(rel, String(filename).replace(/\\/g, '/'));
      const hit = classify(relFile);
      if (hit) schedule(hit.gens, hit.tabs);
    });
    w.on('error', (err) => {
      log(`watch error on ${rel}: ${err.message}`);
      w.close();
      watchers.delete(rel);
    });
    watchers.set(rel, w);
    log(`watching ${rel}`);
  } catch (err) {
    log(`could not watch ${rel}: ${err.message}`);
  }
}

function refreshWatchers() {
  for (const rel of WATCH_ROOTS) tryWatch(rel);
}

// ---- routes --------------------------------------------------------------

function graphFallbackHtml() {
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Knowledge graph</title>
<style>body{font-family:system-ui,sans-serif;margin:0;padding:24px;background:#F3F6F8;color:#0F172A}@media (prefers-color-scheme:dark){body{background:#0B1220;color:#E2E8F0}}</style></head>
<body><p>No knowledge graph yet. Run <code>/graphify</code> in Claude Code to create <code>graphify-out/graph.html</code>, then reload this tab.</p></body></html>`;
}

async function handle(req, res) {
  const url = new URL(req.url, 'http://localhost');
  const pathname = url.pathname;

  if (req.method !== 'GET' && req.method !== 'HEAD') {
    return sendText(res, 405, 'text/plain; charset=utf-8', 'Method not allowed');
  }

  if (pathname === '/' || pathname === '/index.html') {
    return sendFile(res, path.join(PUBLIC_DIR, 'index.html'));
  }

  if (pathname === '/events') {
    res.writeHead(200, {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      Connection: 'keep-alive',
    });
    res.write('retry: 2000\n\n');
    clients.add(res);
    const ping = setInterval(() => res.write(': ping\n\n'), 25000);
    req.on('close', () => {
      clearInterval(ping);
      clients.delete(res);
    });
    return;
  }

  if (pathname === '/api/status') {
    return sendText(res, 200, 'application/json; charset=utf-8', JSON.stringify(await statusPayload(), null, 2));
  }

  if (pathname === '/openapi.yaml') {
    if (!fs.existsSync(OPENAPI)) return notFound(res, 'openapi.yaml not found');
    return sendFile(res, OPENAPI);
  }

  if (pathname.startsWith('/visual/')) {
    const abs = safeFile(DOCS_VISUAL, pathname.slice('/visual'.length) || '/');
    return abs ? sendFile(res, abs) : notFound(res, 'Not generated yet. Run pnpm visual:gen.');
  }

  if (pathname === '/graph') {
    if (fs.existsSync(GRAPH_HTML)) return sendFile(res, GRAPH_HTML);
    return sendText(res, 200, 'text/html; charset=utf-8', graphFallbackHtml());
  }

  if (pathname === '/c4' || pathname.startsWith('/c4/')) {
    const rel = pathname === '/c4' ? '/' : pathname.slice('/c4'.length);
    const abs = safeFile(C4_DIST, rel);
    if (abs) return sendFile(res, abs);
    if (fs.existsSync(path.join(C4_DIST, 'index.html'))) {
      return sendFile(res, path.join(C4_DIST, 'index.html')); // single-page app fallback
    }
    return notFound(res, 'Static C4 build not found. Run pnpm visual:c4:build.');
  }

  // The LikeC4 build uses root-absolute asset paths (/assets/..., /likec4-views.js), so serve them from dist too.
  const fromDist = safeFile(C4_DIST, pathname);
  if (fromDist && fromDist.startsWith(C4_DIST + path.sep)) return sendFile(res, fromDist);

  return notFound(res);
}

const server = http.createServer((req, res) => {
  handle(req, res).catch((err) => {
    log(`request error on ${req.url}: ${err.message}`);
    if (!res.headersSent) sendText(res, 500, 'text/plain; charset=utf-8', 'Server error');
    else res.end();
  });
});

server.on('error', (err) => {
  if (err.code === 'EADDRINUSE') {
    log(`port ${PORT} is already in use. Stop the other process or set VISUAL_HUB_PORT.`);
  } else {
    log(`server error: ${err.message}`);
  }
  process.exit(1);
});

let interval = null;

server.listen(PORT, '127.0.0.1', () => {
  log(`DSFAV Visual Control Room: http://localhost:${PORT}`);
  refreshWatchers();
  interval = setInterval(refreshWatchers, RECHECK_MS);
  // Fill in any output that is missing on first start.
  schedule(['erd', 'deps', 'traceability'], []);
});

function shutdown() {
  clearInterval(interval);
  clearTimeout(debounceTimer);
  for (const w of watchers.values()) w.close();
  for (const res of clients) res.end();
  server.close(() => process.exit(0));
  setTimeout(() => process.exit(0), 1000).unref();
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
