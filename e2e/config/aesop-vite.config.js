// A function config, so the conventional ConfigEnv branches are exercised:
// `aesop preview` must not select the dev-server branch.
export default ({ command, isPreview }) => {
  const branch = command === "build" ? "build" : isPreview ? "preview" : "dev";
  const setBranchHeader = (server) => {
    server.middlewares.use((_req, res, next) => {
      res.setHeader("x-config-branch", branch);
      next();
    });
  };
  return {
    server: {
      open: "none",
      host: "127.0.0.1",
    },
    resolve: {
      // See #184 - this tests the package for the resolve.alias RegExp format.
      alias: [{ find: /any-cool-regex/, replacement: "any-string" }],
    },
    plugins: [
      {
        name: "config-branch-header",
        configureServer: setBranchHeader,
        configurePreviewServer: setBranchHeader,
      },
    ],
  };
};
