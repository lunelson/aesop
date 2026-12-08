# Aesop

A Vite-native workbench for developing, testing and sharing React components.
Aesop is a hard fork of [Ladle](https://github.com/tajo/ladle), trimmed and
rebuilt on Vite 8 and Oxc. See [Differences from Ladle](#differences-from-ladle).

Requires Node 22.12+, React 18+ and runs on Vite 8.

## Quick start

```bash
pnpm add -D @lunelson/aesop vite react react-dom
mkdir -p src
echo "export const World = () => <p>Hey</p>;" > src/hello.stories.tsx
pnpm aesop serve
```

| Command         | What it does                                        |
| --------------- | --------------------------------------------------- |
| `aesop serve`   | Dev server with HMR (default port 61000); `dev` too |
| `aesop build`   | Static production build into `build/`               |
| `aesop preview` | Serves the production build (default port 8080)     |
| `aesop help`    | Lists every command; `aesop help <cmd>` its flags   |

## Story format

Story files match `src/**/*.stories.{js,jsx,ts,tsx}` by default. Every named
export is a story:

```tsx
// src/my-components.stories.tsx
import type { Story, StoryDefault } from "@lunelson/aesop";

export default {
  title: "Forms / Buttons", // optional; replaces the filename level
  meta: { owner: "design" }, // optional; copied into meta.json
} satisfies StoryDefault;

export const Primary: Story = () => <button>Primary</button>;
Primary.storyName = "Primary button"; // optional rename
Primary.meta = { width: "small" }; // optional per-story meta
```

Story IDs and the sidebar tree come from the filename (up to the first dot) or
`title`, plus the export name or `storyName`:

- camelCase splits into words and the first letter is capitalized
- `-` becomes a space, and `--` (or `/` in a title) nests a level
- `my-components--lists.stories.tsx` nests `Lists` under `My components`

Rules the parser enforces:

- `title`, `storyName` and `meta` must be static literals (strings, numbers,
  booleans, `null`, arrays and plain objects; `as const` and `satisfies` are
  fine). Expressions such as `"a" + "b"` or variables are rejected.
- Story IDs must be unique. A clash shows an error page naming both stories
  until one is renamed.
- Named exports must be variables, functions or classes. Type-only exports are
  ignored. A story file with no story exports prints a warning.

Stories can also carry `args`, `argTypes` (controls) and `decorators`, on the
story or on the default export:

```tsx
import type { Story, StoryDefault } from "@lunelson/aesop";

export default {
  decorators: [
    (Component) => (
      <div style={{ padding: 16 }}>
        <Component />
      </div>
    ),
  ],
} satisfies StoryDefault;

export const Card: Story<{ label: string; size: "s" | "l" }> = ({ label, size }) => (
  <div className={size}>{label}</div>
);
Card.args = { label: "Hello" };
Card.argTypes = { size: { options: ["s", "l"], control: { type: "radio" } } };
```

Per-story `meta` keys Aesop itself reads: `width` (a number or a key of the
width addon's options), `iframed` (render inside an iframe), `mockDate`
(freeze `Date`) and `hotkeys` (`false` disables Aesop's hotkeys).

Other exports from `@lunelson/aesop`: `action(name)` logs events to the
actions panel, `linkTo(storyId)` navigates to another story, and
`useAesopContext()` exposes the UI state and its `dispatch`.

## Configuration

Everything is optional. Aesop reads these files:

| File                                | Runs in       | Purpose                                                    |
| ----------------------------------- | ------------- | ---------------------------------------------------------- |
| `.aesop/config.mjs`                 | CLI + browser | Options below                                              |
| `.aesop/components.{tsx,ts,jsx,js}` | Browser       | Global `Provider`, `StorySourceHeader`, `args`, `argTypes` |
| `.aesop/head.html`                  | Browser       | Extra markup appended to `<head>`                          |
| `vite.config.{js,mjs,ts}`           | CLI           | Your Vite config, merged under Aesop's                     |

```js
// .aesop/config.mjs
/** @type {import("@lunelson/aesop").UserConfig} */
export default {
  stories: ["src/**/*.stories.tsx", "docs/**/*.show.tsx"],
  addons: { width: { options: { phone: 390, tablet: 820 } } },
};
```

| Option                | Default                              | Notes                                                                        |
| --------------------- | ------------------------------------ | ---------------------------------------------------------------------------- |
| `stories`             | `"src/**/*.stories.{js,jsx,ts,tsx}"` | Glob or array of globs; `!` negates; `node_modules` is never searched        |
| `defaultStory`        | first story                          | Story ID shown at `/`                                                        |
| `storyOrder`          | alphabetical                         | `(ids) => ids`, or an array of IDs and `*` wildcards                         |
| `port`                | `61000`                              | Dev server port                                                              |
| `previewPort`         | `8080`                               | `aesop preview` port                                                         |
| `host`, `previewHost` | Vite's default                       | Bind address                                                                 |
| `hmrHost`, `hmrPort`  | same as the dev server               | Only needed behind proxies                                                   |
| `open`                | `true`                               | Open the browser on `serve`/`preview`                                        |
| `noWatch`             | `false`                              | Disable HMR and story-file watching                                          |
| `outDir`              | `"build"`                            | Build output                                                                 |
| `mode`                | Vite's default                       | Vite mode: `development` for `serve`, `production` for `build` and `preview` |
| `base`                | `undefined`                          | Public base path                                                             |
| `viteConfig`          | auto-detected                        | Path to a Vite config file                                                   |
| `appendToHead`        | `""`                                 | Markup appended to `<head>`                                                  |
| `expandStoryTree`     | `false`                              | Expand the sidebar tree initially                                            |
| `hotkeys`             | see `default-config.js`              | Arrays of key combos per action                                              |
| `addons`              | all enabled                          | See [Addons](#addons)                                                        |
| `i18n`                | see `default-config.js`              | `buildTooltip`: the tip printed after `aesop build`                          |
| `onDevServerStart`    | no-op                                | `(url) => void`                                                              |

Defaults live in
[`packages/aesop/lib/shared/default-config.js`](packages/aesop/lib/shared/default-config.js).
Your config is deep-merged over them; arrays replace rather than merge.

CLI flags override the config file:

| Command               | Flags                                                                                                                                  |
| --------------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| `serve` (alias `dev`) | `-h, --host`, `-p, --port`, `--stories`, `--theme`, `--config`, `--viteConfig`, `--base`, `--mode`, `--noWatch`, `--open`, `--no-open` |
| `build`               | `-o, --outDir`, `--stories`, `--theme`, `--config`, `--viteConfig`, `--base`, `--mode`                                                 |
| `preview`             | `-o, --outDir`, `-h, --host`, `-p, --port`, `--config`, `--viteConfig`, `--base`, `--mode`, `--open`, `--no-open`                      |

`--config` is the config folder (default `.aesop`), `--theme` sets the initial
theme (`light`, `dark` or `auto`), and `preview`'s `--host`/`--port` set
`previewHost`/`previewPort`.

### Addons

Every addon takes `enabled`. The rest of each addon's options:

| Addon     | Options                                                                                        |
| --------- | ---------------------------------------------------------------------------------------------- |
| `control` | `defaultState`: initial control values                                                         |
| `theme`   | `defaultState`: `"light"`, `"dark"` or `"auto"`                                                |
| `mode`    | `defaultState`: `"full"` or `"preview"` (story only, no UI)                                    |
| `rtl`     | `defaultState`: `boolean`                                                                      |
| `source`  | `defaultState`: `boolean`; `themeLight`, `themeDark`: Prism themes for the source panel        |
| `action`  | `defaultState`: initial logged actions                                                         |
| `width`   | `options`: named widths in pixels; `defaultState`: initial width in pixels (`0` is full width) |
| `aesop`   | none (the help button)                                                                         |

`width.options` replaces the default widths rather than merging with them.

Vite config notes: Aesop owns `root`, `configFile`, `server.port` and
`build.outDir`. Use absolute paths in plugins, because Aesop's Vite root is the
`lib/app` directory inside its package. If you add `@vitejs/plugin-react` (or the SWC variant)
yourself, Aesop uses yours instead of its default. `tsconfig` `paths` resolve
natively.

### Global provider

```tsx
// .aesop/components.tsx
import { ThemeState, type GlobalProvider } from "@lunelson/aesop";

export const Provider: GlobalProvider = ({ children, globalState }) => (
  <ThemeProvider dark={globalState.theme === ThemeState.Dark}>{children}</ThemeProvider>
);
```

The Provider's `config` prop is the browser slice of the config, typed as the exported `ClientConfig`: `stories`, `addons`, `hotkeys`, `defaultStory`, `base`, `mode`, `i18n`, `expandStoryTree` and `storyOrder`. CLI-only fields such as `port` or `outDir` are not included, and the browser no longer fills in fallback defaults for them.

### Programmatic API

```js
import build from "@lunelson/aesop/build";
import meta from "@lunelson/aesop/meta";
import preview from "@lunelson/aesop/preview";
import serve from "@lunelson/aesop/serve";

await serve({ port: 3000, open: false });
```

Each takes the same options as the CLI. `meta()` returns the same data as
`meta.json`, which `serve` hosts at `/meta.json` and `build` writes to `outDir`.

## Differences from Ladle

- **Names:** `@ladle/react` → `@lunelson/aesop`, `ladle` → `aesop`, `.ladle/`
  → `.aesop/`, `useLadleContext` → `useAesopContext`, and `ladle-` CSS classes
  and attributes → `aesop-`.
- **Removed:** MDX stories, MSW, the a11y addon, the SWC plugin fallback, the
  `dialog` export, `disableHttp2` and the website. [`CUTS.md`](CUTS.md) records
  each one and where it would plug back in.
- **Parsing:** stories are parsed with Oxc, so Flow-typed `.js` stories are no
  longer supported. Type-only exports are ignored rather than rejected, and
  `export default meta` works through `satisfies` and variables.
- **Config merging:** arrays in your config replace the defaults instead of
  merging index by index (Ladle used lodash `merge`).
- **Dev server:** Vite's own server replaces Koa, so HMR shares the HTTP port
  and two dev servers can run at once. Adding or removing story files, and
  fixing discovery errors, reloads the page without a restart.
- **Browser:** `--no-open` or `open: false` stops the browser opening
  (`"none"` still works).

## Development

The repo uses [Vite+](https://viteplus.dev) (`vp`) and pnpm.

```bash
vp install
vp check --fix   # format, lint, type check
vp test          # unit tests
vp run e2e       # build fixtures and run Playwright suites
```

## License

MIT. Copyright (c) Vojtech Miksu (Ladle) and Lu Nelson (Aesop). See
[`LICENSE`](LICENSE).
