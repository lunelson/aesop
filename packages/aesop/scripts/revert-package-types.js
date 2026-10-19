import fs from "fs";

const pkgJson = JSON.parse(
  fs.readFileSync("./packages/aesop/backup-package.json"),
);
// write updates to package.json
fs.writeFileSync(
  "./packages/aesop/package.json",
  JSON.stringify(pkgJson, null, 2),
);
// remove backup file
fs.rmSync("./packages/aesop/backup-package.json");
