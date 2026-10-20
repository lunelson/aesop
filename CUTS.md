# Cuts

Features removed from the Ladle baseline when this fork was made. Each entry
says what the feature did, where it was wired, and where it would plug back in.
The last upstream commit is `592a3fc` (tajo/ladle `main`, 2026-06-28); any
removed file can be recovered with `git show 592a3fc:<path>`. **Wiring** paths
are as of `592a3fc`, relative to `packages/ladle`; **Plug-in points** are
current paths, relative to `packages/aesop`.

None of these were removed because the idea is wrong. They were removed to keep
the core small. Anything here can come back, ideally as an opt-in addon that
installs its own dependencies.

## MDX stories

- **What:** `*.stories.mdx` files compiled to CSF, the `Meta`, `Story` and
  `Description` doc-block components, `useMDXComponents`, and an `MDXProvider`
  that highlighted code blocks in stories.
- **Wiring:** `lib/cli/vite-plugin/mdx-plugin.js` (Vite plugin),
  `lib/cli/vite-plugin/mdx-to-stories.js` (MDX output to CSF, Babel),
  `lib/cli/vite-plugin/parse/get-entry-data.js` (`.mdx` branch),
  `lib/app/src/story.tsx` (`MDXProvider`), `lib/app/exports.ts`.
- **Dependencies dropped:** `@mdx-js/mdx`, `@mdx-js/react`, `remark-gfm`,
  `rehype-raw`, `rehype-class-names`, `vfile`, `source-map`.
- **Plug-in points:** the `plugins` array in `lib/cli/vite-base.js`, and the
  story-module parse step in `lib/cli/stories/parse/get-entry-data.js`.

## MSW (Mock Service Worker)

- **What:** per-story `msw` request handlers, a worker started in the browser,
  the `msw-node` API export, and a step that copied `mockServiceWorker.js` into
  `publicDir`.
- **Wiring:** `lib/app/src/msw.tsx` (a wrapper around each story),
  `lib/app/src/compose-enhancers.tsx`, `lib/cli/copy-msw-worker.js`,
  `api/msw-node.js`, `msw` aliases and `optimizeDeps` entries in `vite-base.js`,
  `addons.msw` config.
- **Plug-in points:** the story wrapper chain in
  `lib/app/src/story/compose-enhancers.tsx` (the `RenderWithArgs` component),
  and the `plugins`/`optimizeDeps` lists in `lib/cli/vite-base.js`.

## a11y addon (axe-core)

- **What:** a panel button that ran `axe-core` against the rendered story and
  listed violations, re-running on story hot updates.
- **Wiring:** `lib/app/src/addons/a11y.tsx`, `lib/app/src/addon-panel.tsx`, the `a11y`
  hotkey, `addons.a11y` config, an `axe-core` alias pointing at an empty module
  when disabled (`lib/cli/empty-module.js`), and an `optimizeDeps` entry.
- **Kept:** the `axe-playwright` check of our own UI in the `addons` e2e suite.
- **Plug-in points:** the button list in `lib/app/src/addon-panel.tsx`, and the
  `watchers` in `lib/app/src/story/story-hmr.ts`, which every discovered story
  file notifies on hot update (a11y was the only subscriber). For a heavy optional dependency, load it with
  a lazy `import()` inside the addon, the way a11y loaded `axe-core`.

## `@vitejs/plugin-react-swc` fallback

- **What:** when the user's Vite config had no React plugin, Ladle added
  `@vitejs/plugin-react-swc`.
- **Now:** the fallback is `@vitejs/plugin-react`, which is Oxc-based on Vite 8. A user who configures `plugin-react-swc` themselves is still detected and
  left alone.

## `dialog` export (vendored `@reach/dialog`)

- **What:** a 4,000-line vendored copy of `@reach/dialog`, used for addon
  modals and re-exported publicly as `dialog`.
- **Now:** addon modals use a native `<dialog>` opened with `showModal()` in
  `lib/app/src/ui.tsx`, which provides focus trapping, Escape and top-layer stacking.
  Addons should use the `Modal` component there.

## Koa dev server and `disableHttp2`

- **What:** `aesop serve` ran Vite in middleware mode behind Koa, with its own
  http/https/http2 servers, a CRA-derived browser opener, and an HMR websocket
  on a separate port (24678, which clashed when two dev servers ran at once).
  `disableHttp2` forced HTTPS/1.1.
- **Now:** Vite's own server via `vite.listen()`. HMR shares the HTTP port
  unless `hmrHost`/`hmrPort` are set, Vite picks http2 for HTTPS unless a proxy
  is configured, and Vite opens the browser (honouring `BROWSER`). Aesop's
  routes (`meta.json`, `base` redirects) are a `configureServer` middleware in
  `lib/cli/stories/dev-server.js`, which also watches story files.

## Babel story parsing and Flow

- **What:** story files were parsed with `@babel/parser` (with the `flow`
  plugin for `.js`/`.jsx`), walked with `@babel/traverse`, and the generated
  story list was built with `@babel/generator` and `@babel/template`.
- **Now:** stories are parsed with Vite's bundled Oxc parser
  (`lib/cli/stories/parse/parse-source.js`) and the virtual module is emitted as
  plain strings. Oxc has no Flow support, so Flow-annotated `.js` stories no
  longer parse; `.js`/`.jsx` are parsed as JSX and `.ts`/`.tsx` as TSX.
  Ladle also enabled Babel's experimental syntax plugins (`doExpressions`,
  `functionBind`, `exportDefaultFrom`, `partialApplication`,
  `throwExpressions`); story files using those proposals no longer parse.
- **Plug-in points:** `parseSource`, which could strip Flow types (for example
  with `flow-remove-types`) before parsing.

## Docusaurus website

- **What:** the `packages/website` documentation site (ladle.dev).
- **Now:** documentation lives in the README.

## baseweb e2e fixture

- **What:** a suite that rendered Base Web components (Styletron CSS-in-JS)
  with and without the width iframe.
- **Now:** its generic coverage, runtime-injected styles and `CSSStyleSheet`
  rules mirrored into the iframe by `synchronize-head.tsx`, lives in
  `e2e/addons` as the dependency-free `runtime-styles` story and spec.

## `useLink` hook

- **What:** `useLink()` returned a function that navigated to a story ID
  through the Aesop context. Ladle had already marked it deprecated.
- **Now:** use `linkTo(storyId)`, which returns a click handler and works
  outside React components.

## Compiled-app publish path

- **What:** the release ran scripts that rewrote `package.json` types before
  publishing and restored them afterwards, and the `types` script compiled
  `lib/app` into `typings-for-build/app` (with a rewritten `index.html`).
  `get-app-root.js` served that compiled copy when it existed.
- **Now:** the app always ships and runs as the TSX source in `lib/app`, which
  Vite transforms. `typings-for-build` holds declarations only, and
  `publishConfig` in `packages/aesop/package.json` points the published
  `types`/`exports` at them.
