import { describe, expect, test } from "vitest";
import { runScript } from "./runScript";

describe("normalize version", () => {
  const normalizeVersion = (version: string) =>
    runScript("prepare-release/normalize-version.sh", {
      INPUT_VERSION: version,
    });

  test.each([
    ["1.2.3", "1.2.3", "false"],
    ["v1.2.3", "1.2.3", "false"],
    ["V1.0.0-alpha", "1.0.0-alpha", "true"],
    ["1.0.0-beta.2+7", "1.0.0-beta.2+7", "true"],
    ["1.0.0+build-1", "1.0.0+build-1", "false"],
    ["1.2.3-alpha.1", "1.2.3-alpha.1", "true"],
    ["1.2.3+build.5", "1.2.3+build.5", "false"],
    ["0.0.0-0.0a.x-y+001", "0.0.0-0.0a.x-y+001", "true"],
  ])("accepts %j", (input, version, prerelease) => {
    expect(normalizeVersion(input)).toMatchObject({
      succeeded: true,
      outputs: { version, prerelease },
    });
  });

  test.each([
    "1.2",
    "1.2.3-alpha..1",
    "1.2.3-.",
    "1.2.3+a..b",
    "01.2.3",
    "1.2.3-01",
    "vv1.2.3",
    "1.2.3; id",
  ])("rejects %j", (input) => {
    expect(normalizeVersion(input)).toMatchObject({
      succeeded: false,
      log: expect.stringContaining("not a valid semver"),
    });
  });
});

describe("build tag", () => {
  const buildTag = (tagPrefix: string) =>
    runScript("prepare-release/build-tag.sh", {
      TAG_PREFIX: tagPrefix,
      VERSION: "1.2.3",
    });

  test.each([
    ["v", "v1.2.3"],
    ["app-v", "app-v1.2.3"],
    ["app.v", "app.v1.2.3"],
    ["", "1.2.3"],
    ["apps/web/", "apps/web/1.2.3"],
  ])("accepts the prefix %j", (tagPrefix, tag) => {
    expect(buildTag(tagPrefix)).toMatchObject({
      succeeded: true,
      outputs: { tag },
    });
  });

  test.each([
    ["app v", "unsupported characters"],
    ["app..v", "not a valid Git tag name"],
  ])("rejects the prefix %j", (tagPrefix, reason) => {
    expect(buildTag(tagPrefix)).toMatchObject({
      succeeded: false,
      log: expect.stringContaining(reason),
    });
  });
});
