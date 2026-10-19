import { test, expect, type FrameLocator, type Page } from "@playwright/test";

const assertRuntimeStyles = async (root: Page | FrameLocator) => {
  await expect(root.locator('[data-testid="runtime-styled"]')).toHaveCSS(
    "border-bottom-left-radius",
    "8px",
  );
  await expect(root.locator("h1")).toHaveCSS(
    "background-color",
    "rgba(0, 0, 0, 0)",
  );
  await root.locator('[data-testid="add"]').click();
  await expect(root.locator("h1")).toHaveCSS(
    "background-color",
    "rgb(255, 192, 203)",
  );
  await root.locator('[data-testid="remove"]').click();
  await expect(root.locator("h1")).toHaveCSS(
    "background-color",
    "rgba(0, 0, 0, 0)",
  );
};

test("runtime-injected styles and CSSStyleSheet rules apply without iframe", async ({
  page,
}) => {
  await page.goto("/?story=runtime-styles--css-in-js");
  await page.waitForSelector("[data-storyloaded]");
  await assertRuntimeStyles(page);
});

test("runtime-injected styles and CSSStyleSheet rules are mirrored into the iframe", async ({
  page,
}) => {
  await page.goto("/?story=runtime-styles--css-in-js&width=414");
  await page.waitForSelector("[data-iframed]");
  await assertRuntimeStyles(page.frameLocator("iframe"));
});
