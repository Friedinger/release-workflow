# Release Workflow

Reusable GitHub Actions workflows for releasing projects.

## Workflows

| Workflow                         | Purpose                                                      |
| -------------------------------- | ------------------------------------------------------------ |
| `action-release.yml`             | Creates a draft release                                      |
| `action-release-node-action.yml` | Builds and commits a Node action, then creates draft release |
| `action-major-release-tag.yml`   | Moves the major tag (e.g. `v1`) to a published release       |

Versions are accepted with or without `v` prefix. Releases are only allowed from the default branch.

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

Both release workflows accept these optional inputs in addition to `version`:

| Input           | Default         | Purpose                                                                           |
| --------------- | --------------- | --------------------------------------------------------------------------------- |
| `release-title` | `🔖 v{version}` | Title of the release, `{version}` is replaced with the version without `v` prefix |

```yaml
with:
  version: ${{ inputs.version }}
  release-title: "my-project {version}"
```

Line breaks in the title are removed, because releases don't support them.

## License

This repository is licensed under the [MIT License](LICENSE).
