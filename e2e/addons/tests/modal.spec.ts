import { expect, test, type Page } from "@playwright/test";

const openWidthModal = async (page: Page) => {
  await page.locator('[data-testid="addon-width"]').click();
  const dialog = page.locator('[data-testid="aesop-dialog"]');
  await expect(dialog).toBeVisible();
  return dialog;
};

test.beforeEach(async ({ page }) => {
  await page.goto("/?story=hello--world");
  await page.waitForSelector("[data-storyloaded]");
});

test("modal opens as a modal dialog and takes focus", async ({ page }) => {
  const dialog = await openWidthModal(page);
  await expect(dialog).toHaveJSProperty("open", true);
  expect(await dialog.evaluate((el) => el.matches(":modal"))).toBe(true);
  expect(await dialog.evaluate((el) => el.contains(document.activeElement))).toBe(true);
});

test("close button closes the modal", async ({ page }) => {
  const dialog = await openWidthModal(page);
  await dialog.getByRole("button", { name: "Close modal" }).click();
  await expect(dialog).toHaveCount(0);
});

test("Escape closes the modal", async ({ page }) => {
  const dialog = await openWidthModal(page);
  await page.keyboard.press("Escape");
  await expect(dialog).toHaveCount(0);
});

test("clicking the backdrop closes the modal, clicking inside does not", async ({ page }) => {
  const dialog = await openWidthModal(page);
  await dialog.locator("#width-medium").click();
  await expect(dialog).toBeVisible();
  await page.mouse.click(page.viewportSize()!.width - 10, 10);
  await expect(dialog).toHaveCount(0);
});

test("modal can be reopened after closing", async ({ page }) => {
  const dialog = await openWidthModal(page);
  await page.keyboard.press("Escape");
  await expect(dialog).toHaveCount(0);
  await openWidthModal(page);
});
