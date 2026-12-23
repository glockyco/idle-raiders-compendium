import { createHash } from "node:crypto";
import {
  readFileSync,
  lstatSync,
  mkdirSync,
  writeFileSync,
  readdirSync,
  unlinkSync,
} from "node:fs";
import { join, resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import assert from "node:assert/strict";

const root = fileURLToPath(new URL("../", import.meta.url));
export const digest = (bytes) =>
  createHash("sha256").update(bytes).digest("hex");
export const generated = [
  "catalog",
  "verified",
  "wisdom",
  "tower",
  "enemyGuide",
  "fightOrder",
  "routing",
];
// These inputs are reviewed separately. They do not all come from the current patch.
export const reviewed = [
  "src/build-index.json",
  "src/dropRequirements.json",
  "src/extraction.json",
];
export const artwork = [
  "public/compendium.png",
  "public/dragon-16.png",
  "public/dragon-book.png",
  "src/wow-much.webp",
  ...["afallon", "ancient-kingdoms", "erenshor", "the-bloodline"].map(
    (id) => "src/partners/" + id + ".webp",
  ),
];

function regular(dir, path) {
  let file = dir;
  for (const part of path.split("/")) {
    file = join(file, part);
    assert(!lstatSync(file).isSymbolicLink(), "Unexpected link: " + path);
  }
  assert(lstatSync(file).isFile(), path);
  return readFileSync(file);
}

export function inventory(dir) {
  const release = JSON.parse(regular(dir, "release.json"));
  const catalog = JSON.parse(regular(dir, "src/catalog.json"));
  assert.match(String(release.build), /^\d+$/);
  for (const key of ["build", "version", "format"])
    assert.equal(catalog[key], release[key], key);
  const files = {};
  function add(name, expected) {
    const hash = digest(regular(dir, name));
    if (arguments.length === 2) assert.equal(hash, expected, name);
    files[name] = hash;
  }
  add("release.json");
  for (const name of generated) add("src/" + name + ".json", release[name]);
  for (const name of [...reviewed, ...artwork]) add(name);
  const art = Object.keys(release.art).sort();
  assert(art.length > 0);
  assert.deepEqual(
    readdirSync(join(dir, "public/art")).sort(),
    art,
    "Unexpected or missing art",
  );
  for (const name of art) {
    assert.match(name, /^[a-zA-Z0-9_-]+\.(webp|png)$/);
    add("public/art/" + name, release.art[name]);
  }
  return { schema: 1, build: release.build, files };
}

export function install(dir, dest, pin) {
  const bytes = regular(dir, "manifest.json");
  assert.equal(digest(bytes), pin, "Unexpected game data manifest");
  const manifest = inventory(dir);
  assert.deepEqual(manifest, JSON.parse(bytes.toString()));
  const written = [];
  try {
    for (const [name, hash] of Object.entries(manifest.files)) {
      const path = join(dest, name);
      for (const folder of [dirname(name).split("/")[0], dirname(name)]) {
        const parent = join(dest, folder);
        if (!lstatSync(parent, { throwIfNoEntry: false })) mkdirSync(parent);
        assert(lstatSync(parent).isDirectory(), folder);
      }
      const data = regular(dir, name);
      assert.equal(digest(data), hash, name);
      writeFileSync(path, data, { flag: "wx" });
      written.push(path);
    }
    assert.deepEqual(inventory(dest), manifest);
  } catch (error) {
    for (const path of written) unlinkSync(path);
    throw error;
  }
}

if (
  process.argv[1] &&
  resolve(process.argv[1]) === fileURLToPath(import.meta.url)
) {
  assert(
    process.argv.length === 4 && process.argv[2] === "install",
    "Usage: node scripts/game-data.mjs install <directory>",
  );
  install(
    resolve(process.argv[3]),
    root,
    readFileSync(join(root, "game-data.sha256"), "utf8").trim(),
  );
}
