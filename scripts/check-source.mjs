import { execFileSync } from "node:child_process";
import { readFileSync, lstatSync } from "node:fs";
import assert from "node:assert/strict";

import { createHash } from "node:crypto";

// The only tracked images are original site branding, project links and the
// picture of the published wiki in the README.
const branding = new Map(
  Object.entries({
    "assets/raid.webp":
      "97285718867b6ee587c58475278e934a7f1e5de264415666ae7aa3278230839c",
    "public/dragon-16.png":
      "37220f65f00c953e77ae834661d14bc6ad72342efb6e42de99e860ed094c4b44",
    "public/dragon-book.png":
      "bf12624d12981b978bead3811e6155e1ceea264643857fad15dd788f6c84c503",
    "src/partners/afallon.webp":
      "2a0e31877ed6eb612af429fda6c57ecbd1c3c79d25244d1b61b7f97cdeb7e21c",
    "src/partners/ancient-kingdoms.webp":
      "581800f125b27e2fc505047ab9f805b2f4513aec89fb58d9446219cc11980f4d",
    "src/partners/ardenfall.webp":
      "7bddb0e2c41d6cac63fdee542fce9ff008250f3fef0456c163722c2214ba39e3",
    "src/partners/erenshor.webp":
      "05b40f3bea28ec7ad16812d552026d5b4b0cff6e5c4c124a81effe734dfe4dd8",
    "src/partners/the-bloodline.webp":
      "946565fd3f51445314fb146721c2ba1eadbb1de439d605c2bf4be6f8f3d8272e",
    "src/wow-much.webp":
      "6950798803b2537b876b11b4e38c22d3f50f77b8c63c6d041faaeaf5eec81e68",
  }),
);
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
  "published-data.json",
  "public/_redirects",
  "tsconfig.json",
  "wrangler.production.jsonc",
  "package.json",
  "reader/package.json",
  "reader/releases.json",
]);
for (const path of files) {
  assert(lstatSync(path).isFile(), path);
  if (branding.has(path)) {
    assert.equal(
      createHash("sha256").update(readFileSync(path)).digest("hex"),
      branding.get(path),
      path,
    );
    branding.delete(path);
    continue;
  }
  assert(
    special.has(path) ||
      (text.test(path) &&
        !/^(?:private|work|dist|public|\.local|node_modules)\//.test(path)),
    path,
  );
  const bytes = readFileSync(path);
  assert(!bytes.includes(0) && bytes.length < 512 * 1024, path);
  // Links to Discord posts belong in the list of sources and nowhere else.
  assert(
    path === "src/sources.ts" ||
      !/https?:\/\/discord\.com\/channels\/\d+/.test(bytes.toString()),
    path,
  );
  assert(
    !/(?:-----BEGIN [A-Z ]*PRIVATE KEY-----|\/(?:Users|home)\/[^/\s]+\/(?:Documents|Library|Desktop)\/)/.test(
      bytes.toString(),
    ),
    path,
  );
}
assert.equal(branding.size, 0, "Missing project branding");
console.log(files.length, "tracked source files checked");
