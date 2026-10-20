import { test, expect } from "vite-plus/test";

import { getSingleEntry } from "../../lib/cli/stories/parse/get-entry-data.js";
import { PACKAGE_ROOT } from "../package-root";

test("Single file with two stories", async () => {
  const entryData = await getSingleEntry("tests/fixtures/animals.stories.tsx", PACKAGE_ROOT);
  expect(entryData).toMatchSnapshot();
});

test("Capital letters in story names converted into delimiters", async () => {
  const entryData = await getSingleEntry("tests/fixtures/capitalization.stories.tsx", PACKAGE_ROOT);
  expect(entryData).toMatchSnapshot();
});

test("Capital letters in the filename converted into delimiters", async () => {
  const entryData = await getSingleEntry(
    "tests/fixtures/filenameCapitalization.stories.tsx",
    PACKAGE_ROOT,
  );
  expect(entryData).toMatchSnapshot();
});

test("Turn file name delimiters into spaces and levels correctly", async () => {
  const entryData = await getSingleEntry(
    "tests/fixtures/our-animals--mammals.stories.tsx",
    PACKAGE_ROOT,
  );
  expect(entryData).toMatchSnapshot();
});

test("Default title is used instead of the file name", async () => {
  const entryData = await getSingleEntry("tests/fixtures/default-title.stories.tsx", PACKAGE_ROOT);
  expect(entryData).toMatchSnapshot();
});

test("Story name replaces named export as a story name", async () => {
  const entryData = await getSingleEntry("tests/fixtures/storyname.stories.tsx", PACKAGE_ROOT);
  expect(entryData).toMatchSnapshot();
});

test("Extract default meta", async () => {
  const entryData = await getSingleEntry("tests/fixtures/default-meta.stories.tsx", PACKAGE_ROOT);
  expect(entryData).toMatchSnapshot();
});

test("Extract and merge story meta", async () => {
  const entryData = await getSingleEntry("tests/fixtures/story-meta.stories.tsx", PACKAGE_ROOT);
  expect(entryData).toMatchSnapshot();
});
