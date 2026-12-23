import { inspect, snapshot } from "../runtime.js";
import { restore } from "../archive.js";
import assert from "node:assert/strict";
import fs from "node:fs";
const result = await inspect((page) =>
  page.evaluate(() => {
    const s = lab.scene,
      r = s.raiders[0].creature;
    const one = s.loadout.captureRaiderSnapshot(r, "single");
    const group = s.loadout.captureEquipmentSet("group");
    return {
      solo: Object.keys(one),
      group: group.snapshots.map(Object.keys),
      count: s.raiders.length,
      upgrades: s.permanentUpgradeSystem.getUpgrades().map((u) => {
        const ranks = Array.from(
          { length: u.maxUnlocks === -1 ? 101 : u.maxUnlocks },
          (_, i) => u.getCost.call({ ...u, unlockCount: i }),
        );
        return {
          id: u._id,
          name: u.name,
          default: u._discovered,
          ranks,
          limit: u.maxUnlocks,
          description: u._getDescription(1),
          texts: ranks.map((_, i) => u._getDescription(i + 1)),
        };
      }),
    };
  }),
);
assert.deepEqual(
  result.upgrades.filter((u) => u.default).map((u) => u.id),
  [0, 1, 11],
);
assert.equal(result.upgrades.length, 30);
const rules = {};
for (const {
  id,
  name,
  default: known,
  ranks,
  limit,
  description,
  texts,
} of result.upgrades) {
  const key = "PermanentUpgradeItem" + id;
  const cost =
    limit === -1
      ? {
          base: ranks[0],
          step: ranks[1] - ranks[0] - ([17, 18, 19].includes(id) ? 400 : 0),
          quadratic: [17, 18, 19].includes(id) ? 400 : 0,
        }
      : { prices: ranks };
  if (limit === -1)
    for (const [i, n] of ranks.entries())
      assert.equal(n, cost.base + i * cost.step + i * i * cost.quadratic, name);
  assert(ranks.every((n) => Number.isSafeInteger(n) && n > 0));
  rules[key] = { name, known, description, ...cost };
  if (limit !== 1) {
    let start = 0,
      end = 0;
    while (
      start < description.length &&
      texts.every((t) => t[start] === description[start])
    )
      start++;
    while (
      end < description.length - start &&
      texts.every(
        (t) =>
          t.length > start + end && t.at(-end - 1) === description.at(-end - 1),
      )
    )
      end++;
    const prefix = description.slice(0, start),
      suffix = description.slice(description.length - end);
    const values = texts.map((t) => t.slice(start, t.length - end));
    assert.deepEqual(
      values.map((v) => prefix + v + suffix),
      texts,
    );
    rules[key].effects = { prefix, values, suffix };
  }
}
fs.writeFileSync("private/wisdom.json", JSON.stringify(rules) + "\n");
console.log(
  result.upgrades.reduce((n, u) => n + u.ranks.length, 0),
  "prices checked",
);
assert.deepEqual(result.solo.sort(), [
  "equipmentItems",
  "name",
  "priorityList",
  "skillItems",
]);
assert.equal(result.count, result.group.length);
for (const entry of result.group) assert.deepEqual(entry.sort(), result.solo);
fs.writeFileSync(
  "private/defaults.json",
  JSON.stringify({ hash: restore(snapshot).meta.asar, ...result }, null, 2),
);
