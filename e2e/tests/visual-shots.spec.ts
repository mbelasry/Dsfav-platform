import { expect, test } from "@playwright/test";
import { resolve as resolvePath } from "node:path";

const WEB_URL = process.env.WEB_URL ?? "http://localhost:3000";

function webUrl(path: string) {
  return new URL(path, WEB_URL).toString();
}

test.describe.configure({ mode: "serial", timeout: 150_000 });

test("[VISUAL] captures demo result and patient screens into visual-shots", async ({ page }) => {
  // 1. Log in as nurse
  await page.goto(webUrl("/login"));
  await page.getByLabel(/identifiant/i).fill("nurse@dsfav.local");
  await page.getByLabel(/mot de passe/i).fill("demo1234");
  await page.getByRole("button", { name: /se connecter/i }).click();
  await expect(page).toHaveURL(/capture$/);

  // 2. Turn demo mode on
  const demoToggle = page.getByRole("button", { name: /mode démonstration/i });
  await expect(demoToggle).toBeVisible();
  await demoToggle.click();

  // 3. Wait for playback to finish and result card to display
  // With faster playback in demo mode, 25 s finishes within 15-20 s
  const resultCard = page.getByText(/durée propre/i);
  await expect(resultCard).toBeVisible({ timeout: 45_000 });

  // 4. Save after-capture.png
  const afterCapturePath = resolvePath(process.cwd(), "docs/visual/screens/after-capture.png");
  await page.screenshot({ path: afterCapturePath, fullPage: true });

  // 5. Navigate to patient details (PT-CAS-8841)
  await page.goto(webUrl("/patients/PT-CAS-8841"));
  await expect(page.getByRole("heading", { name: /suivi/i })).toBeVisible({ timeout: 15_000 });
  await expect(page.getByRole("heading", { name: "RMS par séance" })).toBeVisible({ timeout: 15_000 });

  // 6. Save after-patient.png
  const afterPatientPath = resolvePath(process.cwd(), "docs/visual/screens/after-patient.png");
  await page.screenshot({ path: afterPatientPath, fullPage: true });
});
