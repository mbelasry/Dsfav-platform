// Renders docs/academic/*.md to PDFs: one per work package (compact opener) and one formal full dossier
// (cover, table of contents with real page numbers, parts, chapter openers, bookmarks, appendix).
// Uses the installed Edge through Playwright from the e2e workspace and pypdf through uv, so no new dependency.
// Markdown and Mermaid load from a pinned CDN at render time (needs network).
// Run: pnpm academic
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { spawnSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const SRC = path.join(ROOT, 'docs', 'academic');
const OUT = path.join(SRC, 'pdf');
const TOOLS = path.join(ROOT, 'tools', 'academic');
const { chromium } = createRequire(path.join(ROOT, 'e2e', 'package.json'))('@playwright/test');

// CDN_HOST can point to another jsDelivr mirror (gcore.jsdelivr.net, fastly.jsdelivr.net) when the default one is slow or blocked.
const CDN = process.env.CDN_HOST ?? 'cdn.jsdelivr.net';
const MARKED = `https://${CDN}/npm/marked@15.0.12/lib/marked.umd.js`;
const MERMAID = `https://${CDN}/npm/mermaid@12.2.0/dist/mermaid.esm.min.mjs`;
const FONT = pathToFileURL(path.join(TOOLS, 'fonts', 'InterVariable.woff2')).href;

const SUPERVISOR = 'Pr. ZAZ';
const DATE_LONG = '10 novembre 2026';
const DISCLAIMER = 'Aide à la décision uniquement : la décision d’un examen écho-Doppler reste médicale.';

// Parts of the full dossier: chapters keep their LT number, parts only group them.
const PARTS = [
  { id: 'p1', roman: '1', title: 'Cadrage, méthode et outils', from: 1, to: 8, blurb: 'Le besoin, l’environnement d’ingénierie, l’architecture et la démarche de test.' },
  { id: 'p2', roman: '2', title: 'Réalisation du système', from: 9, to: 14, blurb: 'Contrat d’API, traitement du signal, cœur du backend, application web, banc de formation et démonstration.' },
  { id: 'p3', roman: '3', title: 'Interfaces, sécurité, IA et matériel', from: 15, to: 19, blurb: 'Interfaces médicales, droits et authentification, IA explicable, protocole appareil et étude sur banc.' },
  { id: 'p4', roman: '4', title: 'Reprise des écrans et synthèse', from: 20, to: 99, blurb: 'Intégration, limites, refonte des écrans par les compétences de conception.' },
];

function frontMatter(md) {
  const m = md.match(/^---\n([\s\S]*?)\n---\n/);
  if (!m) return { meta: {}, body: md };
  const meta = Object.fromEntries(m[1].split('\n').map((l) => l.split(/:\s*(.*)/s).slice(0, 2)).filter(([k]) => k));
  return { meta, body: md.slice(m[0].length) };
}

const esc = (s = '') => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const chNum = (meta, file) => (/^LT-(\d+)/.exec(meta.lot ?? '') ?? /^LT-(\d+)/.exec(file) ?? [])[1];

/** The body repeats the title as its first H1 (the opener shows it), and the generated contents replace the hand-made table. */
function cleanBody(body, file) {
  let out = body.replace(/^\s*# [^\n]*\n/, '');
  if (file.startsWith('00')) {
    out = out.replace(/## Lots de travail[\s\S]*?(?=\n## )/, '');
    out = out.replace(/## Supports de présentation[\s\S]*?(?=\n## )/, '');
  }
  return out;
}

const marker = (id) => `<span class="mk">§§${id}§§</span>`;

const CSS = `
@font-face { font-family: 'InterLocal'; src: url('${FONT}') format('woff2'); font-weight: 100 900; }
@page { size: A4; margin: 24mm 20mm 22mm 20mm; }
:root { --ink:#16192C; --ink2:#454A5E; --muted:#6E7388; --line:#E3E5EC; --accent:#2B7A6F; --accent-ink:#1E5A51; --tint:#EAF3F1; --navy:#141B34; --wash:#F5F6FA; }
* { box-sizing: border-box; }
html { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
body { margin: 0; font-family: 'Cambria', 'Georgia', serif; color: var(--ink); font-size: 10.6pt; line-height: 1.58; font-feature-settings: 'liga', 'kern'; }
h1, h2, h3, h4, .sans, th, .mono-label { font-family: 'InterLocal', 'Segoe UI', Arial, sans-serif; }
.mk { font-size: 1px; color: transparent; text-transform: none; letter-spacing: 0; }

/* body copy */
article h2 { font-size: 14pt; font-weight: 650; letter-spacing: -0.01em; margin: 9mm 0 3mm; padding-top: 4mm; border-top: 1px solid var(--line); break-after: avoid; color: var(--ink); }
article > h2:first-child { margin-top: 0; padding-top: 0; border-top: 0; }
article h3 { font-size: 11.2pt; font-weight: 650; margin: 6mm 0 2mm; break-after: avoid; color: var(--accent-ink); }
article p, article li { text-align: justify; hyphens: auto; orphans: 3; widows: 3; }
article p { margin: 0 0 3mm; }
article ul, article ol { padding-left: 6mm; margin: 0 0 3.5mm; }
article li { margin-bottom: 1.2mm; }
article strong { font-weight: 700; }
article a { color: inherit; text-decoration: none; border-bottom: 0.4pt solid var(--muted); }
code { font-family: 'Cascadia Mono', Consolas, monospace; font-size: 8.6pt; background: var(--wash); padding: 0.1mm 1mm; border-radius: 1mm; overflow-wrap: anywhere; }
pre { background: var(--wash); border: 0.4pt solid var(--line); padding: 3mm; border-radius: 2mm; white-space: pre-wrap; font-size: 8.3pt; break-inside: avoid; }
pre code { background: none; padding: 0; }
blockquote { margin: 4mm 0; padding: 3mm 5mm; background: var(--tint); border-radius: 2mm; color: var(--accent-ink); }
blockquote p { margin: 0; text-align: left; }
img { max-width: 100%; border: 0.4pt solid var(--line); border-radius: 2mm; margin: 2mm 0 4mm; break-inside: avoid; display: block; }
.mermaid { text-align: center; margin: 4mm 0 5mm; break-inside: avoid; }
.mermaid, .mermaid * { hyphens: none; text-align: center; }

/* tables: compact header, never break a row, first column kept on one line when short */
table { width: 100%; border-collapse: collapse; margin: 3mm 0 5mm; font-size: 9pt; line-height: 1.4; }
thead { display: table-header-group; }
tr { break-inside: avoid; }
th { background: var(--wash); text-align: left; font-weight: 600; font-size: 7.8pt; letter-spacing: .04em; text-transform: uppercase; color: var(--ink2); }
th, td { border-bottom: 0.4pt solid var(--line); padding: 1.8mm 2.4mm; vertical-align: top; text-align: left; hyphens: manual; }
th { border-top: 0.4pt solid var(--ink2); border-bottom: 0.4pt solid var(--ink2); }
td:first-child { font-weight: 550; }
td p { margin: 0; text-align: left; }
table.keep { break-inside: avoid; }

/* cover */
.cover { height: 252mm; display: flex; flex-direction: column; position: relative; }
.cover .top { display: flex; align-items: center; gap: 4mm; font-family: 'InterLocal', sans-serif; font-weight: 650; font-size: 15pt; letter-spacing: -0.01em; }
.cover .top small { margin-left: auto; font-weight: 500; font-size: 8.5pt; color: var(--muted); letter-spacing: .08em; text-transform: uppercase; }
.cover .art { margin: 20mm -4mm 0; }
.cover .art svg { width: 100%; height: auto; display: block; }
.cover .t1 { margin-top: 18mm; font-family: 'InterLocal', sans-serif; font-size: 42pt; line-height: 1.04; font-weight: 600; letter-spacing: -0.035em; }
.cover .t2 { margin-top: 5mm; font-family: 'InterLocal', sans-serif; font-size: 15pt; line-height: 1.35; font-weight: 400; color: var(--ink2); max-width: 140mm; }
.cover dl { margin: auto 0 0; display: grid; grid-template-columns: 32mm 1fr; gap: 2.2mm 4mm; font-family: 'InterLocal', sans-serif; font-size: 10pt; padding-top: 6mm; padding-bottom: 30mm; border-top: 0.6pt solid var(--ink); }
.cover dt { color: var(--muted); } .cover dd { margin: 0; font-weight: 550; }
.cover .band { position: absolute; left: -20mm; right: -20mm; bottom: -22mm; background: var(--navy); color: #F4F5F9; padding: 8mm 20mm; font-family: 'InterLocal', sans-serif; font-size: 10.5pt; line-height: 1.45; }

/* single-report cover strip (individual PDFs) and chapter opener */
.opener { padding-bottom: 5mm; margin-bottom: 5mm; border-bottom: 0.8pt solid var(--ink); break-after: avoid; break-inside: avoid; }
.opener * { break-after: avoid; break-inside: avoid; }
.chapter { break-inside: auto; }
.opener .num { font-family: 'InterLocal', sans-serif; font-weight: 600; font-size: 8.5pt; letter-spacing: .14em; text-transform: uppercase; color: var(--accent); }
.opener h1 { font-size: 23pt; line-height: 1.12; font-weight: 600; letter-spacing: -0.025em; margin: 2.5mm 0 4mm; color: var(--ink); }
.opener .chips { display: flex; flex-wrap: wrap; gap: 2mm; font-family: 'InterLocal', sans-serif; font-size: 8.5pt; }
.opener .chips span { background: var(--wash); border-radius: 99px; padding: 0.9mm 3mm; color: var(--ink2); }
.opener .chips span.ok { background: var(--tint); color: var(--accent-ink); }
.chapter { margin-top: 16mm; }
.chapter.first { margin-top: 0; }
.toc + .chapter { break-before: page; margin-top: 0; }

/* part divider: a compact block in the flow, followed directly by its first chapter */
.part { margin-top: 16mm; padding: 6mm 0 5mm; border-top: 1.4pt solid var(--ink); break-inside: avoid; break-after: avoid; }
.part .head { display: flex; align-items: baseline; gap: 6mm; }
.part .plabel { font-family: 'InterLocal', sans-serif; font-size: 8.5pt; font-weight: 600; letter-spacing: .16em; text-transform: uppercase; color: var(--accent); }
.part .roman { font-family: 'InterLocal', sans-serif; font-size: 40pt; font-weight: 300; color: var(--accent); line-height: 1; letter-spacing: -0.04em; }
.part h1 { font-size: 22pt; line-height: 1.1; font-weight: 600; letter-spacing: -0.03em; margin: 0; }
.part p { font-family: 'InterLocal', sans-serif; font-size: 9.5pt; color: var(--ink2); line-height: 1.5; margin: 2mm 0 0; max-width: 140mm; }
.part ol { display: none; }

/* table of contents */
.toc { break-before: page; break-after: page; }
.toc h1 { font-size: 24pt; font-weight: 600; letter-spacing: -0.03em; margin: 0 0 4mm; }
.toc .grp { margin-top: 4.5mm; break-after: avoid; font-family: 'InterLocal', sans-serif; font-size: 8.5pt; font-weight: 600; letter-spacing: .12em; text-transform: uppercase; color: var(--accent); padding-bottom: 1.5mm; border-bottom: 0.6pt solid var(--ink); }
.toc .row { display: flex; align-items: baseline; gap: 3mm; padding: 1.15mm 0; break-inside: avoid; border-bottom: 0.4pt solid var(--line); font-family: 'InterLocal', sans-serif; font-size: 9.6pt; }
.toc .row .no { color: var(--muted); width: 13mm; flex: none; font-variant-numeric: tabular-nums; }
.toc .row .ttl { flex: 1; }
.toc .row .st { color: var(--muted); font-size: 8pt; }
.toc .row .pg { width: 9mm; text-align: right; font-variant-numeric: tabular-nums; color: var(--ink2); }
`;

const ARM = `<svg viewBox="0 0 560 190" role="img" aria-label="Schéma d’une fistule artério-veineuse avec le site du capteur">
<g transform="translate(540,0) scale(-1,1)">
<path d="M14 38 C14 30 24 26 44 26 L200 34 C226 36 240 40 260 42 L318 44 L468 57 C498 59 508 70 508 80 C508 92 498 100 468 102 L318 110 L260 114 C240 116 226 120 200 122 L44 128 C24 128 14 124 14 114 Z" fill="#F5F6FA" stroke="#D5DAE6" stroke-width="2" stroke-linejoin="round"/>
<path d="M206 38 C214 62 214 92 206 118" fill="none" stroke="#D5DAE6" stroke-width="1.5" stroke-linecap="round"/>
<path d="M22 96 C80 96 150 94 208 90 C250 92 300 96 340 96" fill="none" stroke="#E5484D" stroke-width="5" stroke-linecap="round" opacity="0.8"/>
<path d="M212 86 C190 66 150 58 100 56 C70 55 44 53 24 52" fill="none" stroke="#3CC4E4" stroke-width="7" stroke-linecap="round" opacity="0.9"/>
<ellipse cx="150" cy="66" rx="56" ry="20" fill="#F4C752" opacity="0.28"/>
<circle cx="212" cy="88" r="11" fill="#FDF6DF" stroke="#F4C752" stroke-width="3"/><circle cx="212" cy="88" r="4" fill="#B27A00"/>
<circle cx="148" cy="62" r="13" fill="none" stroke="#2B7A6F" stroke-width="3.5"/><circle cx="148" cy="62" r="3" fill="#2B7A6F"/>
</g></svg>`;
const RING = `<svg width="26" height="26" viewBox="-40 -40 80 80" aria-hidden="true"><circle r="30" fill="none" stroke="#2B7A6F" stroke-width="8"/><circle r="7" fill="#2B7A6F"/></svg>`;

function fullCover(total) {
  return `<section class="cover">
  <div class="top">${RING}<span>DSFAV</span><small>Dossier technique</small></div>
  <div class="art">${ARM}</div>
  <div class="t1">Dossier technique</div>
  <div class="t2">Dispositif de suivi de la fistule artério-veineuse : mesurer et documenter le thrill, sans comprimer la fistule</div>
  <dl>
    <dt>Encadrement</dt><dd>${SUPERVISOR}</dd>
    <dt>Version</dt><dd>${DATE_LONG}</dd>
    <dt>Contenu</dt><dd>${total} lots de travail, une annexe sur les preuves</dd>
    <dt>Nature</dt><dd>Prototype sur appareil virtuel, données synthétiques</dd>
  </dl>
  <div class="band">${esc(DISCLAIMER)}</div>
</section>`;
}

function opener(meta, file, id) {
  const n = chNum(meta, file);
  const isFront = file.startsWith('00');
  const label = isFront ? 'Avant-propos' : n ? `Lot de travail ${Number(n)}` : 'Annexe';
  const done = /termin/i.test(meta.statut ?? '');
  const chips = isFront ? '' : [
    meta.jalon ? `<span>Jalon ${esc(meta.jalon)}</span>` : '',
    meta.statut ? `<span class="${done ? 'ok' : ''}">${esc(meta.statut)}</span>` : '',
    meta.date ? `<span>${esc(meta.date)}</span>` : '',
  ].join('');
  return `<header class="opener"><div class="num">${esc(label)}${marker(id)}</div><h1>${esc(isFront ? 'Lire ce dossier' : (meta.titre ?? meta.title ?? ''))}</h1>${chips ? `<div class="chips">${chips}</div>` : ''}</header>`;
}

function chapterHtml(item, first, id) {
  return `<section class="chapter${first ? ' first' : ''}" id="${id}">${opener(item.meta, item.file, id)}<article data-i="${item.index}"></article></section>`;
}

function tocHtml(entries, pages) {
  const rows = [];
  let lastPart = null;
  for (const e of entries) {
    if (e.part && e.part !== lastPart) {
      rows.push(`<div class="grp">Partie ${esc(e.part.roman)} · ${esc(e.part.title)}</div>`);
      lastPart = e.part;
    }
    rows.push(`<div class="row"><span class="no">${esc(e.no)}</span><span class="ttl">${esc(e.title)} <span class="st">${esc(e.status ?? '')}</span></span><span class="pg">${pages[e.id] ?? '00'}</span></div>`);
  }
  return `<section class="toc"><h1>Table des matières</h1>${rows.join('\n')}</section>`;
}

function htmlPage(inner, docs) {
  return `<!doctype html><html lang="fr"><head><meta charset="utf-8"><title>DSFAV · Dossier technique</title><style>${CSS}</style>
<script src="${MARKED}"></script></head><body>
${inner}
<script type="module">
const docs = ${JSON.stringify(docs)};
document.querySelectorAll('article').forEach((el) => { el.innerHTML = marked.parse(docs[+el.dataset.i]); });
document.querySelectorAll('table').forEach((t) => { if (t.rows.length <= 12) t.classList.add('keep'); });
document.querySelectorAll('article a[href$=".md"], article a[href*=".md#"]').forEach((a) => { a.removeAttribute('href'); });
document.querySelectorAll('code.language-mermaid').forEach((c) => { const d = document.createElement('div'); d.className = 'mermaid'; d.textContent = c.textContent; c.parentElement.replaceWith(d); });
try { const { default: mermaid } = await import('${MERMAID}'); mermaid.initialize({ startOnLoad: false, theme: 'base', themeVariables: { fontFamily: 'Segoe UI, Arial, sans-serif', primaryColor: '#EAF3F1', primaryBorderColor: '#2B7A6F', primaryTextColor: '#16192C', lineColor: '#6E7388', secondaryColor: '#F5F6FA', tertiaryColor: '#FFFFFF' } }); await mermaid.run(); } catch (e) { console.error('mermaid', e); }
await Promise.all([...document.images].map((im) => im.complete ? 0 : new Promise((r) => { im.onload = im.onerror = r; })));
window.__ready = true;
</script></body></html>`;
}

const footer = (left) => `<div style="font-size:7.5px;width:100%;padding:0 20mm;color:#6E7388;display:flex;justify-content:space-between;font-family:Segoe UI,Arial"><span>${left}</span><span class="pageNumber"></span></div>`;

async function printPdf(browser, html, outFile, { footerLeft = null, bookmarks = false } = {}) {
  const tmp = path.join(SRC, `.render-${path.basename(outFile, '.pdf')}.html`);
  fs.writeFileSync(tmp, html, 'utf8');
  const p = await browser.newPage();
  const errors = [];
  p.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  await p.goto(pathToFileURL(tmp).href, { timeout: 90000 });
  await p.waitForFunction('window.__ready === true', null, { timeout: 90000 });
  await p.pdf({
    path: outFile, format: 'A4', printBackground: true, tagged: true, outline: bookmarks,
    displayHeaderFooter: footerLeft !== null, headerTemplate: '<div></div>', footerTemplate: footerLeft !== null ? footer(footerLeft) : '<div></div>',
    margin: footerLeft === null ? { top: '24mm', bottom: '22mm', left: '20mm', right: '20mm' } : { top: '24mm', bottom: '22mm', left: '20mm', right: '20mm' },
  });
  await p.close();
  fs.rmSync(tmp, { force: true });
  if (errors.length) console.log(`  (console errors: ${errors.length}: ${errors[0].slice(0, 120)})`);
}

const uv = (args) => {
  const r = spawnSync('uv', ['run', '--with', 'pypdf', 'python', path.join(TOOLS, 'pdftools.py'), ...args], { encoding: 'utf8', shell: true });
  if (r.status !== 0) throw new Error(`pdftools ${args[0]} failed: ${r.stderr || r.stdout}`);
  return r.stdout;
};

// ---- load sources
const files = fs.readdirSync(SRC).filter((f) => /^(00|LT-\d+).*\.md$/.test(f)).sort();
const parsed = files.map((f, index) => ({ file: f, index, ...frontMatter(fs.readFileSync(path.join(SRC, f), 'utf8')) }));
const proof = (() => {
  const f = 'ce-qui-est-prouve.md';
  const raw = fs.readFileSync(path.join(SRC, f), 'utf8');
  const title = (/^# (.*)$/m.exec(raw) ?? [])[1] ?? 'Ce qui est prouvé, et ce qui ne l’est pas';
  return { file: f, index: parsed.length, meta: { lot: 'ANNEXE', titre: title, statut: 'à jour', date: '2026-11-10' }, body: raw };
})();
const allBodies = [...parsed.map((p) => cleanBody(p.body, p.file)), cleanBody(proof.body, proof.file)];

fs.mkdirSync(OUT, { recursive: true });
const browser = await chromium.launch({ channel: 'msedge' });

// ---- one PDF per work package: compact opener, same typography
for (const item of parsed) {
  const out = path.join(OUT, item.file.replace(/\.md$/, '.pdf'));
  const html = htmlPage(`<main>${chapterHtml(item, true, `c${item.index}`)}</main>`, allBodies);
  await printPdf(browser, html, out, { footerLeft: `DSFAV · ${esc(item.meta.lot ?? '')} · ${esc(item.meta.titre ?? '')}`.slice(0, 120) });
  console.log(path.basename(out));
}

// ---- the full dossier
const front = parsed.find((p) => p.file.startsWith('00'));
const chapters = parsed.filter((p) => !p.file.startsWith('00'));
const entries = [];
if (front) entries.push({ id: 'front', no: '', title: 'Avant-propos, lecture du dossier et glossaire', part: null });
for (const part of PARTS) {
  const inPart = chapters.filter((c) => { const n = Number(chNum(c.meta, c.file)); return n >= part.from && n <= part.to; });
  for (const c of inPart) entries.push({ id: `c${c.index}`, no: c.meta.lot, title: c.meta.titre, status: c.meta.statut, part });
}
entries.push({ id: 'annex', no: 'Annexe', title: proof.meta.titre, part: null });

function bodyInner(pages) {
  const out = [tocHtml(entries, pages)];
  if (front) out.push(chapterHtml(front, true, 'front').replace('class="chapter first"', 'class="chapter"'));
  for (const part of PARTS) {
    const inPart = chapters.filter((c) => { const n = Number(chNum(c.meta, c.file)); return n >= part.from && n <= part.to; });
    if (!inPart.length) continue;
    out.push(`<section class="part" id="${part.id}"><div class="head"><div class="plabel">Partie</div><div class="roman">${part.roman}${marker(part.id)}</div><h1>${esc(part.title)}</h1></div><p>${esc(part.blurb)}</p><ol>${inPart.map((c) => `<li><b>${esc(c.meta.lot)}</b><span>${esc(c.meta.titre)}</span></li>`).join('')}</ol></section>`);
    inPart.forEach((c) => out.push(chapterHtml(c, false, `c${c.index}`)));
  }
  out.push(chapterHtml(proof, false, 'annex'));
  return out.join('\n');
}

const bodyPdf = path.join(OUT, '.body.pdf');
const coverPdf = path.join(OUT, '.cover.pdf');
// pass 1: placeholder numbers (same width) to measure where each chapter starts, pass 2: real numbers
await printPdf(browser, htmlPage(bodyInner({}), allBodies), bodyPdf, { footerLeft: 'DSFAV · Dossier technique', bookmarks: true });
const map = JSON.parse(uv(['pagemap', bodyPdf]));
const pages = Object.fromEntries(entries.map((e) => [e.id, String(map[e.id] ?? '').padStart(2, '0') || '00']));
await printPdf(browser, htmlPage(bodyInner(pages), allBodies), bodyPdf, { footerLeft: 'DSFAV · Dossier technique', bookmarks: true });
const map2 = JSON.parse(uv(['pagemap', bodyPdf]));
const drift = entries.filter((e) => String(map2[e.id]).padStart(2, '0') !== pages[e.id]).map((e) => e.id);
if (drift.length) console.log(`  (page numbers moved between passes for: ${drift.join(', ')})`);
await printPdf(browser, htmlPage(`<main>${fullCover(chapters.length)}</main>`, []), coverPdf);
uv(['merge', coverPdf, bodyPdf, path.join(OUT, 'DSFAV-dossier-technique-complet.pdf')]);
fs.rmSync(bodyPdf, { force: true });
fs.rmSync(coverPdf, { force: true });
await browser.close();
console.log(`\n${parsed.length + 1} PDFs -> ${OUT}`);
