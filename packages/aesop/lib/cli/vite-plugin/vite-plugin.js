import fs from "fs";
import path from "path";

import debugFactory from "debug";
import { createFilter } from "vite";

import getAppRoot from "../get-app-root.js";
import cleanupWindowsPath from "./generate/cleanup-windows-path.js";
import { defaultComponents } from "./generate/get-components-import.js";
import getGeneratedList from "./generate/get-generated-list.js";
import { discoverStories } from "./parse/get-entry-data.js";
import { printError } from "./utils.js";

const debug = debugFactory("aesop:vite");

/**
 * @param errorMessage {string}
 */
export const errorListModule = (errorMessage) => `import { createElement, Fragment } from "react";
export const config = {};
export const stories = {};
export const storySource = {};
export const errorMessage = ${JSON.stringify(errorMessage)};
${defaultComponents}`;

/**
 * @param config {import("../../shared/types").Config}
 * @param configFolder {string}
 * @param mode {string}
 */
function aesopPlugin(config, configFolder, mode) {
  const virtualModuleId = "virtual:generated-list";
  const resolvedVirtualModuleId = "\0" + virtualModuleId;
  const headHtmlPath = path.join(configFolder, "head.html");
  const storyGlobs = Array.isArray(config.stories) ? config.stories : [config.stories];
  const isStoryFile = createFilter(
    storyGlobs.filter((glob) => !glob.startsWith("!")),
    storyGlobs.filter((glob) => glob.startsWith("!")).map((glob) => glob.slice(1)),
    { resolve: process.cwd() },
  );
  return {
    name: "aesop:core",
    /**
     * @param {string} id
     */
    resolveId(id) {
      if (id === virtualModuleId) {
        return resolvedVirtualModuleId;
      }
      return null;
    },
    /**
     * @param {string} html
     * @param {any} ctx
     */
    transformIndexHtml(html, ctx) {
      if (ctx.path === "/index.html") {
        if (fs.existsSync(headHtmlPath)) {
          const headHtml = fs.readFileSync(headHtmlPath, "utf8");
          html = html.replace("</head>", `${headHtml}</head>`);
        }
        if (config.appendToHead !== "") {
          html = html.replace("</head>", `${config.appendToHead}</head>`);
        }
      }
      return html;
    },
    /**
     * @param {string} code
     * @param {string} id
     */
    async transform(code, id) {
      // We instrument stories with a simple eventemitter like code so
      // addons can subscribe (story-hmr `watchers`) and re-run on HMR updates
      if (isStoryFile(id.split("?")[0])) {
        const from = cleanupWindowsPath(path.join(getAppRoot(), "src/story-hmr"));
        const watcherImport = `import { storyUpdated } from "${from}";`;
        // if stories are defined through .bind({}) we need to force full reloads since
        // react-refresh can't pick it up
        const invalidateHmr = code.includes(".bind({})")
          ? `if (import.meta.hot) {
          import.meta.hot.on("vite:beforeUpdate", () => {
            import.meta.hot.invalidate();
          });
        }`
          : "";
        return {
          code: `${code}\n${invalidateHmr}\n${watcherImport}\nif (import.meta.hot) {
          import.meta.hot.accept(() => {
            storyUpdated();
          });
        }`,
          map: null,
        };
      }
      return { code, map: null };
    },
    /**
     * @param {string} id
     */
    async load(id) {
      if (id === resolvedVirtualModuleId) {
        debug(`transforming: ${id}`);
        try {
          debug("Initial generation of the list");
          return await getGeneratedList(
            await discoverStories(config.stories),
            configFolder,
            config,
          );
        } catch (/** @type {any} */ e) {
          printError("\nStory discovering failed:\n");
          printError(e);
          printError("\nMore info: https://github.com/lunelson/aesop#story-format");
          if (mode === "production") throw e;
          return errorListModule(e.message);
        }
      }
      return;
    },
  };
}

export default aesopPlugin;
