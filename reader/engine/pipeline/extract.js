import fs from "node:fs";
import { restrictions } from "./equipment.js";
import { fileURLToPath } from "node:url";
import assert from "node:assert/strict";
import { restore } from "../archive.js";
import { extract as baseline, mapInfo as flatInfo } from "../extract.js";

export function decode(layer, key = "data") {
  const values = key === "data" ? layer.data : layer.overlays?.[key],
    size = layer.width * layer.height;
  assert.ok(
    Number.isSafeInteger(size) && size > 0 && size <= 16777216,
    "Review layer dimensions",
  );
  assert.ok(Array.isArray(values), layer.name + " " + key);
  const encoded = layer.encoding === "rle";
  assert.ok(encoded || layer.encoding === undefined, "Unknown tile encoding");
  if (encoded) assert.equal(values.length % 2, 0, "Unpaired run");
  const cells = new Uint32Array(size);
  let at = 0;
  for (let i = 0; i < values.length; ) {
    const gid = values[i++],
      count = encoded ? values[i++] : 1;
    assert.ok(
      Number.isInteger(gid) && gid >= 0 && gid <= 0xffffffff,
      "Invalid tile",
    );
    assert.ok(
      Number.isSafeInteger(count) && count > 0 && at + count <= size,
      "Invalid run",
    );
    cells.fill(gid, at, at + count);
    at += count;
  }
  assert.equal(at, size, "Incomplete layer");
  return cells;
}
export function mapInfo(map, visit = () => {}) {
  const layers = map.layers.map((l, i) => {
    if (l.type === "objectgroup") return l;
    assert.equal(l.type, "tilelayer");
    assert.deepEqual(
      [l.width, l.height, l.x ?? 0, l.y ?? 0],
      [map.width, map.height, 0, 0],
    );
    const data = decode(l);
    visit(l, i, "data", data);
    for (const key of Object.keys(l.overlays ?? {}))
      visit(l, i, key, decode(l, key));
    return { ...l, data, encoding: undefined };
  });
  return flatInfo({ ...map, layers });
}
export function extract(snapshot, visit) {
  const out = baseline(snapshot),
    { entries } = restore(snapshot);
  out.result.equipmentRules = restrictions(
    entries.get(out.result.build.bundle).toString(),
    out.result.data,
  );
  for (const [id, m] of Object.entries(out.result.maps)) {
    const source = JSON.parse(entries.get(m.file));
    const info = mapInfo(source, (...args) => visit?.(id, ...args));
    out.result.maps[id] = { file: m.file, ...info };
  }
  return out;
}
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const { result } = extract(process.env.STEAM_ARCHIVE);
  const dir = "private/decoded/" + result.build.asar;
  fs.mkdirSync(dir, { recursive: true });
  for (const [key, value] of Object.entries(result))
    fs.writeFileSync(
      dir + "/" + key + ".json",
      JSON.stringify(value, null, 2) + "\n",
    );
  console.log(result.build.displayVersion, dir, result.audit.maps);
}
