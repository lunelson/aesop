import { test, expect } from "vite-plus/test";

import getGeneratedList, { getErrorList } from "../lib/cli/stories/generate/get-generated-list.js";
import { getEntryData } from "../lib/cli/stories/parse/get-entry-data.js";
import defaultConfig from "../lib/shared/default-config.js";
import { PACKAGE_ROOT } from "./package-root";

const APP_ID = "abc123";

test("Single file with two stories", async () => {
  const entryData = await getEntryData(["tests/fixtures/animals.stories.tsx"], PACKAGE_ROOT);
  const list = getGeneratedList(entryData, ".aesop", defaultConfig, APP_ID);
  expect(list).toMatchSnapshot();
});

test("Capital letters in story names converted into delimiters", async () => {
  const entryData = await getEntryData(["tests/fixtures/capitalization.stories.tsx"], PACKAGE_ROOT);
  const list = getGeneratedList(entryData, ".aesop", defaultConfig, APP_ID);
  expect(list).toMatchSnapshot();
});

test("Capital letters in the filename converted into delimiters", async () => {
  const entryData = await getEntryData(
    ["tests/fixtures/filenameCapitalization.stories.tsx"],
    PACKAGE_ROOT,
  );
  const list = getGeneratedList(entryData, ".aesop", defaultConfig, APP_ID);
  expect(list).toMatchSnapshot();
});

test("Turn file name delimiters into spaces and levels correctly", async () => {
  const entryData = await getEntryData(
    ["tests/fixtures/our-animals--mammals.stories.tsx"],
    PACKAGE_ROOT,
  );
  const list = getGeneratedList(entryData, ".aesop", defaultConfig, APP_ID);
  expect(list).toMatchSnapshot();
});

test("Default title is used instead of the file name", async () => {
  const entryData = await getEntryData(["tests/fixtures/default-title.stories.tsx"], PACKAGE_ROOT);
  const list = getGeneratedList(entryData, ".aesop", defaultConfig, APP_ID);
  expect(list).toMatchSnapshot();
});

test("Story name replaces named export as a story name", async () => {
  const entryData = await getEntryData(["tests/fixtures/storyname.stories.tsx"], PACKAGE_ROOT);
  const list = getGeneratedList(entryData, ".aesop", defaultConfig, APP_ID);
  expect(list).toMatchSnapshot();
});

test("Extract default meta", async () => {
  const entryData = await getEntryData(["tests/fixtures/default-meta.stories.tsx"], PACKAGE_ROOT);
  const list = getGeneratedList(entryData, ".aesop", defaultConfig, APP_ID);
  expect(list).toMatchSnapshot();
});

test("Extract and merge story meta", async () => {
  const entryData = await getEntryData(["tests/fixtures/story-meta.stories.tsx"], PACKAGE_ROOT);
  const list = getGeneratedList(entryData, ".aesop", defaultConfig, APP_ID);
  expect(list).toMatchSnapshot();
});

test("Every referenced story component is declared, including non-ASCII names", async () => {
  const entryData = await getEntryData(["tests/fixtures/non-ascii.stories.tsx"], PACKAGE_ROOT);
  const list = getGeneratedList(entryData, ".aesop", defaultConfig, APP_ID);
  const declared = new Set([...list.matchAll(/^const (\S+) = lazy/gmu)].map((m) => m[1]));
  const referenced = [...list.matchAll(/component: (\S+?),/gu)].map((m) => m[1]);
  expect(referenced).toHaveLength(3);
  for (const name of referenced) expect(declared).toContain(name);
  expect(Object.keys(entryData["tests/fixtures/non-ascii.stories.tsx"].stories)).toHaveLength(3);
  expect(entryData["tests/fixtures/non-ascii.stories.tsx"].stories.map((s) => s.storyId)).toEqual([
    "non-ascii--émile",
    "non-ascii--ørsted",
    "non-ascii--жук",
  ]);
});

test("The error list exports the same names, including appId", () => {
  const list = getErrorList("Story discovering failed", defaultConfig, APP_ID);
  expect(list).toContain('export const errorMessage = "Story discovering failed";');
  expect(list).toContain('export const appId = "abc123";');
  const names = ["config", "stories", "storySource", "Provider", "StorySourceHeader"];
  for (const name of [...names, "args", "argTypes"]) {
    expect(list).toMatch(new RegExp(`export (const|let) ${name}\\b`));
  }
});
