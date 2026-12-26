import { execFileSync } from "node:child_process";
import { beforeAll, describe, expect, test } from "vitest";
import { runScript } from "./runScript";

const REPOSITORY = "Friedinger/release-workflow";
const NEWER_RELEASE = "v1.2.0";

beforeAll(() => {
  execFileSync("gh", [
    "api",
    `repos/${REPOSITORY}/releases/tags/${NEWER_RELEASE}`,
  ]);
});

const resolveMajorTag = (tag: string, tagPrefix: string) =>
  runScript("resolve-major-tag/resolve-major-tag.sh", {
    TAG: tag,
    TAG_PREFIX: tagPrefix,
  });

const findNewerRelease = (
  tag: string,
  tagPrefix: string,
  versionPattern: string,
) =>
  runScript("resolve-major-tag/find-newer-release.sh", {
    GITHUB_REPOSITORY: REPOSITORY,
    TAG: tag,
    TAG_PREFIX: tagPrefix,
    VERSION_PATTERN: versionPattern,
  });

describe("accepts", () => {
  test.each([
    ["older release", "v1.1.0", "v", "v1", true],
    ["patch of an older minor", "v1.1.4", "v", "v1", true],
    ["prerelease of a published version", "v1.2.0-rc.1", "v", "v1", true],
    ["newest release", "v1.999999.0", "v", "v1", false],
    ["older major", "v0.999999.0", "v", "v0", false],
    ["empty prefix", "1.1.0", "", "1", false],
    [
      "other prefix",
      "test.prefix-v1.1.0",
      "test.prefix-v",
      "test.prefix-v1",
      false,
    ],
  ])("%s", (_name, tag, tagPrefix, majorTag, superseded) => {
    const major = resolveMajorTag(tag, tagPrefix);
    expect(major).toMatchObject({
      succeeded: true,
      outputs: { "major-tag": majorTag },
    });

    const newer = findNewerRelease(
      tag,
      tagPrefix,
      major.outputs["version-pattern"],
    );
    expect(newer).toMatchObject({ succeeded: true });
    expect(newer.outputs["newer-tag"] !== "").toBe(superseded);
  });
});

describe("rejects", () => {
  test.each([
    ["missing prefix", "v1.1.0", "app-v", "does not start with the prefix"],
    ["invalid version", "vnext", "v", "does not contain a valid version"],
    [
      "invalid prerelease",
      "v1.1.0-rc_1",
      "v",
      "does not contain a valid version",
    ],
  ])("%s", (_name, tag, tagPrefix, reason) => {
    expect(resolveMajorTag(tag, tagPrefix)).toMatchObject({
      succeeded: false,
      log: expect.stringContaining(reason),
    });
  });
});
