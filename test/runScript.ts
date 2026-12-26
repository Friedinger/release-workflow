import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const ACTIONS_DIRECTORY = join(import.meta.dirname, "../actions");

export function runScript(script: string, inputs: Record<string, string>) {
  const directory = mkdtempSync(join(tmpdir(), "action-outputs-"));
  const outputFile = join(directory, "outputs");
  writeFileSync(outputFile, "");

  try {
    const { status, stdout, stderr, error } = spawnSync(
      join(ACTIONS_DIRECTORY, script),
      {
        env: { ...process.env, ...inputs, GITHUB_OUTPUT: outputFile },
        encoding: "utf8",
      },
    );
    if (error) throw error;
    return {
      succeeded: status === 0,
      log: stdout + stderr,
      outputs: parseOutputs(readFileSync(outputFile, "utf8")),
    };
  } finally {
    rmSync(directory, { recursive: true });
  }
}

function parseOutputs(contents: string): Record<string, string> {
  const lines = contents.split("\n").slice(0, -1);
  return Object.fromEntries(lines.map(splitAtFirstEqualsSign));
}

function splitAtFirstEqualsSign(line: string) {
  const [name, ...value] = line.split("=");
  return [name, value.join("=")];
}
