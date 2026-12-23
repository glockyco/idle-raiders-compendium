import { inspect, candidate } from "../runtime.js";
import fs from "node:fs";
const data = JSON.parse(fs.readFileSync("../compendium/src/catalog.json"));
const raids = data.raids;
import assert from "node:assert/strict";
import { restore } from "../archive.js";
assert.equal(restore(candidate).meta.build, data.build);
const ids = [
  ...new Set([
    ...data.buckets.map((b) => b.id),
    ...raids.flatMap((r) => r.spawns.flatMap((s) => s.loot.map((l) => l.id))),
  ]),
].sort();
const results = await inspect(
  (page) =>
    page.evaluate((ids) => {
      const c = lab.scene.combat,
        d = c.deps,
        ctx = d.spawnConditionContext(),
        caps = {};
      for (const id of ids) {
        const item = lab.item(id);
        if (item.spawnConditionSpec || item.maxInInventory) {
          caps[id] = item.spawnConditionSpec?.kind ?? item.maxInInventory;
          continue;
        }
        const check = (n) => {
          d.spawnConditionContext = () => ({
            ...ctx,
            uniqueLooks: { cap: ctx.uniqueLooks.cap, held: () => n },
            ownedCount: () => n,
            ownsOrEquips: () => n > 0,
            pendingDropCount: () => 0,
          });
          c.grantLoot = () => {};
          return c.spawnLoot({}, item);
        };
        if (!check(0)) throw Error(id);
        if (!check(1)) caps[id] = 1;
        else if (!check(20) && check(19)) caps[id] = 20;
      }
      return caps;
    }, ids),
  candidate,
);
fs.writeFileSync(
  "../compendium/src/dropRequirements.json",
  JSON.stringify(results, null, 2) + "\n",
);
console.log(Object.keys(results).length, "drop requirements verified");
