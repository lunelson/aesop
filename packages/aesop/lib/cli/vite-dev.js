import boxen from "boxen";
import { createServer, searchForWorkspaceRoot } from "vite";

import debug from "./debug.js";
import getAppRoot from "./get-app-root.js";
import resolveOpen from "./resolve-open.js";
import getBaseViteConfig from "./vite-base.js";

/**
 * @param config {import("../shared/types").Config}
 * @param configFolder {string}
 */
const bundler = async (config, configFolder) => {
  const hmr =
    config.hmrHost || config.hmrPort ? { host: config.hmrHost, port: config.hmrPort } : undefined;
  const viteConfig = await getBaseViteConfig(
    config,
    configFolder,
    { command: "serve", mode: config.mode || "development", isPreview: false },
    {
      server: {
        host: config.host,
        port: config.port,
        hmr,
        fs: {
          allow: [searchForWorkspaceRoot(process.cwd()), getAppRoot()],
        },
      },
    },
  );
  viteConfig.server = {
    ...viteConfig.server,
    open: resolveOpen(viteConfig.server?.open, config.open),
  };
  if (config.noWatch) {
    viteConfig.server.hmr = false;
    viteConfig.server.watch = null;
  }

  const vite = await createServer(viteConfig);
  await vite.listen();

  const serverUrl =
    vite.resolvedUrls?.local[0] ?? `http://localhost:${vite.config.server.port}${vite.config.base}`;
  debug(`Serving at ${serverUrl}`);
  console.log(
    boxen(`Aesop served at ${serverUrl}`, {
      padding: 1,
      margin: 1,
      borderStyle: "round",
      borderColor: "yellow",
      titleAlignment: "center",
      textAlignment: "center",
    }),
  );
  config.onDevServerStart(serverUrl);
};

export default bundler;
