import test from "node:test";
import assert from "node:assert/strict";
import { readdir, readFile } from "node:fs/promises";

const root = new URL("../src/", import.meta.url);

async function sourceFiles(dir) {
  const entries = await readdir(dir, { withFileTypes: true, recursive: true });
  return entries
    .filter((entry) => entry.isFile() && entry.name.endsWith(".tsx"))
    .map((entry) => `${entry.parentPath ?? entry.path}/${entry.name}`);
}

// A link inside a button is invalid HTML and creates two nested focus targets.
test("no Link or <a> is nested directly inside a Button", async () => {
  const offenders = [];
  for (const file of await sourceFiles(root.pathname)) {
    const source = await readFile(file, "utf8");
    if (/<(Button|button)\b[^>]*>\s*<(Link|a)\b/.test(source)) offenders.push(file);
  }
  assert.deepEqual(offenders, []);
});
