#!/bin/bash
# usage: ./release.sh [publish flags], e.g. ./release.sh --tag next --dry-run

set -eo pipefail

cd packages/aesop
vp pm publish --no-git-checks "$@"
