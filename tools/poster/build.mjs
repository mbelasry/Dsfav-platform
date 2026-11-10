// Renders docs/academic/poster/affiche.html to an A2 PDF and a PNG with the project's Playwright (no extra dependency).
// Usage: node tools/poster/build.mjs     -> docs/academic/poster/affiche-dsfav.pdf and affiche-dsfav.png
import { createRequire } from "node:module";
import { resolve, dirname } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const require = createRequire(resolve(ROOT, "e2e/package.json"));
const { chromium } = require("@playwright/test");

const DIR = resolve(ROOT, "docs/academic/poster");
const browser = await chromium.launch({ args: ["--allow-file-access-from-files"] });
const page = await browser.newPage({ viewport: { width: 1587, height: 2245 }, deviceScaleFactor: 2 });
await page.goto(pathToFileURL(resolve(DIR, "affiche.html")).href);
await page.evaluate(() => document.fonts.ready);
await page.waitForTimeout(500);
const overflow = await page.evaluate(() => {
  const p = document.querySelector(".page");
  const kids = [...p.children].map((c) => ({ cls: c.className, bottom: Math.round(c.getBoundingClientRect().bottom) }));
  return { pageH: p.scrollHeight, viewH: p.clientHeight, kids };
});
console.log(JSON.stringify(overflow));
await page.screenshot({ path: resolve(DIR, "affiche-dsfav.png") });
await page.pdf({ path: resolve(DIR, "affiche-dsfav.pdf"), width: "420mm", height: "594mm", printBackground: true, pageRanges: "1" });
await browser.close();
console.log("poster written to", DIR);
