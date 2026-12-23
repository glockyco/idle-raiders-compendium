import { equipmentRows } from "../src/equipmentLayout.ts";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import assert from "node:assert/strict";
import fs from "node:fs";
import catalog from "../src/catalog.json" with { type: "json" };
import { splitCards } from "../scripts/equipment-previews.mjs";

const { cards, previews } = splitCards(catalog);
const assets = fs
  .readdirSync("dist/_astro")
  .filter((name) => name.startsWith("_equipment-previews."));
assert.equal(assets.length, 1);
const { default: emitted } = await import(
  pathToFileURL(resolve("dist/_astro", assets[0])).href
);
assert.deepEqual(emitted, previews);
for (const [id, original] of Object.entries(catalog.cards)) {
  const rows = equipmentRows(emitted, id, catalog.items[id]?.name, cards[id]);
  assert.deepEqual(rows, original, id);
}
