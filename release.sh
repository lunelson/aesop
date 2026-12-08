#!/bin/bash
# Local publish / dry-run helper (e.g. one-time initial bootstrap before
# configuring npm OIDC Trusted Publishing, or `./release.sh --dry-run`).
# Normal releases are published by `.github/workflows/release.yml` on `v*` tags.

set -eo pipefail

vp pm publish --filter @lunelson/aesop --no-git-checks "$@"
