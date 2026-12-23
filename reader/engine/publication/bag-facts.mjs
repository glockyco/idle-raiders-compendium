import { createHash } from "node:crypto";
import assert from "node:assert/strict";
import { inspect, snapshot, candidate } from "../runtime.js";
import { restore } from "../archive.js";
import { resolve } from "node:path";
import fs from "node:fs";
const { items, build } = JSON.parse(
  fs.readFileSync("../compendium/src/catalog.json"),
);
const facts = await inspect((page) =>
  page.evaluate(
    (ids) =>
      Object.fromEntries(
        ids.map((id) => {
          const item = lab.scene.loadout.createItemByName(id);
          return [
            id,
            [
              item.tier,
              item.rarity,
              item.classRestriction,
              item.title,
              item.level,
              item.weaponType,
              item.abilitySkill?.skillType,
              !!item.itemSet,
              !!item.isUnique,
              !!item.isEnhanced?.(),
            ],
          ];
        }),
      ),
    Object.keys(items),
  ),
);
fs.writeFileSync("private/bag-facts.json", JSON.stringify(facts));
const routing = {
  build,
  items: Object.fromEntries(
    Object.entries(facts).map(([id, r]) => [
      id,
      {
        tier: r[0] ?? 0,
        rarity: r[1] ?? 0,
        level: (r[4] ?? 0) + 1,
        ...(r[5] ? { weapon: r[5] } : {}),
      },
    ]),
  ),
};
const manifest = "../compendium/release.json";
const release = JSON.parse(fs.readFileSync(manifest));
assert.equal(release.build, build);
const path = "../compendium/src/routing.json";
const text = JSON.stringify(routing) + "\n";
const hash = createHash("sha256").update(text).digest("hex");
if (process.argv.includes("--export")) {
  if (snapshot !== candidate || build !== restore(snapshot).meta.build)
    throw Error(
      "Check the Steam and catalog builds before exporting routing facts",
    );
  fs.writeFileSync(path, text);
  release.routing = hash;
  fs.writeFileSync(manifest, JSON.stringify(release, null, 2) + "\n");
} else {
  assert.equal(fs.readFileSync(path, "utf8"), text);
  assert.equal(release.routing, hash);
}
const { bagFacts } = await import(resolve("../compendium/src/bag-routing.ts"));
for (const [id, r] of Object.entries(facts)) {
  const f = bagFacts(id);
  assert.deepEqual(
    [
      f.tier,
      f.rarity,
      f.class,
      f.name,
      f.bookLevel,
      f.weapon,
      f.set,
      f.enhanced,
    ],
    [
      r[0] ?? 0,
      r[1] ?? 0,
      [r[2] ?? []].flat(),
      r[3],
      (r[4] ?? 0) + 1,
      r[5] ?? "none",
      r[7],
      r[9],
    ],
    id,
  );
  if (f.kind === "books")
    assert.equal(f.skillType, r[6] === 1 ? "passive" : "active", id);
  else assert.equal(f.unique, r[8], id);
}
console.log("Verified routing fields", Object.keys(facts).length);
