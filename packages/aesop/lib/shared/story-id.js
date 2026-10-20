// Story IDs are kebab-case levels joined by "--", e.g. `our-animals--mammals--dog`:
// the file ID (or default title) levels, then the story name.

export const storyDelimiter = "-";
export const storyEncodeDelimiter = "$";
const levelSeparator = `${storyDelimiter}${storyDelimiter}`;

// BUT preserving delimiters --
const wordSeparators = /[\s\u2000-\u206F\u2E00-\u2E7F\\'!"#$%&()*+,.\/:;<=>?@\[\]^_`{|}~]+/;

/**
 * @param {string} str
 */
export const kebabCase = (str) => {
  return str
    .replace(
      /[A-Z\u00C0-\u00D6\u00D9-\u00DD]+(?![a-z])|[A-Z\u00C0-\u00D6\u00D9-\u00DD]/g,
      ($, ofs) => (ofs ? "-" : "") + $.toLowerCase(),
    )
    .replace(/\s-/g, "-")
    .trim()
    .split(wordSeparators)
    .join("-")
    .toLocaleLowerCase();
};

/**
 * @param {string} title
 */
export const titleToFileId = (title) =>
  title
    .toLocaleLowerCase()
    .replace(/\s*\/\s*/g, levelSeparator)
    .replace(/\s+/g, storyDelimiter);

/**
 * @param {string} filename
 */
export const getFileId = (filename) => {
  const pathParts = filename.split("/");
  return pathParts[pathParts.length - 1].split(".")[0];
};

/**
 * @param {string} namespace file ID or default title
 * @param {string} storyName
 */
export const toStoryId = (namespace, storyName) =>
  `${kebabCase(namespace)}${levelSeparator}${kebabCase(storyName)}`;

/**
 * Identifier the generated module uses for a story's component.
 * @param {string} fileId
 * @param {string} namedExport
 */
export const getEncodedStoryName = (fileId, namedExport) => {
  return `${fileId}${storyEncodeDelimiter}${storyEncodeDelimiter}${namedExport}`
    .toLocaleLowerCase()
    .replace(new RegExp(storyDelimiter, "g"), storyEncodeDelimiter);
};

/**
 * @param {string} storyId
 */
export const storyIdLevels = (storyId) => storyId.split(levelSeparator);

/**
 * Display name of one ID level: `our-animals` -> `Our animals`.
 * @param {string} level
 */
export const levelName = (level) => {
  const words = level.replace(/-/g, " ");
  return words.charAt(0).toUpperCase() + words.slice(1);
};

/**
 * @param {string} storyId
 * @returns {{name: string; levels: string[]}}
 */
export const storyIdToMeta = (storyId) => {
  const parts = storyIdLevels(storyId).map(levelName);
  return {
    name: /** @type {string} */ (parts.pop()),
    levels: parts,
  };
};

/**
 * Document title for a story: `our-animals--dog` -> `Dog - Our animals`.
 * @param {string} storyId
 */
export const storyIdToTitle = (storyId) =>
  storyId ? storyIdLevels(storyId).reverse().map(levelName).join(" - ") : "";
