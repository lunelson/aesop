import fs from "fs";

import { expect, test } from "@playwright/test";

const file = "./src/added.stories.tsx";

test.afterEach(() => {
  fs.rmSync(file, { force: true });
});

if (process.env.TYPE === "dev") {
  test("adding and removing a story file updates the story list", async ({ page }) => {
    await page.goto("/?story=hello--world");
    await page.waitForSelector("[data-storyloaded]");
    const added = page.getByRole("link", { name: "Fresh" });
    await expect(added).toHaveCount(0);

    fs.writeFileSync(file, `export const Fresh = () => <p>fresh</p>;\n`);
    await page.getByRole("treeitem", { name: "Added" }).click();
    await expect(added).toBeVisible();

    fs.rmSync(file);
    await expect(page.getByRole("treeitem", { name: "Added" })).toHaveCount(0);
  });

  test("a duplicate story ID shows the error page until it is removed", async ({
    page,
    request,
  }) => {
    await page.goto("/?story=hello--world");
    await page.waitForSelector("[data-storyloaded]");

    fs.writeFileSync(
      file,
      `export default { title: "Hello" };\nexport const World = () => <p>clash</p>;\n`,
    );
    await expect(page.getByRole("heading", { name: /Story discovery failed/ })).toBeVisible();
    await expect(page.locator("pre")).toContainText("same ID hello--world");
    expect((await request.get("/meta.json")).status()).toBe(500);

    fs.rmSync(file);
    await expect(page.locator("[data-storyloaded]")).toBeAttached();
  });

  test("dev server serves meta.json", async ({ request }) => {
    const response = await request.get("/meta.json");
    expect(response.headers()["content-type"]).toContain("application/json");
    expect(Object.keys((await response.json()).stories)).toContain("hello--world");
  });
}
