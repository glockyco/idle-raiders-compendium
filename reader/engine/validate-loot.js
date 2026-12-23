import { inspect, snapshot } from "./runtime.js";
import { extract } from "./extract.js";
import { mainTables, mainSources } from "./loot.js";
import { isDeepStrictEqual } from "node:util";
import assert from "node:assert/strict";
import fs from "node:fs";
import { intervals } from "./mechanics.js";
async function checkRolls(p, tables, data) {
  const checks = [];
  function add(creature, entry, farm, owned = []) {
    const rows = [...(entry?.table ?? [])];
    const drop = data.farms[farm - 1]?.specificDrop;
    if (drop) rows.push({ item: drop.name, probability: drop.probability });
    if (rows.length) checks.push({ creature, farm, owned, rows });
  }
  for (const [key, entry] of Object.entries(tables)) if (entry) add(key, entry);
  for (const [i, f] of data.farms.entries())
    if (f.specificDrop)
      for (const t of f.monsterTypes) add(t, tables[t], i + 1);
  add("blue_witch_copy1", tables.blue_witch_copy1, null, ["PlanWater"]);
  add("skeletonWarrior", tables.skeletonWarrior, 3, ["KeyToCrypt"]);
  const outcomes = await p.evaluate((checks) => {
    const s = lab.scene,
      c = s.combat,
      grant = c.grantLoot,
      rand = Math.random;
    try {
      let item;
      c.grantLoot = (_, v) => {
        item = v.name;
      };
      return checks.map(({ creature, farm, owned }) => {
        for (const id of owned)
          s.addItemToInventory(lab.makeItem(lab.item(id)));
        const table = lab.creatureLoot(creature)?.table ?? [];
        // One draw only. The table's real draw count is validated separately.
        const victim = {
          family: farm ? "monsters" : "boss",
          lootTable: table,
          droppedItems: 1,
        };
        if (farm) {
          s.farmLevel = farm;
          s.attachFarmSpecificDrop(victim);
        }
        const ctx = c.deps.spawnConditionContext();
        const rows = victim.lootTable.map((v) => ({
          item: v.item.name,
          probability: v.probability,
        }));
        const eligible = victim.lootTable
          .filter((v) => lab.eligible(v.item, ctx))
          .map((v) => v.item.name);
        let cumulative = 0;
        const rolls = new Set([0, 0.999999999999]);
        for (const row of rows)
          if (eligible.includes(row.item)) {
            cumulative += row.probability;
            if (cumulative > 0 && cumulative < 1) {
              rolls.add(cumulative);
              rolls.add(Math.max(0, cumulative - 1e-10));
            }
          }
        const draws = [...rolls].map((roll) => {
          item = null;
          Math.random = () => roll;
          c.rollCreatureLoot(victim);
          return { roll, item };
        });
        return { rows, eligible, draws };
      });
    } finally {
      Math.random = rand;
      c.grantLoot = grant;
    }
  }, checks);
  let count = 0;
  for (const [i, test] of checks.entries()) {
    const { rows, eligible, draws } = outcomes[i];
    assert.deepEqual(rows, test.rows, test.creature);
    for (const k of test.owned) assert(!eligible.includes(k));
    const ranges = intervals(rows, (r) => eligible.includes(r.item));
    for (const draw of draws) {
      assert.equal(
        draw.item,
        ranges.find((v) => draw.roll < v.end)?.item ?? null,
        JSON.stringify({ test, draw, eligible }),
      );
      count++;
    }
  }
  const witch = checks.findIndex((t) => t.creature === "blue_witch_copy1");
  assert.equal(outcomes[witch].draws[0].item, "PlanWater");
  assert.equal(outcomes.at(-2).draws[0].item, "Tier3UncommonMageCloak");
  assert.equal(outcomes.at(-1).draws[0].item, null);
  console.log("Validated draws", count);
  return checks.map(({ creature, farm, owned }, i) => ({
    creature,
    farm,
    owned,
    ...outcomes[i],
  }));
}
for (const source of [snapshot]) {
  const {
    result: { build, data },
  } = extract(source);
  const expected = mainTables(data);
  const { actual, aliases } = await inspect(
    (p) =>
      p.evaluate(
        (types) => ({
          aliases: Object.fromEntries(
            [...lab.aliases].filter(([key]) => !lab.items.has(key)),
          ),
          actual: Object.fromEntries(
            types.map((k) => {
              const v = lab.creatureLoot(k);
              return [
                k,
                v
                  ? {
                      droppedItems: v.droppedItems,
                      table: v.table.map((t) => ({
                        item: t.item.name,
                        probability: t.probability,
                      })),
                    }
                  : null,
              ];
            }),
          ),
        }),
        Object.keys(expected),
      ),
    source,
  );
  const usedAliases = {};
  for (const entry of Object.values(expected)) {
    for (const row of entry?.table ?? []) {
      if (Object.hasOwn(aliases, row.item)) {
        usedAliases[row.item] = aliases[row.item];
        row.item = aliases[row.item];
      }
    }
  }
  const diffs = Object.keys(actual).filter(
    (k) => !isDeepStrictEqual(actual[k], expected[k]),
  );
  const dir = "private/reports/" + build.asar;
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(
    dir + "/loot-check.json",
    JSON.stringify({ actual, diffs, usedAliases }, null, 2),
  );
  console.log(
    build.displayVersion,
    Object.keys(actual).length,
    Object.values(actual).filter(Boolean).length,
    diffs,
  );
  assert.deepEqual(diffs, []);
  const draws = await inspect((p) => checkRolls(p, expected, data), source);
  fs.writeFileSync(dir + "/draws.json", JSON.stringify(draws, null, 2));
  const sources = mainSources(expected, data);
  for (const [i, f] of data.farms.entries()) {
    if (f.specificDrop)
      assert.ok(sources[f.specificDrop.name].some((v) => v.farm === i + 1));
  }
  fs.writeFileSync(
    dir + "/main-sources.json",
    JSON.stringify(sources, null, 2),
  );
  console.log(Object.keys(sources).length);
}
