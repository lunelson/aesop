import fs from "fs";
import path from "path";

/**
 * Total size of the files in a directory tree, in megabytes.
 * @param {string} directoryPath
 */
const getFolderSize = (directoryPath) => {
  let totalSize = 0;
  for (const entry of fs.readdirSync(directoryPath, { recursive: true, withFileTypes: true })) {
    if (entry.isFile()) totalSize += fs.statSync(path.join(entry.parentPath, entry.name)).size;
  }
  return (totalSize / 1024 / 1024).toFixed(2);
};

export default getFolderSize;
