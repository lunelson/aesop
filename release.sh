#!/bin/bash
# usage: ./release.sh [publish flags], e.g. ./release.sh --tag next --dry-run

set -eo pipefail

node ./packages/aesop/scripts/update-package-types.js
trap 'node ./packages/aesop/scripts/revert-package-types.js' EXIT

vp run @lunelson/aesop#types
cd packages/aesop
vp pm publish --no-git-checks "$@"
