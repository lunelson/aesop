import { test, expect } from "@playwright/test";

test("fresh load with rtl=true sets document direction", async ({ page }) => {
  await page.goto("/?story=controls--controls&rtl=true");
  await page.waitForSelector("[data-storyloaded]");
  await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
  expect(await page.evaluate(() => getComputedStyle(document.body).direction)).toBe("rtl");
});

test("fresh load with mode=preview applies preview mode to the document", async ({ page }) => {
  await page.goto("/?story=controls--controls&mode=preview");
  await page.waitForSelector("[data-storyloaded]");
  await expect(page.locator("html")).toHaveAttribute("data-mode", "preview");
  await expect(page.locator("#aesop-root")).not.toHaveClass(/aesop-wrapper/);
  await expect(page.locator(".aesop-aside")).toHaveCount(0);
});

test("fresh load without url state sets full mode and no direction", async ({ page }) => {
  await page.goto("/?story=controls--controls");
  await page.waitForSelector("[data-storyloaded]");
  await expect(page.locator("html")).toHaveAttribute("data-mode", "full");
  await expect(page.locator("html")).not.toHaveAttribute("dir", /.*/);
  await expect(page.locator("#aesop-root")).toHaveClass(/aesop-wrapper/);
});
