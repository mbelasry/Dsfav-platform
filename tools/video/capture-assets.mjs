// Captures crisp (device scale 2.5) screenshots of the REAL running app for the academic film and poster.
// Needs the web stack running (README.md). Demo mode data is labelled "Données simulées" on screen.
// Usage: node tools/video/capture-assets.mjs        -> docs/academic/video/film/assets/*.png
// The live capture ends fast, so one full-page screenshot is taken at the right moment and cropped afterwards
// (tools/video/crop.py reads the boxes written to assets/boxes.json).
import { createRequire } from "node:module";
import { mkdirSync, writeFileSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const require = createRequire(resolve(ROOT, "e2e/package.json"));
const { chromium } = require("@playwright/test");

const WEB = process.env.WEB_URL ?? "http://localhost:3000";
const OUT = resolve(ROOT, "docs/academic/video/film/assets");
mkdirSync(OUT, { recursive: true });
const SCALE = 2.5;
const CARD = "div.rounded-\\[28px\\]";

async function login(page, role) {
  await page.goto(`${WEB}/login`);
  await page.getByLabel(/identifiant/i).fill(`${role}@dsfav.local`);
  await page.getByLabel(/mot de passe/i).fill("demo1234");
  await page.getByRole("button", { name: /se connecter/i }).click();
  await page.waitForURL((url) => !url.pathname.startsWith("/login"), { timeout: 20000 });
}

const browser = await chromium.launch();
const newContext = () => browser.newContext({ viewport: { width: 1440, height: 1100 }, deviceScaleFactor: SCALE, locale: "fr-FR" });
const boxes = {};

// Nurse: acquisition page in demo mode, mid-capture (one screenshot, cropped later).
{
  const context = await newContext();
  const page = await context.newPage();
  await login(page, "nurse");
  await page.goto(`${WEB}/capture`, { waitUntil: "networkidle" });
  await page.getByRole("button", { name: /mode démonstration/i }).click();
  await page.waitForTimeout(8000);
  for (const [name, text] of [["capture-signal", "Thrill ADXL355"], ["capture-quality", "Qualité en cours"], ["capture-pressure", "Appui sur la FAV"]]) {
    const box = await page.locator(CARD).filter({ hasText: text }).first().boundingBox();
    boxes[name] = { source: "capture-page.png", ...box };
  }
  await page.screenshot({ path: `${OUT}/capture-page.png`, fullPage: false });
  await context.close();
}

// Nephrologist: patient page (interactive fistula map) and the queue tiles.
{
  const context = await newContext();
  const page = await context.newPage();
  await login(page, "nephro");
  await page.goto(`${WEB}/patients/PT-CAS-4471`, { waitUntil: "networkidle" });
  const map = page.locator(CARD).filter({ has: page.getByRole("radiogroup", { name: /zone de la fistule/i }) }).first();
  await map.screenshot({ path: `${OUT}/map-anastomosis.png` });
  await page.getByRole("radio", { name: "Veine de drainage" }).click();
  await page.waitForTimeout(400);
  await map.screenshot({ path: `${OUT}/map-vein.png` });
  await page.getByRole("radio", { name: "Site du capteur" }).click();
  await page.waitForTimeout(400);
  await map.screenshot({ path: `${OUT}/map-sensor.png` });
  await page.goto(`${WEB}/dashboard`, { waitUntil: "networkidle" });
  await page.getByRole("region", { name: "Résumé de la file du jour" }).screenshot({ path: `${OUT}/queue-tiles.png` });
  await context.close();
}

await browser.close();
writeFileSync(`${OUT}/boxes.json`, JSON.stringify({ scale: SCALE, boxes }, null, 2));
// Python runs through uv on this machine (the bare `python` command is the Microsoft Store alias).
const crop = spawnSync("uv", ["run", "--with", "pillow", "python", resolve(ROOT, "tools/video/crop.py"), OUT], { stdio: "inherit", shell: true });
if (crop.status !== 0) process.exit(crop.status ?? 1);
console.log(`assets written to ${OUT}`);
