import { test, expect } from "vite-plus/test";

import resolveOpen from "../lib/cli/resolve-open.js";

test("opens by default", () => {
  expect(resolveOpen(undefined, true)).toBe(true);
});

test("--no-open and open: false turn it off", () => {
  expect(resolveOpen(undefined, false)).toBe(false);
  expect(resolveOpen(true, false)).toBe(false);
});

test('legacy open: "none" turns it off', () => {
  expect(resolveOpen(undefined, "none")).toBe(false);
  expect(resolveOpen("none", true)).toBe(false);
});

test("Vite server.open settings are kept when opening is enabled", () => {
  expect(resolveOpen("/?story=a--b", true)).toBe("/?story=a--b");
  expect(resolveOpen(false, true)).toBe(false);
});
