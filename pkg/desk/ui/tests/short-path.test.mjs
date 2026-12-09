import assert from "node:assert/strict";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";

// Use the frontend's existing transpiler; no desktop process is needed.
const { outputFiles } = await build({
  entryPoints: [fileURLToPath(new URL("../src/format.ts", import.meta.url))],
  bundle: true, platform: "node", format: "esm", write: false,
});
const { shortPath } = await import(`data:text/javascript;base64,${Buffer.from(outputFiles[0].contents).toString("base64")}`);

test("POSIX home may end in a separator", () => {
  assert.equal(shortPath("/home/user/project", "/home/user/"), "~/project");
  assert.equal(shortPath("/home/user", "/home/user/"), "~");
  assert.equal(shortPath("/var/tmp", "/"), "~/var/tmp");
});

test("a POSIX prefix must end at a real directory boundary", () => {
  assert.equal(shortPath("/home/user2/project", "/home/user"), "/home/user2/project");
  const sibling = String.raw`/home/user\archive/project`;
  assert.equal(shortPath(sibling, "/home/user"), sibling);
  assert.equal(shortPath("/tmp/project", ""), "/tmp/project");
});

test("Windows paths retain the native display", () => {
  assert.equal(shortPath("C:/Users/me/work", "C:/Users/me"), String.raw`C:\Users\me\work`);
});
