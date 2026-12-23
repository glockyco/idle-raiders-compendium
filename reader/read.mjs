import { createHash } from "node:crypto";
import {
  readFileSync,
  writeFileSync,
  mkdirSync,
  mkdtempSync,
  renameSync,
  existsSync,
} from "node:fs";
import { resolve, join } from "node:path";
import { fileURLToPath } from "node:url";
import assert from "node:assert/strict";
import { definitions } from "./definitions.js";
import { restrictions } from "./equipment.js";
import { textures, uiIcons } from "./art.js";

const sha = (bytes) => createHash("sha256").update(bytes).digest("hex");
const releases = JSON.parse(
  readFileSync(new URL("./releases.json", import.meta.url)),
);

// Inspect only the reviewed archive. Never load the game's JavaScript as code.
export function verifyArchive(bytes) {
  const release = releases.find((r) => r.asar === sha(bytes));
  assert(release, "Unreviewed app.asar. Add its build to reader/releases.json");
  return release;
}

export function readWebFiles(bytes) {
  verifyArchive(bytes);
  return unpack(bytes);
}

export function unpack(bytes) {
  const base = 8 + bytes.readUInt32LE(4);
  const root = JSON.parse(
    bytes.toString("utf8", 16, 16 + bytes.readUInt32LE(12)),
  );
  const entries = new Map();
  function visit(folder, path) {
    for (const [name, node] of Object.entries(folder.files)) {
      const key = path + name;
      if (node.files) {
        visit(node, key + "/");
        continue;
      }
      const start = base + Number(node.offset);
      assert(
        !node.unpacked && Number.isSafeInteger(start) && start >= base,
        key,
      );
      const data = bytes.subarray(start, start + node.size);
      assert.equal(data.length, node.size, key);
      entries.set(key, data);
    }
  }
  visit(root.files.web, "web/");
  return entries;
}
export async function readGame(file, output) {
  assert(!existsSync(output), "Choose a new directory");
  const bytes = readFileSync(file);
  const { build, asar } = verifyArchive(bytes);
  const entries = unpack(bytes);
  function source(pattern) {
    const hits = [...entries.keys()].filter((k) => pattern.test(k));
    assert.equal(hits.length, 1);
    return entries.get(hits[0]).toString();
  }
  const main = source(/^web\/assets\/index-[^/]+\.js$/);
  const { data } = definitions(
    main,
    source(/^web\/assets\/workshop-roster-[^/]+\.js$/),
  );
  const rules = restrictions(main, data);
  const atlas = textures(entries);
  const staging = mkdtempSync(output + ".staging-");
  const files = {};
  function write(name, bytes) {
    assert(/^[a-zA-Z0-9_-]+\.(png|json)$/.test(name), name);
    writeFileSync(join(staging, name), bytes, { flag: "wx" });
    files[name] = sha(bytes);
  }
  await uiIcons(atlas, write);
  const products = {};
  for (const [id, item] of Object.entries({ ...data.gear, ...data.books })) {
    const icon = atlas.has(item.texture) ? id + ".png" : null;
    if (icon) write(icon, await atlas.render(item.texture));
    products[id] = {
      name: item.title || id,
      icon,
      allowed: rules[id]?.allowed ?? [item.class ?? []].flat(),
      modifiers: item.modifiers ?? [],
    };
  }
  const maps = {};
  for (const [key, bytes] of entries) {
    if (!key.startsWith("web/assets/maps/") || !key.endsWith(".json")) continue;
    const { width, height, tilewidth } = JSON.parse(bytes);
    maps[key.slice(16).replace(/-[\w-]{8}\.json$/, "")] = {
      width,
      height,
      tilewidth,
    };
  }
  write("items.json", JSON.stringify(products));
  write("maps.json", JSON.stringify(maps));
  write(
    "manifest.json",
    JSON.stringify({ build, asar, files }, null, 2) + "\n",
  );
  renameSync(staging, output);
  return {
    build,
    items: Object.keys(products).length,
    maps: Object.keys(maps).length,
    output,
  };
}
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  assert(
    process.argv.length === 3,
    "Pass the path to the installed resources/app.asar",
  );
  const dir = resolve(".local");
  mkdirSync(dir, { recursive: true });
  console.log(await readGame(process.argv[2], join(dir, "items")));
}
