#!/usr/bin/env bash
set -eo pipefail

single_line_template="${TEMPLATE//[$'\n\r']/}"
template="${single_line_template:-$DEFAULT_TEMPLATE}"
echo "value=${template//\{version\}/$VERSION}" >> "$GITHUB_OUTPUT"
