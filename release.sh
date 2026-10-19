#!/bin/bash

set -eo pipefail

echo "Running release"

echo "Build @lunelson/aesop"
turbo run build --filter=@lunelson/aesop

echo "Update package.json"
node ./packages/aesop/scripts/update-package-types.js

echo "Generate Types":
pnpm --filter @lunelson/aesop types

echo "Changeset publish"
changeset publish

echo "Revert package.json"
node ./packages/aesop/scripts/revert-package-types.js
