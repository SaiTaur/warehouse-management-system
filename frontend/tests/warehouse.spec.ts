import { expect, test, type Page } from "@playwright/test";

async function signIn(page: Page, password: string) {
  await page.goto("/");
  await page.getByLabel("Username").fill(process.env.EVAL_TECHNICIAN_USERNAME || "demo_technician");
  await page.getByLabel("Password").fill(password);
  await page.getByRole("button", { name: "Sign in" }).click();
}

test("technician can load, observe, and unload a pallet", async ({ page, browser }) => {
  const password = process.env.EVAL_TECHNICIAN_PASSWORD;
  if (!password) {
    test.skip(true, "Seed a disposable technician account before running this test.");
    return;
  }
  const observer = await browser.newPage({
    baseURL: test.info().project.use.baseURL,
    viewport: { width: 375, height: 800 },
  });
  await Promise.all([signIn(page, password), signIn(observer, password)]);
  const slot = page.getByRole("button", { name: /^[A-E][1-5] Free$/ }).first();
  await expect(slot).toBeVisible();
  const code = await slot.locator("strong").innerText();
  await expect(observer.getByRole("button", { name: `${code} Free` })).toBeVisible();
  const identifier = `E2E-${Date.now()}`;
  await slot.click();
  await page.getByLabel("Pallet number").fill(identifier);
  await page.getByLabel("Barcode").fill(identifier);
  await page.getByLabel("Quantity").fill("3");
  await page.getByRole("button", { name: "Load pallet" }).click();
  await expect(page.getByRole("status")).toHaveText(`Pallet loaded into ${code}.`);
  await expect(observer.getByRole("button", { name: `${code} Occupied` })).toBeVisible();
  await page.getByRole("button", { name: `${code} Occupied` }).click();
  await expect(page.getByText(identifier, { exact: true })).toHaveCount(2);
  await page.getByRole("button", { name: "Unload pallet" }).click();
  await expect(page.getByRole("status")).toHaveText(`Pallet unloaded from ${code}.`);
  await expect(page.getByRole("button", { name: `${code} Free` })).toBeVisible();
  await expect(observer.getByRole("button", { name: `${code} Free` })).toBeVisible();
  await observer.close();
});
