import fs from "fs";
import os from "os";
import path from "path";

import type { InlineConfig } from "vite";
import { expect, test } from "vite-plus/test";

import { resolveUserViteConfig } from "../lib/cli/get-user-vite-config.js";
import getBaseViteConfig from "../lib/cli/vite-base.js";
import defaultConfig from "../lib/shared/default-config.js";

test("a user Vite config function receives Vite's ConfigEnv for dev, build and preview", async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "aesop-config-env-"));
  const viteConfig = path.join(dir, "vite.config.mjs");
  fs.writeFileSync(
    viteConfig,
    "export default (env) => ({ define: { __CONFIG_ENV__: JSON.stringify(env) } });\n",
  );
  const aesopConfig = {
    ...defaultConfig,
    stories: "__no_stories__/*.stories.tsx",
    viteConfig,
  };
  const envFor = async (inline: InlineConfig) => {
    const config = await getBaseViteConfig(aesopConfig, dir, inline);
    return JSON.parse(config.define?.__CONFIG_ENV__ as string);
  };
  try {
    expect(await envFor({ mode: "development", server: {} })).toMatchObject({
      command: "serve",
      mode: "development",
      isPreview: false,
    });
    expect(await envFor({ mode: "production", build: {} })).toMatchObject({
      command: "build",
      mode: "production",
      isPreview: false,
    });
    // `aesop preview` passes both `build` (for outDir) and `preview`.
    expect(await envFor({ mode: "production", build: {}, preview: {} })).toMatchObject({
      command: "serve",
      mode: "production",
      isPreview: true,
    });
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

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
