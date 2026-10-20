import { test, expect } from "vite-plus/test";

import loadConfig from "../lib/cli/load-config.js";
import { PACKAGE_ROOT } from "./package-root";

test("a config without a default export is an error", async () => {
  await expect(loadConfig(`${PACKAGE_ROOT}/tests/fixtures/no-default-config`)).rejects.toThrow(
    "has no default export",
  );
});
