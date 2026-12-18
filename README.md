# Release Workflow

Reusable GitHub Actions workflows for releasing projects.

## Workflows

| Workflow                         | Purpose                                                  |
| -------------------------------- | -------------------------------------------------------- |
| `action-release.yml`             | Creates a release, as draft by default                   |
| `action-release-node-action.yml` | Builds and commits a Node action, then creates a release |
| `action-major-release-tag.yml`   | Moves the major tag (e.g. `v1`) to a published release   |

Versions are accepted with or without `v` prefix. Releases are only allowed from the default branch. The summary of the workflow run links to the created release.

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
    uses: Friedinger/release-workflow/.github/workflows/action-release.yml@main
    permissions:
      contents: write
    with:
      version: ${{ inputs.version }}
```

## Inputs

The release workflows accept these optional inputs in addition to `version`. `{version}` is replaced with the version without `v` prefix.

| Input                    | Default                 | Purpose                                                                                                           |
| ------------------------ | ----------------------- | ----------------------------------------------------------------------------------------------------------------- |
| `tag-prefix`             | `v`                     | Prefix of the release tag, may be empty, e.g. `app-v` for `app-v1.2.3`                                            |
| `release-title`          | `🔖 v{version}`         | Title of the release                                                                                              |
| `commit-message`         | `🔖 Release v{version}` | Message of the release build commit, only in `action-release-node-action.yml`, `[skip ci]` is appended if missing |
| `draft`                  | `true`                  | Creates the release as draft, so it has to be published manually                                                  |
| `generate-release-notes` | `false`                 | Generates the release notes from the merged pull requests                                                         |

```yaml
with:
  version: ${{ inputs.version }}
  release-title: "my-project {version}"
```

A tag prefix lets several components of one repository be released separately. The release title and the commit message keep their defaults, so set them together with the prefix. `action-major-release-tag.yml` accepts `tag-prefix` too and moves the major tag with the same prefix (e.g. `app-v1`). Prefixes may contain letters, digits, `.`, `_`, `/` and `-`.

```yaml
with:
  version: ${{ inputs.version }}
  tag-prefix: "app-v"
  release-title: "app {version}"
```

Line breaks in these inputs are removed, because a release title and a commit subject are a single line.

## Actions

`actions/prepare-release` checks and normalizes a version inside your own job, for example before a build. The release workflows use it too. It fails if the version is not a valid semver, the tag already exists or the ref is not the default branch.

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
    uses: Friedinger/release-workflow/actions/prepare-release@main
    with:
      version: ${{ inputs.version }}

  - name: Build
    env:
      VERSION: ${{ steps.release.outputs.version }}
    run: ./build.sh "$VERSION"
```

All other actions in `actions/` are internal to the workflows and can change at any time.

## License

This repository is licensed under the [MIT License](LICENSE).
