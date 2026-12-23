import { snapshot, inspect } from "../runtime.js";
import { restore } from "../archive.js";
import { resolve } from "node:path";
import assert from "node:assert/strict";
import fs from "node:fs";
const { data, items } = await import(resolve("../compendium/src/rules.ts"));
assert.equal(data.build, restore(snapshot).meta.build);
const ids = [
  ...Object.keys(items),
  ...Object.keys(data.resources).filter((id) => id !== "QuestionMark"),
].sort();
const quantities = [1, 2, 3, 5, 10, 37, 100];
const cases = process.argv.includes("--recorded")
  ? JSON.parse(fs.readFileSync("private/extract-cases.json"))
  : await inspect(
      (page) =>
        page.evaluate(
          ({ ids, quantities }) => {
            const s = lab.scene,
              c = s.craftingSystem;
            return ids.map((id) => {
              const item = lab.item(id);
              if (!item) return [id, null];
              const e = lab.makeItem(item);
              if (!s.loadout.canExtract(e)) return [id, []];
              const t = {
                rarity: e.rarity,
                category: e.category,
                equippable: e.equippable,
                usable: e.isUsable,
                isAbility: e.isAbility,
                hasFlag: (k) => e.hasFlag(k),
                itemsPrice: e.itemsPrice,
              };
              return [
                id,
                quantities.map((n) => c.constructor.extractYield(t, n)),
              ];
            });
          },
          { ids, quantities },
        ),
      snapshot,
    );
const groups = {};
for (const [id, rows] of cases) {
  if (!rows?.length) {
    console.log("excluded", id);
    continue;
  }
  const key = JSON.stringify(rows[0]);
  (groups[key] ??= []).push(id);
}
const profiles = Object.entries(groups)
  .map(([key, ids]) => ({ ...JSON.parse(key), ids }))
  .filter((p) => p.guaranteed.length);
if (process.argv.includes("--prepare"))
  fs.writeFileSync(
    "private/extraction-profiles.json",
    JSON.stringify(profiles, null, 2) + "\n",
  );
else {
  assert.deepEqual(
    cases.map(([id]) => id),
    ids,
  );
  assert.deepEqual(
    profiles,
    JSON.parse(fs.readFileSync("../compendium/src/extraction.json")),
  );
  const { extraction } = await import(
    resolve("../compendium/src/extraction.ts")
  );
  for (const [id, rows] of cases) {
    assert.ok(rows, id);
    for (const [index, n] of quantities.entries()) {
      const native = rows[index];
      assert.deepEqual(
        extraction(id, n),
        native?.guaranteed.map((r) => ({
          ...r,
          probability:
            native.chance.find((c) => c.item === r.item)?.probability ?? 0,
        })) ?? [],
        id + " x" + n,
      );
    }
  }
  console.log(data.build, ids.length * quantities.length, "stack yields match");
}
