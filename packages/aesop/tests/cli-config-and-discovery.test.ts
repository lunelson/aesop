import path from "path";

import { expect, test } from "vite-plus/test";

import { resolveUserViteConfig } from "../lib/cli/get-user-vite-config.js";

test("resolveUserViteConfig rebases relative paths against cwd, preserves disabled/object options, and detects plugins", () => {
  const cwd = path.resolve("/workspace/app");
  const defaults = resolveUserViteConfig(undefined, cwd);
  expect(defaults.userViteConfig.publicDir).toBe(path.resolve(cwd, "public"));
  expect(defaults.userViteConfig.cacheDir).toBe(path.resolve(cwd, "node_modules/.vite"));
  expect(defaults.userViteConfig.envDir).toBe(cwd);
  expect(defaults.userViteConfig.css?.postcss).toBe(cwd);
  expect(defaults.hasReactPlugin).toBe(false);
  expect(defaults.hasReactSwcPlugin).toBe(false);
  expect(defaults.hasTSConfigPathPlugin).toBe(false);

  const relative = resolveUserViteConfig(
    {
      publicDir: "static",
      cacheDir: ".cache/vite",
      envDir: "env",
      css: { postcss: "config/postcss" },
      plugins: [[{ name: "vite:react-swc" }], { name: "vite:tsconfig-paths" }],
    },
    cwd,
  );
  expect(relative.userViteConfig.publicDir).toBe(path.join(cwd, "static"));
  expect(relative.userViteConfig.cacheDir).toBe(path.join(cwd, ".cache", "vite"));
  expect(relative.userViteConfig.envDir).toBe(path.join(cwd, "env"));
  expect(relative.userViteConfig.css?.postcss).toBe(path.join(cwd, "config", "postcss"));
  expect(relative.hasReactPlugin).toBe(false);
  expect(relative.hasReactSwcPlugin).toBe(true);
  expect(relative.hasTSConfigPathPlugin).toBe(true);

  const postcssConfig = { plugins: [] };
  const disabled = resolveUserViteConfig(
    {
      publicDir: false,
      envDir: false,
      css: { postcss: postcssConfig },
    },
    cwd,
  );
  expect(disabled.userViteConfig.publicDir).toBe(false);
  expect(disabled.userViteConfig.envDir).toBe(false);
  expect(disabled.userViteConfig.css?.postcss).toBe(postcssConfig);
  expect(resolveUserViteConfig({ publicDir: "" }, cwd).userViteConfig.publicDir).toBe(false);
});
