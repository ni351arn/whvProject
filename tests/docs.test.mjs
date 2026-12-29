import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const root = new URL("../", import.meta.url);
const builtIn = new Set(["install", "add", "remove", "exec"]);

// Every `pnpm <name>` the docs mention must exist, so the docs cannot silently go stale.
for (const doc of ["README.md", "CLAUDE.md"]) {
  test(`${doc} only mentions pnpm scripts that exist`, async () => {
    const pkg = JSON.parse(await readFile(new URL("package.json", root), "utf8"));
    const text = await readFile(new URL(doc, root), "utf8");
    const mentioned = [...text.matchAll(/`pnpm ([a-z:-]+)/g)].map((match) => match[1]);
    const inBlocks = [...text.matchAll(/^pnpm ([a-z:-]+)/gm)].map((match) => match[1]);

    const missing = [...mentioned, ...inBlocks].filter((name) => !builtIn.has(name) && !(name in pkg.scripts));
    assert.ok(mentioned.length > 0);
    assert.deepEqual(missing, []);
  });
}
