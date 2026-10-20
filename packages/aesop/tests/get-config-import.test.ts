import { test, expect } from "vite-plus/test";

import getConfigImport, { toClientConfig } from "../lib/cli/stories/generate/get-config-import.js";
import defaultConfig from "../lib/shared/default-config.js";
import merge from "../lib/shared/merge.js";
import type { Config } from "../lib/shared/types";

const evaluate = (code: string): ReturnType<typeof toClientConfig> =>
  // oxlint-disable-next-line typescript/no-implied-eval
  new Function(code.replace("export let config =", "return"))();

const withOrder = (storyOrder: Config["storyOrder"]) =>
  evaluate(getConfigImport(merge(defaultConfig, { storyOrder }) as Config));

test("emits the client slice of the merged config", () => {
  const config = evaluate(getConfigImport(defaultConfig));
  expect(config.stories).toBe(defaultConfig.stories);
  expect(config.hotkeys).toEqual(defaultConfig.hotkeys);
  expect(config.addons.width.options).toEqual(defaultConfig.addons.width.options);
  expect(config).not.toHaveProperty("port");
});

test("storyOrder functions become code in every syntax", () => {
  const ids = ["b", "a"];
  expect((withOrder((s) => [...s].reverse()).storyOrder as Function)(ids)).toEqual(["a", "b"]);
  expect(
    (
      withOrder(function (s: string[]) {
        return s.slice(1);
      }).storyOrder as Function
    )(ids),
  ).toEqual(["a"]);
  const shorthand = {
    storyOrder(this: void, s: string[]) {
      return s.slice(0, 1);
    },
  };
  expect((withOrder(shorthand.storyOrder).storyOrder as Function)(ids)).toEqual(["b"]);
});

test("storyOrder arrays stay data", () => {
  expect(withOrder(["a--*", "b--c"]).storyOrder).toEqual(["a--*", "b--c"]);
});
