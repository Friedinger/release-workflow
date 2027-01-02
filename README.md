# Release Workflow

[![Release](https://img.shields.io/github/v/release/Friedinger/release-workflow?style=flat-square&color=blue)](https://github.com/Friedinger/release-workflow/releases)
[![Build Status](https://img.shields.io/github/actions/workflow/status/Friedinger/release-workflow/check-release.yml?style=flat-square&label=Check%20and%20Release&color=lime)](https://github.com/Friedinger/release-workflow/actions/workflows/check-release.yml)
[![Last Commit](https://img.shields.io/github/last-commit/Friedinger/release-workflow?style=flat-square&color=orange)](https://github.com/Friedinger/release-workflow/commits/main)
[![License: MIT](https://img.shields.io/github/license/Friedinger/release-workflow?style=flat-square&color=yellow)](LICENSE)

Reusable GitHub Actions workflows for releasing projects.

## Workflows

| Workflow                       | Purpose                                                |
| ------------------------------ | ------------------------------------------------------ |
| `action-release.yml`           | Creates a release, as draft by default                 |
| `action-major-release-tag.yml` | Moves the major tag (e.g. `v1`) to a published release |

Node actions that commit their built `dist/` are released with [node-action-workflow](https://github.com/Friedinger/node-action-workflow). Versions are accepted with or without `v` prefix. Releases are only allowed from the default branch. The summary of the workflow run links to the created release.

## Usage

```yaml
name: Release
run-name: Release ${{ inputs.version }}

on:
  workflow_dispatch:
    inputs:
      version:
        description: "The version to release (e.g., 1.2.3 or v1.2.3)."
        required: true

jobs:
  release:
    uses: Friedinger/release-workflow/.github/workflows/action-release.yml@f409ee2b45968f91d5d9e83357338ca3b22278a7 # v2.1.0
    permissions:
      contents: write
    with:
      version: ${{ inputs.version }}
```

## Inputs

The release workflow accepts these optional inputs in addition to `version`. `{version}` is replaced with the version without `v` prefix.

| Input                    | Default         | Purpose                                                                |
| ------------------------ | --------------- | ---------------------------------------------------------------------- |
| `tag-prefix`             | `v`             | Prefix of the release tag, may be empty, e.g. `app-v` for `app-v1.2.3` |
| `release-title`          | `🔖 v{version}` | Title of the release                                                   |
| `draft`                  | `true`          | Creates the release as draft, so it has to be published manually       |
| `generate-release-notes` | `false`         | Generates the release notes from the merged pull requests              |
| `artifact-pattern`       |                 | Attaches the matching artifacts of the workflow run to the release     |

```yaml
with:
  version: ${{ inputs.version }}
  release-title: "my-project {version}"
```

A tag prefix lets several components of one repository be released separately. The release title keeps its default, so set it together with the prefix. `action-major-release-tag.yml` accepts `tag-prefix` too and moves the major tag with the same prefix (e.g. `app-v1`). It keeps the major tag if a newer release of the same major version is already published. Prefixes may contain letters, digits, `.`, `_`, `/` and `-`.

```yaml
with:
  version: ${{ inputs.version }}
  tag-prefix: "app-v"
  release-title: "app {version}"
```

To attach files to the release, upload them as artifacts in an earlier job and pass a glob pattern that matches their names. An artifact uploaded with `archive: false` is attached as the file itself, any other artifact as a zip file. The release fails if no artifact matches.

```yaml
jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
      - run: ./build.sh
      - uses: actions/upload-artifact@cf430e030ddbb5b0abf93d22962f4752f3646cd9 # v7.0.2
        with:
          path: my-app.apk
          archive: false

  release:
    needs: build
    uses: Friedinger/release-workflow/.github/workflows/action-release.yml@f409ee2b45968f91d5d9e83357338ca3b22278a7 # v2.1.0
    permissions:
      contents: write
    with:
      version: ${{ inputs.version }}
      artifact-pattern: my-app*
```

Line breaks in the release title are removed, because a release title is a single line.

## Actions

`actions/prepare-release` checks and normalizes a version inside your own job, for example before a build. The release workflow uses it too. It fails if the version is not a valid semver, the tag already exists or the ref is not the default branch.

| Input              | Purpose                                                             |
| ------------------ | ------------------------------------------------------------------- |
| `version`          | The version to release, with or without `v` prefix                  |
| `tag-prefix`       | The prefix of the release tag, `v` by default, may be empty         |
| `allow-any-branch` | Allows other branches than the default branch, only meant for tests |

| Output       | Purpose                                      |
| ------------ | -------------------------------------------- |
| `version`    | The version without `v` prefix               |
| `prerelease` | Whether the version is a semver prerelease   |
| `tag`        | The release tag, the version with the prefix |

```yaml
steps:
  - name: Prepare release
    id: release
    uses: Friedinger/release-workflow/actions/prepare-release@f409ee2b45968f91d5d9e83357338ca3b22278a7 # v2.1.0
    with:
      version: ${{ inputs.version }}

  - name: Build
    env:
      VERSION: ${{ steps.release.outputs.version }}
    run: ./build.sh "$VERSION"
```

All other actions in `actions/` are internal to the workflows and can change at any time.

## License

This project is licensed under the [MIT License](LICENSE).
