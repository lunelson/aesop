import fs from "fs";
import path from "path";

import debugFactory from "debug";
import { glob } from "tinyglobby";

import { getFileId } from "../../../shared/story-id.js";
import parseSource from "../parse-source.js";
import { detectDuplicateStoryNames, IMPORT_ROOT } from "../utils.js";
import getDefaultExport from "./get-default-export.js";
import getNamedExports from "./get-named-exports.js";
import getStorynameAndMeta from "./get-storyname-and-meta.js";

const debug = debugFactory("aesop:vite");

/**
 * Story file paths relative to the working directory.
 * @param {string | string[]} stories
 */
export const findStoryFiles = (stories) => glob(stories);

/**
 * Finds, parses and validates every story file. Throws on parse errors and
 * duplicate story IDs.
 * @param {string | string[]} stories
 */
export const discoverStories = async (stories) => {
  const entryData = await getEntryData(await findStoryFiles(stories));
  detectDuplicateStoryNames(entryData);
  return entryData;
};

/**
 * @param {string[]} entries
 */
export const getEntryData = async (entries) => {
  /**
   * @type {import('../../../shared/types').EntryData}
   */
  const entryData = {};
  entries.sort();
  for (let entry of entries) {
    debug(`Parsing ${entry}`);
    entryData[entry] = await getSingleEntry(entry);
  }
  return entryData;
};

/**
 * @param {string} entry
 */
export const getSingleEntry = async (entry) => {
  // fs.promises.readFile is much slower and we don't mind hogging
  // the whole CPU core since this is blocking everything else
  const code = fs.readFileSync(path.join(IMPORT_ROOT, entry), "utf8");
  /** @type {import('../../../shared/types').ParsedStoriesResult} */
  const result = {
    entry,
    stories: [],
    exportDefaultProps: { title: undefined, meta: undefined },
    namedExportToMeta: {},
    namedExportToStoryName: {},
    storyParams: {},
    storySource: code.replace(/\r/g, ""),
    fileId: getFileId(entry),
  };
  const parsed = parseSource(code, entry);
  getStorynameAndMeta(result, parsed);
  getDefaultExport(result, parsed);
  getNamedExports(result, parsed);
  if (result.stories.length === 0) {
    console.warn(`Warning: ${entry} has no story exports.`);
  }
  debug(`Parsed data for ${entry}:`);
  // make story order deterministic
  result.stories = result.stories.sort((a, b) => {
    if (a.storyId < b.storyId) return -1;
    if (a.storyId > b.storyId) return 1;
    return 0;
  });
  debug(result);
  return result;
};
