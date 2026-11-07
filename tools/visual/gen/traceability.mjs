// JUnit reports -> docs/visual/traceability.json.
// Reads tools/visual/traceability.json (the rows) and every reports/junit/*.xml.
// A test counts toward a row when its name contains "[<row id>]".
// Row status: FAIL if any matched test failed or errored; PASS if every matched test passed;
// MISSING otherwise (no matched tests, or only skipped ones).
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { XMLParser } from 'fast-xml-parser';
import { REPO, VISUAL_DIR, DOCS_VISUAL, log, writeFileAtomic } from './common.mjs';

const NAME = 'traceability';
const CONFIG = path.join(VISUAL_DIR, 'traceability.json');
const JUNIT_DIR = path.join(REPO, 'reports', 'junit');
const OUT = path.join(DOCS_VISUAL, 'traceability.json');

const parser = new XMLParser({
  ignoreAttributes: false,
  attributeNamePrefix: '@_',
  isArray: (name) => name === 'testsuite' || name === 'testcase',
});

const has = (obj, key) => Object.prototype.hasOwnProperty.call(obj, key);

// Walks <testsuites> / <testsuite> (nested allowed) and returns every <testcase>.
export function collectCases(node, file, acc = []) {
  if (!node || typeof node !== 'object') return acc;
  for (const tc of node.testcase || []) {
    let result = 'passed';
    if (has(tc, 'failure') || has(tc, 'error')) result = 'failed';
    else if (has(tc, 'skipped')) result = 'skipped';
    acc.push({
      name: `${tc['@_classname'] ? `${tc['@_classname']} ` : ''}${tc['@_name'] || ''}`.trim(),
      file,
      result,
    });
  }
  for (const suite of node.testsuite || []) collectCases(suite, file, acc);
  return acc;
}

export function readJunit(dir) {
  if (!fs.existsSync(dir)) return { files: [], cases: [] };
  const files = fs.readdirSync(dir).filter((f) => f.toLowerCase().endsWith('.xml')).sort();
  const cases = [];
  for (const f of files) {
    try {
      const doc = parser.parse(fs.readFileSync(path.join(dir, f), 'utf8'));
      const roots = [doc.testsuites, doc.testsuite].filter(Boolean);
      for (const root of roots) collectCases(root, f, cases);
    } catch (err) {
      log(NAME, `warning: could not parse reports/junit/${f}: ${err.message}`);
    }
  }
  return { files, cases };
}

export function buildRows(config, cases) {
  const rows = config.rows.map((row) => {
    // A case counts when its name carries the tag as "[UC7]" (TypeScript tests) or as a whole token in
    // snake_case ("test_g3_uc4_burst", pytest function names cannot contain brackets). Matching on whole
    // tokens keeps uc1 from matching uc10.
    const token = new RegExp(`(^|_)${row.id.toLowerCase().replace(/[^a-z0-9]+/g, '_')}(_|$)`);
    const matched = cases.filter((c) => token.test(c.name.toLowerCase().replace(/[^a-z0-9]+/g, '_')));
    const passed = matched.filter((c) => c.result === 'passed').length;
    const failed = matched.filter((c) => c.result === 'failed').length;
    const skipped = matched.filter((c) => c.result === 'skipped').length;
    let status = 'MISSING';
    if (failed > 0) status = 'FAIL';
    else if (matched.length > 0 && passed === matched.length) status = 'PASS';
    return {
      id: row.id,
      kind: row.kind,
      title: row.title,
      level: row.level,
      milestone: row.milestone,
      provenBy: row.provenBy,
      ...(row.linkedTo ? { linkedTo: row.linkedTo } : {}),
      status,
      passed,
      failed,
      skipped,
      tests: matched,
    };
  });

  // Show golden tests on the use case they prove.
  for (const row of rows) {
    if (row.kind === 'use-case') {
      row.goldenTests = rows
        .filter((g) => g.kind === 'golden' && (g.linkedTo || []).includes(row.id))
        .map((g) => g.id);
    }
  }
  return rows;
}

export function totalsOf(rows, cases) {
  const count = (s) => rows.filter((r) => r.status === s).length;
  return {
    rows: rows.length,
    PASS: count('PASS'),
    FAIL: count('FAIL'),
    MISSING: count('MISSING'),
    testcases: {
      total: cases.length,
      passed: cases.filter((c) => c.result === 'passed').length,
      failed: cases.filter((c) => c.result === 'failed').length,
      skipped: cases.filter((c) => c.result === 'skipped').length,
      untagged: cases.filter((c) => !/\[[A-Z0-9-]+\]/.test(c.name)).length,
    },
  };
}

export function main() {
  if (!fs.existsSync(CONFIG)) {
    log(NAME, 'skip: tools/visual/traceability.json not found');
    return;
  }
  const config = JSON.parse(fs.readFileSync(CONFIG, 'utf8'));
  const { files, cases } = readJunit(JUNIT_DIR);
  if (files.length === 0) {
    log(NAME, 'no reports/junit/*.xml yet: every row is MISSING until tests write JUnit output');
  }
  const rows = buildRows(config, cases);
  const out = {
    generatedAt: new Date().toISOString(),
    junitFiles: files.map((f) => `reports/junit/${f}`),
    totals: totalsOf(rows, cases),
    rows,
  };
  writeFileAtomic(OUT, JSON.stringify(out, null, 2) + '\n');
  const t = out.totals;
  log(NAME, `wrote docs/visual/traceability.json: PASS ${t.PASS}, FAIL ${t.FAIL}, MISSING ${t.MISSING} (of ${t.rows} rows), ${t.testcases.total} testcases from ${files.length} file(s)`);
}

const isMain = process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href;
if (isMain) {
  try {
    main();
  } catch (err) {
    log(NAME, `error: ${err.message}`);
    process.exitCode = 1;
  }
}
