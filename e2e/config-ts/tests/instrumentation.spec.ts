import { expect, test } from "@playwright/test";

if (process.env.TYPE === "dev") {
  test("stories matched by a custom glob get the story HMR instrumentation", async ({ page }) => {
    await page.goto("/?story=hello--world");
    await expect(page.locator("h1")).toHaveText("Hello World");
    const source = await page.evaluate(async () => {
      const entry = performance
        .getEntriesByType("resource")
        .find((resource) => resource.name.includes("hello.show.tsx"));
      return entry ? (await fetch(entry.name)).text() : "";
    });
    expect(source).toContain("storyUpdated");
  });
}
