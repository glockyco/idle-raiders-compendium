import { execFileSync } from "node:child_process";
import { readFileSync, lstatSync } from "node:fs";
import assert from "node:assert/strict";

const files = execFileSync("git", ["ls-files", "-z"], { encoding: "utf8" })
  .split("\0")
  .filter(Boolean);
const text = /^(?:[\w.-]+\/)*[\w.\[\]-]+\.(?:ts|tsx|js|mjs|astro|css|md|yml)$/;
const special = new Set([
  ".gitignore",
  "reader/.gitignore",
  "LICENSE",
  "bun.lock",
  "reader/bun.lock",
  "game-data.sha256",
  "public/_redirects",
  "tsconfig.json",
  "package.json",
  "reader/package.json",
]);
for (const path of files) {
  assert(
    special.has(path) ||
      (text.test(path) &&
        !/^(?:private|work|dist|public|\.local|node_modules)\//.test(path)),
    path,
  );
  assert(lstatSync(path).isFile(), path);
  const bytes = readFileSync(path);
  assert(!bytes.includes(0) && bytes.length < 512 * 1024, path);
  assert(
    !/(?:-----BEGIN [A-Z ]*PRIVATE KEY-----|https?:\/\/discord\.com\/channels\/\d+|\/(?:Users|home)\/[^/\s]+\/(?:Documents|Library|Desktop)\/)/.test(
      bytes.toString(),
    ),
    path,
  );
}
console.log(files.length, "tracked source files checked");
