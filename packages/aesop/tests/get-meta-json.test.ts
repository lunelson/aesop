import { test, expect, vi } from "vite-plus/test";

import { getMetaJsonString, getMetaJson } from "../lib/cli/stories/generate/get-meta-json.js";
import { getEntryData } from "../lib/cli/stories/parse/get-entry-data.js";
import { PACKAGE_ROOT } from "./package-root";

test("Single file with two stories", async () => {
  const entryData = await getEntryData(["tests/fixtures/animals.stories.tsx"], PACKAGE_ROOT);
  const list = getMetaJsonString(entryData);
  expect(list).toMatchSnapshot();
});

test("Capital letters in story names converted into delimiters", async () => {
  const entryData = await getEntryData(["tests/fixtures/capitalization.stories.tsx"], PACKAGE_ROOT);
  const list = getMetaJsonString(entryData);
  expect(list).toMatchSnapshot();
});

test("Capital letters in the filename converted into delimiters", async () => {
  const entryData = await getEntryData(
    ["tests/fixtures/filenameCapitalization.stories.tsx"],
    PACKAGE_ROOT,
  );
  const list = getMetaJsonString(entryData);
  expect(list).toMatchSnapshot();
});

test("Turn file name delimiters into spaces and levels correctly", async () => {
  const entryData = await getEntryData(
    ["tests/fixtures/our-animals--mammals.stories.tsx"],
    PACKAGE_ROOT,
  );
  const list = getMetaJsonString(entryData);
  expect(list).toMatchSnapshot();
});

test("Default title is used instead of the file name", async () => {
  const entryData = await getEntryData(["tests/fixtures/default-title.stories.tsx"], PACKAGE_ROOT);
  const list = getMetaJsonString(entryData);
  expect(list).toMatchSnapshot();
});

test("Story name replaces named export as a story name", async () => {
  const entryData = await getEntryData(["tests/fixtures/storyname.stories.tsx"], PACKAGE_ROOT);
  const list = getMetaJsonString(entryData);
  expect(list).toMatchSnapshot();
});

test("Extract default meta", async () => {
  const entryData = await getEntryData(["tests/fixtures/default-meta.stories.tsx"], PACKAGE_ROOT);
  const list = getMetaJsonString(entryData);
  expect(list).toMatchSnapshot();
});

test("Extract and merge story meta", async () => {
  const entryData = await getEntryData(["tests/fixtures/story-meta.stories.tsx"], PACKAGE_ROOT);
  const list = getMetaJsonString(entryData);
  expect(list).toMatchSnapshot();
});

test("Test multiple stories", async () => {
  const entryData = await getEntryData(
    ["tests/fixtures/storyname.stories.tsx", "tests/fixtures/story-meta.stories.tsx"],
    PACKAGE_ROOT,
  );
  const list = getMetaJson(entryData);
  expect(list).toMatchSnapshot();
});

test("Warns about a story file without story exports", async () => {
  const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
  const entryData = await getEntryData(["tests/fixtures/no-exports.stories.tsx"], PACKAGE_ROOT);
  expect(entryData["tests/fixtures/no-exports.stories.tsx"].stories).toEqual([]);
  expect(warn).toHaveBeenCalledWith(expect.stringContaining("has no story exports"));
  warn.mockRestore();
});
