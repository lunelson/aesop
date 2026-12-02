import type { ClientConfig } from "../../lib/app/exports";
import type { Config } from "../../lib/shared/types";

type Equal<A, B> =
  (<T>() => T extends A ? 1 : 2) extends <T>() => T extends B ? 1 : 2 ? true : false;

// `toClientConfig` owns the keys the browser sees.
export const clientKeys: Equal<
  keyof ClientConfig,
  | "stories"
  | "addons"
  | "hotkeys"
  | "defaultStory"
  | "base"
  | "mode"
  | "i18n"
  | "expandStoryTree"
  | "storyOrder"
> = true;

// Values keep the type the full config gives them.
export const sameValues: Equal<ClientConfig["addons"], Config["addons"]> = true;

declare const clientConfig: ClientConfig;

// @ts-expect-error - CLI-only: the dev server port
clientConfig.port;
// @ts-expect-error - CLI-only: the build output directory
clientConfig.outDir;
// @ts-expect-error - CLI-only: the user's Vite config path
clientConfig.viteConfig;
