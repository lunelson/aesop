import fs from "fs";
import path from "path";

import debugFactory from "debug";
import { glob } from "tinyglobby";
import { normalizePath } from "vite";

import { getFileId } from "../../../shared/story-id.js";
import getDefaultExport from "./get-default-export.js";
import getNamedExports from "./get-named-exports.js";
import getStorynameAndMeta from "./get-storyname-and-meta.js";
import parseSource from "./parse-source.js";

const debug = debugFactory("aesop:vite");

/**
 * @param entryData {import('../../../shared/types').EntryData}
 */
const detectDuplicateStoryNames = (entryData) => {
  /** @type {{[key: string]: [string, string]}} */
  const stories = {};
  Object.keys(entryData).forEach((entry) => {
    entryData[entry].stories.forEach((story) => {
      if (Object.hasOwn(stories, story.storyId)) {
        throw Error(
          `
There are two stories with the same ID ${story.storyId} as a result
of normalized file name and story name combination.

  - ${entry}: ${story.namedExport}
  - ${stories[story.storyId][0]}: ${stories[story.storyId][1]}

Story IDs need to be unique.
`,
        );
      } else {
        stories[story.storyId] = [entry, story.namedExport];
      }
    });
  });
};

/**
 * Story file paths relative to the working directory, never inside
 * `node_modules` (where a broad glob would otherwise follow every package).
 * @param {import('../../../shared/types').Config["stories"]} stories
 */
export const findStoryFiles = (stories) => glob(stories, { ignore: ["**/node_modules/**"] });

/**
 * Parses and validates the given story files. Throws on parse errors and
 * duplicate story IDs.
 * @param {string[]} files story file paths relative to the working directory
 */
export const parseStories = async (files) => {
  const entryData = await getEntryData(files);
  detectDuplicateStoryNames(entryData);
  return entryData;
};

/**
 * Finds, parses and validates every story file. Throws on parse errors and
 * duplicate story IDs.
 * @param {import('../../../shared/types').Config["stories"]} stories
 */
export const discoverStories = async (stories) => parseStories(await findStoryFiles(stories));

/**
 * @param {string[]} entries story file paths relative to `root`
 * @param {string} [root]
 */
export const getEntryData = async (entries, root = process.cwd()) => {
  /**
   * @type {import('../../../shared/types').EntryData}
   */
  const entryData = {};
  entries.sort();
  for (let entry of entries) {
    debug(`Parsing ${entry}`);
    entryData[entry] = await getSingleEntry(entry, root);
  }
  return entryData;
};

/**
 * @param {string} entry story file path relative to `root`
 * @param {string} root
 */
export const getSingleEntry = async (entry, root) => {
  const sourcePath = normalizePath(path.join(root, entry));
  // fs.promises.readFile is much slower and we don't mind hogging
  // the whole CPU core since this is blocking everything else
  const code = fs.readFileSync(sourcePath, "utf8");
  /** @type {import('../../../shared/types').ParsedStoriesResult} */
  const result = {
    entry,
    sourcePath,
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
