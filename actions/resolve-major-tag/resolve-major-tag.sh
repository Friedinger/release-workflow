#!/usr/bin/env bash
set -eo pipefail

unprefixed="${TAG#"$TAG_PREFIX"}"
if [ "$unprefixed" = "$TAG" ] && [ -n "$TAG_PREFIX" ]; then
  echo "::error::The tag $TAG does not start with the prefix '$TAG_PREFIX'"
  exit 1
fi
LC_ALL=C
number='(0|[1-9][0-9]*)'
prerelease_identifier="($number|[0-9]*[A-Za-z-][0-9A-Za-z-]*)"
build_identifier='[0-9A-Za-z-]+'
version_core="$number(\.$number(\.$number)?)?"
prerelease_suffix="-$prerelease_identifier(\.$prerelease_identifier)*"
build_suffix="\+$build_identifier(\.$build_identifier)*"
version_pattern="^$version_core($prerelease_suffix)?($build_suffix)?$"
if [[ ! "$unprefixed" =~ $version_pattern ]]; then
  echo "::error::The tag $TAG does not contain a valid version"
  exit 1
fi
echo "version-pattern=$version_pattern" >> "$GITHUB_OUTPUT"
echo "major-tag=$TAG_PREFIX${unprefixed%%[.+-]*}" >> "$GITHUB_OUTPUT"
