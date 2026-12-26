#!/usr/bin/env bash
set -eo pipefail

stable_release_tags="$(gh api --paginate "repos/$GITHUB_REPOSITORY/releases?per_page=100" \
  --jq '.[] | select((.draft or .prerelease) | not) | .tag_name')"
newer_tag="$(jq --raw-input --raw-output --null-input '
  def numeric_or_text: if test("^[0-9]+$") then tonumber else . end;
  def prerelease_precedence:
    if . == null then [1] else [0] + (split(".") | map(numeric_or_text)) end;
  def semver_precedence:
    select(startswith(env.TAG_PREFIX))
    | .[(env.TAG_PREFIX | length):]
    | select(test(env.VERSION_PATTERN))
    | capture("^(?<major>[0-9]+)(\\.(?<minor>[0-9]+))?(\\.(?<patch>[0-9]+))?(-(?<prerelease>[^+]+))?(\\+.*)?$")
    | ([.major, .minor // "0", .patch // "0"] | map(tonumber)) + [.prerelease | prerelease_precedence];

  (env.TAG | semver_precedence) as $current
  | [inputs | {tag: ., precedence: semver_precedence}]
  | map(select(.precedence[0] == $current[0] and .precedence > $current))
  | max_by(.precedence).tag // ""
' <<< "$stable_release_tags")"
echo "newer-tag=$newer_tag" >> "$GITHUB_OUTPUT"
