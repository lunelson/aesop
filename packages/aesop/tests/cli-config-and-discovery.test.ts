import fs from "fs";
import http from "http";
import type { AddressInfo } from "net";
import os from "os";
import path from "path";

import { glob } from "tinyglobby";
import {
  createServer,
  type ConfigEnv,
  type InlineConfig,
  type Plugin,
  type ResolvedConfig,
  type ViteDevServer,
} from "vite";
import { afterEach, beforeEach, expect, test, vi } from "vite-plus/test";

import build from "../lib/cli/build.js";
import { resolveUserViteConfig } from "../lib/cli/get-user-vite-config.js";
import { RESOLVED_GENERATED_LIST_ID } from "../lib/cli/stories/generate/generated-list-id.js";
import { discoverStories } from "../lib/cli/stories/parse/get-entry-data.js";
import parseSource from "../lib/cli/stories/parse/parse-source.js";
import getBaseViteConfig from "../lib/cli/vite-base.js";
import defaultConfig from "../lib/shared/default-config.js";
import type { Config } from "../lib/shared/types";

// Count real globs and parses without replacing them, so a second discovery
// anywhere in the wiring shows up as an extra call.
vi.mock("tinyglobby", async (importOriginal) => {
  const original = await importOriginal<typeof import("tinyglobby")>();
  return { ...original, glob: vi.fn(original.glob) };
});
vi.mock("../lib/cli/stories/parse/parse-source.js", async (importOriginal) => {
  const original =
    await importOriginal<typeof import("../lib/cli/stories/parse/parse-source.js")>();
  return { default: vi.fn(original.default) };
});

const globCalls = () => vi.mocked(glob).mock.calls.length;
const parseCalls = () => vi.mocked(parseSource).mock.calls.length;

let dir: string;
let storyFile: string;
let aesopConfig: Config;

beforeEach(() => {
  vi.mocked(glob).mockClear();
  vi.mocked(parseSource).mockClear();
  dir = fs.mkdtempSync(path.join(os.tmpdir(), "aesop-discovery-"));
  storyFile = path.join(dir, "a.stories.tsx");
  fs.writeFileSync(storyFile, "export const First = () => null;\n");
  fs.writeFileSync(path.join(dir, "vite.config.mjs"), "export default {};\n");
  aesopConfig = {
    ...defaultConfig,
    // Story paths are relative to the working directory, as in the CLI.
    stories: `${path.relative(process.cwd(), dir)}/*.stories.tsx`,
    viteConfig: path.join(dir, "vite.config.mjs"),
  };
});

afterEach(() => {
  vi.restoreAllMocks();
  fs.rmSync(dir, { recursive: true, force: true });
});

const DEV: ConfigEnv = { command: "serve", mode: "development", isPreview: false };

const findPlugin = (config: InlineConfig, name: string) =>
  (config.plugins ?? [])
    .flat(Infinity as 1)
    .find((plugin): plugin is Plugin =>
      Boolean(plugin && "name" in plugin && plugin.name === name),
    )!;

/** A dev server from the real Aesop config; events are emitted by hand. */
const startDevServer = async (config: Config) => {
  const viteConfig = await getBaseViteConfig(config, dir, DEV, {
    logLevel: "silent",
    server: { middlewareMode: true, hmr: false, watch: null },
  });
  // Keep the dependency optimizer out of the test.
  viteConfig.optimizeDeps = { noDiscovery: true, include: [] };
  return createServer(viteConfig);
};

const loadList = async (server: ViteDevServer) => {
  const result = await server.environments.client.pluginContainer.load(RESOLVED_GENERATED_LIST_ID);
  return typeof result === "string" ? result : String(result?.code);
};

/** GET meta.json through the dev server's real middleware stack. */
const getMetaJson = async (server: ViteDevServer) => {
  const httpServer = http.createServer(server.middlewares);
  await new Promise<void>((resolve) => httpServer.listen(0, "127.0.0.1", resolve));
  try {
    const { port } = httpServer.address() as AddressInfo;
    const response = await fetch(`http://localhost:${port}/meta.json`);
    expect(response.status).toBe(200);
    return (await response.json()) as { stories: Record<string, unknown> };
  } finally {
    httpServer.close();
  }
};

test("a user Vite config function receives the ConfigEnv the caller passes", async () => {
  fs.writeFileSync(
    aesopConfig.viteConfig!,
    "export default (env) => ({ define: { __CONFIG_ENV__: JSON.stringify(env) } });\n",
  );
  const configFor = (configEnv: ConfigEnv, inline: InlineConfig = {}) =>
    getBaseViteConfig(aesopConfig, dir, configEnv, inline);
  const envOf = (config: InlineConfig) => JSON.parse(config.define?.__CONFIG_ENV__ as string);

  const dev = await configFor(DEV);
  expect(envOf(dev)).toEqual(DEV);
  expect(dev.mode).toBe("development");
  expect(dev.optimizeDeps?.entries).toContain(storyFile);

  // The config shape (`build`, `preview` keys) no longer decides the env.
  const buildEnv: ConfigEnv = { command: "build", mode: "staging", isPreview: false };
  const prod = await configFor(buildEnv, { preview: {} });
  expect(envOf(prod)).toEqual(buildEnv);
  expect(prod.mode).toBe("staging");
  expect(prod.optimizeDeps).toBeUndefined();

  const previewEnv: ConfigEnv = { command: "serve", mode: "production", isPreview: true };
  const preview = await configFor(previewEnv, { build: {} });
  expect(envOf(preview)).toEqual(previewEnv);
  expect(preview.optimizeDeps).toBeUndefined();
});

test("dev discovers stories once and refreshes once per story change", async () => {
  const server = await startDevServer(aesopConfig);
  try {
    // One glob shared by optimizeDeps and the dev server; one parse at startup.
    expect(globCalls()).toBe(1);
    expect(parseCalls()).toBe(1);

    expect(await loadList(server)).toContain('"a--first"');
    expect(Object.keys((await getMetaJson(server)).stories)).toEqual(["a--first"]);
    expect(globCalls()).toBe(1);
    expect(parseCalls()).toBe(1);

    const send = vi.spyOn(server.environments.client.hot, "send");
    const reloads = () => send.mock.calls.length;

    fs.writeFileSync(
      storyFile,
      "export const First = () => null;\nexport const Second = () => null;\n",
    );
    server.watcher.emit("change", storyFile);
    await vi.waitFor(() => expect(reloads()).toBe(1));
    expect(parseCalls()).toBe(2);
    expect(await loadList(server)).toContain('"a--second"');
    expect(Object.keys((await getMetaJson(server)).stories)).toEqual(["a--first", "a--second"]);
    expect(globCalls()).toBe(2);
    expect(parseCalls()).toBe(2);

    // A syntax error reaches the app, and fixing it recovers.
    vi.spyOn(console, "error").mockImplementation(() => {});
    fs.writeFileSync(storyFile, "export const First = () => <h1>Broken</h1\n");
    server.watcher.emit("change", storyFile);
    await vi.waitFor(() => expect(reloads()).toBe(2));
    const errorList = await loadList(server);
    expect(errorList).toMatch(/export const errorMessage = "(?!")/);
    expect(errorList).toContain("export const appId =");

    fs.writeFileSync(storyFile, "export const Third = () => null;\n");
    server.watcher.emit("change", storyFile);
    await vi.waitFor(() => expect(reloads()).toBe(3));
    expect(await loadList(server)).toContain('"a--third"');
    expect(parseCalls()).toBe(4);
  } finally {
    await server.close();
  }
});

test("dev with noWatch discovers lazily, once", async () => {
  const server = await startDevServer({ ...aesopConfig, noWatch: true });
  try {
    expect(globCalls()).toBe(1);
    expect(parseCalls()).toBe(0);
    expect(await loadList(server)).toContain('"a--first"');
    expect(Object.keys((await getMetaJson(server)).stories)).toEqual(["a--first"]);
    expect(globCalls()).toBe(1);
    expect(parseCalls()).toBe(1);
  } finally {
    await server.close();
  }
});

test("build reuses the stories the build command discovered", async () => {
  const entryData = await discoverStories(aesopConfig.stories);
  expect(globCalls()).toBe(1);
  expect(parseCalls()).toBe(1);
  const config = await getBaseViteConfig(
    aesopConfig,
    dir,
    { command: "build", mode: "production", isPreview: false },
    {},
    entryData,
  );
  const plugin = findPlugin(config, "aesop:core");
  (plugin.configResolved as (config: Pick<ResolvedConfig, "command">) => void)({
    command: "build",
  });
  const list = await (plugin.load as (id: string) => Promise<string>)(RESOLVED_GENERATED_LIST_ID);
  expect(list).toContain('"a--first"');
  expect(globCalls()).toBe(1);
  expect(parseCalls()).toBe(1);
});

test("build prints the story discovery help before failing", async () => {
  fs.writeFileSync(storyFile, "export const First = () => <h1>Broken</h1\n");
  const error = vi.spyOn(console, "error").mockImplementation(() => {});
  await expect(build({ config: dir, stories: aesopConfig.stories })).rejects.toThrow();
  const printed = error.mock.calls.map((args) => String(args[1]));
  expect(printed).toContain("\nStory discovering failed:\n");
  expect(printed).toContain("\nMore info: https://github.com/lunelson/aesop#story-format");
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
