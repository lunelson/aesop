import { expect, test } from "vite-plus/test";

import merge from "../lib/shared/merge.js";

test("deep-merges plain objects", () => {
  expect(merge({ a: { b: 1, c: 2 } }, { a: { c: 3 } })).toEqual({ a: { b: 1, c: 3 } });
});

test("replaces arrays instead of merging them by index", () => {
  expect(merge({ keys: ["/", "meta+p"] }, { keys: ["ctrl+k"] })).toEqual({ keys: ["ctrl+k"] });
});

test("skips undefined source values", () => {
  expect(merge({ port: 61000 }, { port: undefined })).toEqual({ port: 61000 });
});

test("does not mutate or share plain-object branches with its inputs", () => {
  const defaults = { addons: { theme: { defaultState: "light" } } };
  const result = merge(defaults, {});
  result.addons.theme.defaultState = "dark";
  expect(defaults.addons.theme.defaultState).toBe("light");
});

test("keeps non-plain values by reference", () => {
  const plugin = new (class Plugin {})();
  const fn = () => 0;
  const result = merge(
    { plugins: [] as object[], storyOrder: () => 1 },
    { plugins: [plugin], storyOrder: fn },
  );
  expect(result.plugins[0]).toBe(plugin);
  expect(result.storyOrder).toBe(fn);
});
