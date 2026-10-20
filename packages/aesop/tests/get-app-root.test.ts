import fs from "fs";
import path from "path";

import { test, expect } from "vite-plus/test";

import getAppRoot, { appModules } from "../lib/cli/get-app-root.js";

test.each(Object.entries(appModules))("app module %s exists", (_, id) => {
  const base = path.join(getAppRoot(), id);
  expect([".ts", ".tsx"].some((extension) => fs.existsSync(base + extension))).toBe(true);
});
