import { expect, test } from "vitest";
import { runScript } from "./runScript";

const DEFAULT_TITLE = "🔖 v{version}";

test.each([
  ["", DEFAULT_TITLE, "🔖 v1.2.3"],
  ["my-project {version}", DEFAULT_TITLE, "my-project 1.2.3"],
  ["{version} ({version})", DEFAULT_TITLE, "1.2.3 (1.2.3)"],
  ["Fixed title", DEFAULT_TITLE, "Fixed title"],
  ["first\nsecond", DEFAULT_TITLE, "firstsecond"],
  ["my-project {version}\n", DEFAULT_TITLE, "my-project 1.2.3"],
  ["\n", DEFAULT_TITLE, "🔖 v1.2.3"],
  ["", "Fallback {version}", "Fallback 1.2.3"],
])("resolves %j with the default %j", (template, defaultTemplate, value) => {
  const result = runScript("resolve-template/resolve-template.sh", {
    TEMPLATE: template,
    DEFAULT_TEMPLATE: defaultTemplate,
    VERSION: "1.2.3",
  });

  expect(result).toMatchObject({ succeeded: true });
  expect(result.outputs).toEqual({ value });
});
