# Aesop

Hard fork of Ladle (a React component workbench). The published package is
`packages/aesop`; `packages/example` is a playground and `e2e/*` are Playwright
fixtures, one per feature area.

## Verification loop

The repo uses Vite+ (`vp`); docs are in `node_modules/vite-plus/docs`.

1. `vp check --fix` — format, lint and type check. Fix what it reports. This
   also checks `packages/aesop/tests/types/*.types.tsx`: compile-time-only
   tests that are never run, using `@ts-expect-error` to assert bad usage fails.
2. `vp test` — unit tests in `packages/aesop/tests`. `vp test -u` rewrites
   codegen snapshots; read the snapshot diff before accepting it.
3. `CI=1 vp run e2e` — builds, then runs every fixture's suite in dev and prod
   mode. Run it for changes under `lib/cli` or `lib/app`. First run needs
   `vp exec playwright install chromium`. For one fixture:
   `cd e2e/<name> && vp run test-dev`.

## Layout and boundaries

- `lib/cli` is Node-side plain JS with JSDoc types (type-checked). It runs
  Vite with `configFile: false` and the Vite root set to `lib/app`, so story
  paths are relative to the user's cwd, never to the root. The app modules the
  CLI imports into generated code are named in `lib/cli/get-app-root.js`.
- `lib/app` is the browser UI, shipped as TSX source and compiled by the user's
  Vite. It reads stories from the `virtual:generated-list` module that
  `lib/cli/stories` generates from parsed story files: `parse/` turns story
  files into entry data, `generate/` turns entry data into the module (its
  types are in `generated-list.d.ts` there) and `meta.json`.
- Story IDs are built and read only through `lib/shared/story-id.js`.
- `lib/shared` is imported by both sides; keep it free of Node and DOM APIs.
  `lib/shared/types.ts` owns the shared types; `lib/app/exports.ts`
  re-exports the public ones.
- Package code imports from `vite`; `vite-plus` is repo tooling only (tests
  import from `vite-plus/test`).

## Cuts

`CUTS.md` records every feature removed from Ladle and where it would plug
back in. Add an entry when removing a feature; start there when restoring one.

## Releases

Pushing a `v<version>` tag matching `packages/aesop/package.json` triggers
`.github/workflows/release.yml`, which runs the full check/test/e2e suite,
stages `@lunelson/aesop` on npm via OIDC Trusted Publishing with provenance
(`npm stage publish --provenance`, `--tag next` for prerelease versions — then
approve with 2FA on npmjs.com or via `npm stage approve`), and creates a GitHub
Release with generated notes. `./release.sh` is for local dry-runs (`./release.sh --dry-run`)
or the one-time bootstrap publish before configuring the Trusted Publisher on
npmjs.com; run it only when the user asks. The package's `prepack` script emits
declarations into `packages/aesop/typings-for-build` whenever it is packed or
published, and `publishConfig` in `packages/aesop/package.json` points the
published types there; check the result with `vp pm pack -- --dry-run`.
