import { preparePackageJsonForPublish } from "./package-types-helpers.js";
import fs from "fs";

const pkgJson = JSON.parse(fs.readFileSync("./packages/aesop/package.json"));
// write out old package.json to a temp file that won't be published
fs.writeFileSync(
  "./packages/aesop/backup-package.json",
  JSON.stringify(pkgJson, null, 2),
);
// update existing package.json
preparePackageJsonForPublish(pkgJson);
// write updates to package.json
fs.writeFileSync(
  "./packages/aesop/package.json",
  JSON.stringify(pkgJson, null, 2),
);
