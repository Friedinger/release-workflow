#!/usr/bin/env bash
set -eo pipefail

version="${INPUT_VERSION#[vV]}"
LC_ALL=C
number='(0|[1-9][0-9]*)'
prerelease_identifier="($number|[0-9]*[A-Za-z-][0-9A-Za-z-]*)"
build_identifier='[0-9A-Za-z-]+'
version_core="$number\.$number\.$number"
prerelease_suffix="-$prerelease_identifier(\.$prerelease_identifier)*"
build_suffix="\+$build_identifier(\.$build_identifier)*"
semver="^$version_core($prerelease_suffix)?($build_suffix)?$"
if [[ ! "$version" =~ $semver ]]; then
  echo "::error::Version is not a valid semver: '$INPUT_VERSION'"
  exit 1
fi
without_build_metadata="${version%%+*}"
[[ "$without_build_metadata" == *-* ]] && prerelease=true || prerelease=false
echo "version=$version" >> "$GITHUB_OUTPUT"
echo "prerelease=$prerelease" >> "$GITHUB_OUTPUT"
