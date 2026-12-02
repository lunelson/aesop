import path from "path";

import { createStoryDiscovery } from "./discovery.js";
import { RESOLVED_GENERATED_LIST_ID } from "./generate/generated-list-id.js";
import { getMetaJson } from "./generate/get-meta-json.js";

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
 * @param {import("./discovery.js").StoryDiscovery} [discovery]
 * @returns {import("vite").Plugin}
 */
export default function devServerPlugin(config, discovery = createStoryDiscovery(config.stories)) {
  const storyGlobs = Array.isArray(config.stories) ? config.stories : [config.stories];

  return {
    name: "aesop:dev-server",
    apply: "serve",
    async configureServer(server) {
      const { base } = server.config;

      server.middlewares.use(async (req, res, next) => {
        const url = (req.url ?? "/").split("?")[0];
        if (req.method === "GET" && url === `${base}meta.json`) {
          const { entryData, error } = await discovery.get();
          if (!entryData) return next(error);
          res.setHeader("Content-Type", "application/json; charset=utf-8");
          res.end(JSON.stringify(getMetaJson(entryData)));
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
        next();
      });

      if (config.noWatch) return;

      // locStart/locEnd changes alone should not force a full reload
      /** @param {import("./discovery.js").StoryDiscoveryResult} result */
      const snapshot = ({ files, entryData, error }) => {
        let checksum;
        if (entryData) {
          const metaJson = getMetaJson(entryData);
          for (const story of Object.values(metaJson.stories)) {
            story.locStart = 0;
            story.locEnd = 0;
          }
          checksum = JSON.stringify(metaJson);
        } else {
          checksum = `error:${String(error)}`;
        }
        return { files: new Set(files.map((file) => path.resolve(file))), checksum };
      };

      let current = snapshot(await discovery.get());

      /**
       * @param {"add" | "change" | "unlink"} event
       * @param {string} file
       */
      const onStoryFileEvent = async (event, file) => {
        if (event === "change" && !current.files.has(path.resolve(file))) return;
        const next = snapshot(await discovery.refresh());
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
