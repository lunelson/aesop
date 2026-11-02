import fs from "fs";
import path from "path";

import debugFactory from "debug";
import { normalizePath } from "vite";

import getAppId from "../get-app-id.js";
import getAppRoot, { appModules } from "../get-app-root.js";
import { GENERATED_LIST_ID, RESOLVED_GENERATED_LIST_ID } from "./generate/generated-list-id.js";
import getGeneratedList, { getErrorList } from "./generate/get-generated-list.js";
import { discoverStories } from "./parse/get-entry-data.js";

const debug = debugFactory("aesop:vite");

/** @param {unknown} message */
const printError = (message) => console.error("\x1b[31m%s", message);

/**
 * @param {import("../../shared/types").Config} config
 * @param {string} configFolder
 * @param {import("../../shared/types").EntryData} [initialEntryData]
 * @returns {import("vite").Plugin}
 */
function aesopPlugin(config, configFolder, initialEntryData) {
  const headHtmlPath = path.join(configFolder, "head.html");
  const appIdExport = `\nexport const appId = ${JSON.stringify(getAppId())};\n`;
  let isBuild = false;
  /** @type {Set<string>} module IDs of the story files the last discovery found */
  let storyFiles = new Set();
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
      if (storyFiles.has(id.split("?")[0])) {
        const from = normalizePath(path.join(getAppRoot(), appModules.storyHmr));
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
          const entryData = initialEntryData ?? (await discoverStories(config.stories));
          storyFiles = new Set(
            Object.values(entryData).map(({ sourcePath }) =>
              normalizePath(path.resolve(sourcePath)),
            ),
          );
          return `${getGeneratedList(entryData, configFolder, config)}${appIdExport}`;
        } catch (e) {
          printError("\nStory discovering failed:\n");
          printError(e);
          printError("\nMore info: https://github.com/lunelson/aesop#story-format");
          if (isBuild) throw e;
          return `${getErrorList(e instanceof Error ? e.message : String(e), config)}${appIdExport}`;
        }
      }
      return;
    },
  };
}

export default aesopPlugin;
