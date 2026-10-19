import { createHash } from "crypto";

/**
 * @param entryData {import('../../../shared/types').EntryData}
 * @param enabled {boolean}
 */
const getStorySource = (entryData, enabled) => {
  if (!enabled) {
    return "export const storySource = {}";
  }
  /** @type {{[key: string]: string}} */
  const storySource = {};
  /** @type {{[key: string]: string}} */
  const fileSourceCodes = {};
  Object.keys(entryData).forEach((entry) => {
    const fileHash = createHash("sha256")
      .update(entryData[entry].storySource, "utf8")
      .digest("hex")
      .slice(0, 8);
    fileSourceCodes[fileHash] = encodeURIComponent(entryData[entry].storySource);
    entryData[entry].stories.forEach(({ storyId }) => {
      storySource[storyId] = fileHash;
    });
  });

  const fileSources = Object.entries(fileSourceCodes)
    .map(([fileHash, code]) => `  ${JSON.stringify(fileHash)}: ${JSON.stringify(code)},`)
    .join("\n");
  const storyToSource = Object.entries(storySource)
    .map(
      ([storyId, fileHash]) =>
        `  ${JSON.stringify(storyId)}: fileSourceCodes[${JSON.stringify(fileHash)}],`,
    )
    .join("\n");
  return `let fileSourceCodes = {\n${fileSources}\n};\nexport let storySource = {\n${storyToSource}\n};\n`;
};

export default getStorySource;
