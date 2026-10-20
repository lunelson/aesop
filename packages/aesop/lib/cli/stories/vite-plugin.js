import fs from "fs";
import path from "path";

import debugFactory from "debug";
import { createFilter } from "vite";

import getAppRoot from "../get-app-root.js";
import cleanupWindowsPath from "./generate/cleanup-windows-path.js";
import { GENERATED_LIST_ID, RESOLVED_GENERATED_LIST_ID } from "./generate/generated-list-id.js";
import getGeneratedList, { getErrorList } from "./generate/get-generated-list.js";
import { discoverStories } from "./parse/get-entry-data.js";

const debug = debugFactory("aesop:vite");

/** @param {unknown} message */
const printError = (message) => console.error("\x1b[31m%s", message);

/**
 * @param config {import("../../shared/types").Config}
 * @param configFolder {string}
 * @returns {import("vite").Plugin}
 */
function aesopPlugin(config, configFolder) {
  const headHtmlPath = path.join(configFolder, "head.html");
  let isBuild = false;
  const storyGlobs = Array.isArray(config.stories) ? config.stories : [config.stories];
  const isStoryFile = createFilter(
    storyGlobs.filter((glob) => !glob.startsWith("!")),
    storyGlobs.filter((glob) => glob.startsWith("!")).map((glob) => glob.slice(1)),
    { resolve: process.cwd() },
  );
  return {
    name: "aesop:core",
    configResolved(resolved) {
      isBuild = resolved.command === "build";
    },
    resolveId(id) {
      if (id === GENERATED_LIST_ID) {
        return RESOLVED_GENERATED_LIST_ID;
      }
      return null;
    },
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
    async transform(code, id) {
      // We instrument stories with a simple eventemitter like code so
      // addons can subscribe (story-hmr `watchers`) and re-run on HMR updates
      if (isStoryFile(id.split("?")[0])) {
        const from = cleanupWindowsPath(path.join(getAppRoot(), "src/story/story-hmr"));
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
    async load(id) {
      if (id === RESOLVED_GENERATED_LIST_ID) {
        debug(`transforming: ${id}`);
        try {
          debug("Initial generation of the list");
          return getGeneratedList(await discoverStories(config.stories), configFolder, config);
        } catch (e) {
          printError("\nStory discovering failed:\n");
          printError(e);
          printError("\nMore info: https://github.com/lunelson/aesop#story-format");
          if (isBuild) throw e;
          return getErrorList(e instanceof Error ? e.message : String(e), config);
        }
      }
      return;
    },
  };
}

export default aesopPlugin;
