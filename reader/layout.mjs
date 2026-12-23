// The shared party URL encodes item positions. Pin the ID order across patches.
import { readFileSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import assert from "node:assert/strict";
export function writeLayout(site) {
  const { items } = JSON.parse(readFileSync(site + "/src/catalog.json"));
  const { versions, keys } = {
    versions: ["2.1.1-steam", "2.1.2-steam"],
    keys: [
      "level",
      "wair",
      "slots",
      "inn",
      "forge",
      "armor",
      "warrior",
      "archer",
      "priest",
      "mage",
      "obelisk",
      "well",
      "monument",
      "energy",
      "speed",
      "mercSlots",
      "aiSlots",
      "armory",
    ],
  };
  const ids = ["", ...Object.keys(items).sort()];
  const json = JSON.stringify({ versions, ids, keys }) + "\n";
  assert.equal(
    createHash("sha256").update(json).digest("hex"),
    "30c4b48c2305bc5ef067a5ffe37b32d9a24b7375f84f97fddceaddb2185611fe",
    "Review the share URL layout before changing item order",
  );
  writeFileSync(site + "/src/build-index.json", json);
}
