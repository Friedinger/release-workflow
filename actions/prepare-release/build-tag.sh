#!/usr/bin/env bash
set -eo pipefail

if [[ ! "$TAG_PREFIX" =~ ^[A-Za-z0-9._/-]*$ ]]; then
  echo "::error::The tag prefix contains unsupported characters: '$TAG_PREFIX'"
  exit 1
fi
tag="$TAG_PREFIX$VERSION"
if ! git check-ref-format "refs/tags/$tag"; then
  echo "::error::The tag is not a valid Git tag name: '$tag'"
  exit 1
fi
echo "tag=$tag" >> "$GITHUB_OUTPUT"
