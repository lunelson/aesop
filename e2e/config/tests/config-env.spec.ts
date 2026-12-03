import { test, expect } from "@playwright/test";

test("user Vite config function selects the branch for the running command", async ({
  request,
}) => {
  const response = await request.get("/");
  expect(response.headers()["x-config-branch"]).toBe(
    process.env.TYPE === "prod" ? "preview" : "dev",
  );
});
