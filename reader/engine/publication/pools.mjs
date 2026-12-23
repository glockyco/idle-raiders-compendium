import { inspect, snapshot } from "../runtime.js";
import { restore } from "../archive.js";
import { tables } from "../pipeline/table.js";
import fs from "node:fs";
import assert from "node:assert/strict";
const { entries, meta } = restore(snapshot),
  table = tables(entries);
const tiers = table("{1:{artifact:[`VeteransHelmet`"),
  globals = table("{globals:[`ScrollOfHealing`");
const rows = await inspect((page) =>
  page.evaluate(
    ({ tiers, globals }) => {
      const c = lab.scene.combat,
        d = c.deps,
        results = [];
      d.newGameDropsOnKill = () => [];
      d.spawnConditionContext = () => null;
      c.rollCreatureLoot = () => 0;
      d.currentRaidTier = () => 1;
      d.progressionTier = () => 1;
      d.lootDropFactor = () => 1;
      d.isRaidUnlocked = () => true;
      let list = [];
      c.spawnLoot = (_, item) => list.push(item.name);
      const random = Math.random;
      function run(kind, values) {
        list = [];
        Math.random = () => values.shift() ?? 0.95;
        try {
          c.rollKillLoot({ lootTable: [] }, kind);
          return list.slice();
        } finally {
          Math.random = random;
        }
      }
      for (const [tier, buckets] of Object.entries(tiers)) {
        d.currentLootTier = () => Number(tier);
        for (const [rarity, n] of Object.entries({
          artifact: 1e-6,
          rare: 1e-5,
          uncommon: 1e-4,
          common: 4e-4,
        })) {
          let ids = buckets[rarity];
          if (ids.length && new Set(ids).size === ids.length) {
            const actual = [
              ...new Set(
                Array.from(
                  { length: 256 },
                  (_, i) => run("boss", [n, (i + 0.5) / 256])[0],
                ),
              ),
            ];
            if (!ids.every((id, i) => actual[i] === id))
              throw Error(
                "Pool differs " + tier + rarity + " " + actual.join(","),
              );
            if (actual.length !== ids.length) {
              if (
                tier !== "3" ||
                rarity !== "uncommon" ||
                actual.length !== 4 ||
                actual.at(-1) !== "FrozenCoastMageStaffCopy"
              )
                throw Error("Unreviewed dynamic entry");
              results.push({ extra: true, tier, rarity, actual });
            }
            ids = actual;
          }
          for (const [index, id] of ids.entries())
            for (const kind of ["boss", "monster"]) {
              const got = run(kind, [n, (index + 0.5) / ids.length]);
              results.push({ tier, rarity, id, kind, got });
            }
        }
      }
      for (const [kind, at] of Object.entries({
        rareGlobals: 2,
        rareRecipeDrops: 3,
        globals: 4,
        recipeDrops: 5,
      })) {
        const ids = globals[kind];
        for (const [i, id] of ids.entries()) {
          const got = run("monster", [
            ...Array(at).fill(0.99),
            0,
            (i + 0.5) / ids.length,
          ]);
          results.push({ id, kind, got });
        }
      }
      return results;
    },
    { tiers, globals },
  ),
);
for (const v of rows.filter((r) => r.extra)) {
  console.log(v);
  tiers[v.tier][v.rarity] = v.actual;
}
const errors = rows
  .filter((v) => !v.extra)
  .filter((v) => v.got.length !== 1 || v.got[0] !== v.id);
console.log(rows.length, errors.length, errors.slice(0, 6));
assert.equal(errors.length, 0);
fs.writeFileSync(
  "private/publication-pools.json",
  JSON.stringify({ hash: meta.asar, tiers, globals, checks: rows.length }),
);
