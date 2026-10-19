import path from "path";

import { getMetaJsonObject } from "./generate/get-meta-json.js";
import { RESOLVED_GENERATED_LIST_ID } from "./generated-list-id.js";
import { discoverStories, findStoryFiles } from "./parse/get-entry-data.js";

/**
 * Static directory prefix of a glob, e.g. `src/**\/*.stories.tsx` -> `src`.
 * @param {string} pattern
 */
const globBase = (pattern) => {
  const segments = [];
  for (const segment of pattern.split("/")) {
    if (/[*?[\]{}()!]/.test(segment)) break;
    segments.push(segment);
  }
  return segments.join("/") || ".";
};

/**
 * Serves `meta.json`, redirects to `base`, and reloads the page when story
 * files are added, removed, or change their exports, or when story discovery
 * starts or stops failing (the app then shows the error).
 *
 * @param {import("../../shared/types").Config} config
 * @returns {import("vite").Plugin}
 */
export default function devServerPlugin(config) {
  const storyGlobs = Array.isArray(config.stories) ? config.stories : [config.stories];

  return {
    name: "aesop:dev-server",
    apply: "serve",
    async configureServer(server) {
      const { base } = server.config;

      server.middlewares.use(async (req, res, next) => {
        const url = (req.url ?? "/").split("?")[0];
        if (req.method === "GET" && url === `${base}meta.json`) {
          try {
            const metaJson = getMetaJsonObject(await discoverStories(storyGlobs));
            res.setHeader("Content-Type", "application/json; charset=utf-8");
            res.end(JSON.stringify(metaJson));
          } catch (error) {
            next(error);
          }
          return;
        }
        if (base !== "/" && req.method === "GET") {
          const target =
            url === "/" || url === "/index.html"
              ? base
              : url === "/meta.json"
                ? `${base}meta.json`
                : null;
          if (target) {
            res.statusCode = 302;
            res.setHeader("Location", target);
            res.end();
            return;
          }
        }
        if (req.method === "HEAD") {
          res.statusCode = 200;
          res.end();
          return;
        }
        next();
      });

      if (config.noWatch) return;

      // locStart/locEnd changes alone should not force a full reload
      const snapshot = async () => {
        const files = await findStoryFiles(storyGlobs);
        let checksum;
        try {
          const metaJson = getMetaJsonObject(await discoverStories(storyGlobs));
          for (const story of Object.values(metaJson.stories)) {
            story.locStart = 0;
            story.locEnd = 0;
          }
          checksum = JSON.stringify(metaJson);
        } catch (/** @type {any} */ error) {
          checksum = `error:${error.message}`;
        }
        return { files: new Set(files.map((file) => path.resolve(file))), checksum };
      };

      let current = await snapshot();

      /**
       * @param {"add" | "change" | "unlink"} event
       * @param {string} file
       */
      const onStoryFileEvent = async (event, file) => {
        if (event === "change" && !current.files.has(path.resolve(file))) return;
        const next = await snapshot();
        const changed = next.checksum !== current.checksum;
        current = next;
        if (!changed) return;
        const client = server.environments.client;
        const listModule = client.moduleGraph.getModuleById(RESOLVED_GENERATED_LIST_ID);
        if (listModule) client.moduleGraph.invalidateModule(listModule);
        client.hot.send({ type: "full-reload", path: "*" });
      };

      server.watcher.add(
        storyGlobs
          .filter((glob) => !glob.startsWith("!"))
          .map((glob) => path.resolve(globBase(glob))),
      );
      server.watcher
        .on("add", (file) => onStoryFileEvent("add", file))
        .on("change", (file) => onStoryFileEvent("change", file))
        .on("unlink", (file) => onStoryFileEvent("unlink", file));
    },
  };
}
