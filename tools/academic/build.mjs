// Renders docs/academic/*.md to A4 PDFs (one per work package + one full dossier) with a cover page,
// page numbers and Mermaid diagrams. Uses the installed Edge through Playwright from the e2e workspace,
// so no new dependency. Markdown and Mermaid are loaded from a pinned CDN at render time (needs network).
// Run: pnpm academic
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const SRC = path.join(ROOT, 'docs', 'academic');
const OUT = path.join(SRC, 'pdf');
const { chromium } = createRequire(path.join(ROOT, 'e2e', 'package.json'))('@playwright/test');

const MARKED = 'https://cdn.jsdelivr.net/npm/marked@15.0.12/lib/marked.umd.js';
const MERMAID = 'https://cdn.jsdelivr.net/npm/mermaid@12.2.0/dist/mermaid.esm.min.mjs';

function frontMatter(md) {
  const m = md.match(/^---\n([\s\S]*?)\n---\n/);
  if (!m) return { meta: {}, body: md };
  const meta = Object.fromEntries(m[1].split('\n').map((l) => l.split(/:\s*(.*)/s).slice(0, 2)).filter(([k]) => k));
  return { meta, body: md.slice(m[0].length) };
}

const esc = (s = '') => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

function cover(meta) {
  return `<section class="cover">
  <div class="kicker">Projet DSFAV · Dossier technique</div>
  <div class="lot">${esc(meta.lot)}</div>
  <h1 class="ctitle">${esc(meta.titre)}</h1>
  <dl><dt>Jalon</dt><dd>${esc(meta.jalon)}</dd><dt>Statut</dt><dd>${esc(meta.statut)}</dd><dt>Date</dt><dd>${esc(meta.date)}</dd><dt>Encadrement</dt><dd>Pr. S. EL MOUMNI</dd></dl>
  <p class="disc">Aide à la décision uniquement : la décision d’un examen écho-Doppler reste médicale.</p>
</section>`;
}

const CSS = `
@page { size: A4; margin: 22mm 20mm 20mm 20mm; }
:root { --ink:#16192C; --muted:#5B6075; --line:#E3E5EC; --accent:#2B7A6F; --tint:#E6F2EF; }
* { box-sizing: border-box; }
body { font-family: 'Cambria', 'Georgia', serif; color: var(--ink); font-size: 11pt; line-height: 1.55; }
h1, h2, h3, .kicker, .lot, dl, th { font-family: 'Segoe UI', 'Manrope', Arial, sans-serif; }
h1 { font-size: 20pt; margin: 0 0 6mm; color: var(--accent); }
h2 { font-size: 13.5pt; margin: 8mm 0 3mm; padding-bottom: 1.5mm; border-bottom: 1px solid var(--line); break-after: avoid; }
h3 { font-size: 11.5pt; break-after: avoid; }
p, li { text-align: justify; hyphens: auto; }
table { width: 100%; border-collapse: collapse; margin: 3mm 0 5mm; font-size: 9.5pt; break-inside: avoid; }
th { background: var(--tint); text-align: left; font-weight: 600; }
th, td { border: 1px solid var(--line); padding: 1.6mm 2.2mm; vertical-align: top; }
code { font-family: 'Cascadia Mono', Consolas, monospace; font-size: 8.8pt; background: #F3F4F7; padding: 0 1mm; border-radius: 1mm; }
pre { background: #F6F7F9; padding: 3mm; border-radius: 2mm; overflow: hidden; white-space: pre-wrap; font-size: 8.5pt; }
blockquote { margin: 4mm 0; padding: 2mm 4mm; border-left: 3px solid var(--accent); background: var(--tint); }
img { max-width: 100%; border: 1px solid var(--line); border-radius: 2mm; margin: 2mm 0; break-inside: avoid; }
.mermaid { text-align: center; margin: 4mm 0; break-inside: avoid; }
.mermaid p, .mermaid span, .mermaid div { text-align: center; hyphens: none; }
.cover { height: 245mm; display: flex; flex-direction: column; justify-content: center; break-after: page; }
.kicker { color: var(--muted); letter-spacing: .08em; text-transform: uppercase; font-size: 10pt; }
.lot { font-size: 40pt; font-weight: 700; color: var(--accent); margin-top: 8mm; }
.ctitle { font-size: 26pt; color: var(--ink); margin: 2mm 0 12mm; }
dl { display: grid; grid-template-columns: 35mm 1fr; gap: 2mm 4mm; font-size: 11pt; }
dt { color: var(--muted); } dd { margin: 0; }
.disc { margin-top: auto; font-size: 9.5pt; color: var(--muted); border-top: 1px solid var(--line); padding-top: 3mm; }
.doc { break-before: page; }
`;

function page(sections) {
  // Markdown bodies are embedded as JSON and converted in the page, then Mermaid renders, then __ready.
  return `<!doctype html><html lang="fr"><head><meta charset="utf-8"><title>DSFAV</title><style>${CSS}</style>
<script src="${MARKED}"></script></head><body>
${sections.map((s, i) => `${cover(s.meta)}<article class="${i ? 'doc' : ''}" data-i="${i}"></article>`).join('\n')}
<script type="module">
const docs = ${JSON.stringify(sections.map((s) => s.body))};
document.querySelectorAll('article').forEach((el) => { el.innerHTML = marked.parse(docs[+el.dataset.i]); });
document.querySelectorAll('code.language-mermaid').forEach((c) => { const d = document.createElement('div'); d.className = 'mermaid'; d.textContent = c.textContent; c.parentElement.replaceWith(d); });
try { const { default: mermaid } = await import('${MERMAID}'); mermaid.initialize({ startOnLoad: false, theme: 'neutral' }); await mermaid.run(); } catch (e) { console.error('mermaid', e); }
await Promise.all([...document.images].map((im) => im.complete ? 0 : new Promise((r) => { im.onload = im.onerror = r; })));
window.__ready = true;
</script></body></html>`;
}

const files = fs.readdirSync(SRC).filter((f) => /^(00|LT-\d+).*\.md$/.test(f)).sort();
const parsed = files.map((f) => ({ file: f, ...frontMatter(fs.readFileSync(path.join(SRC, f), 'utf8')) }));
fs.mkdirSync(OUT, { recursive: true });

const browser = await chromium.launch({ channel: 'msedge' });
const pdfOpts = {
  format: 'A4', printBackground: true, displayHeaderFooter: true,
  headerTemplate: '<div></div>',
  footerTemplate: '<div style="font-size:8px;width:100%;padding:0 20mm;color:#8A8FA3;display:flex;justify-content:space-between;font-family:Segoe UI,Arial"><span>DSFAV · Dossier technique</span><span><span class="pageNumber"></span> / <span class="totalPages"></span></span></div>',
  margin: { top: '22mm', bottom: '20mm', left: '20mm', right: '20mm' },
};

async function render(sections, outName) {
  // The HTML sits next to the .md files so relative image paths resolve; removed after printing.
  const tmp = path.join(SRC, `.render-${outName}.html`);
  fs.writeFileSync(tmp, page(sections), 'utf8');
  const p = await browser.newPage();
  const errors = [];
  p.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  await p.goto(pathToFileURL(tmp).href);
  await p.waitForFunction('window.__ready === true', null, { timeout: 60000 });
  await p.pdf({ ...pdfOpts, path: path.join(OUT, `${outName}.pdf`) });
  await p.close();
  fs.rmSync(tmp, { force: true });
  console.log(`${outName}.pdf${errors.length ? `  (console errors: ${errors.length}: ${errors[0].slice(0, 120)})` : ''}`);
}

for (const s of parsed) await render([s], s.file.replace(/\.md$/, ''));
await render(parsed, 'DSFAV-dossier-technique-complet');
await browser.close();
console.log(`\n${parsed.length + 1} PDFs -> ${OUT}`);
