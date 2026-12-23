import { inspect, snapshot } from "../runtime.js";
import { extract } from "../extract.js";
import { restore } from "../archive.js";
import { farmEnemy } from "../mechanics.js";
import { mainTables } from "../loot.js";
import assert from "node:assert/strict";
import fs from "node:fs";
for (const source of [snapshot]) {
  const {
    result: { build, data, maps },
  } = extract(source);
  const dir = "private/reports/" + build.asar + "/";
  const tables = mainTables(data),
    { entries } = restore(source);
  const { aliases } = JSON.parse(fs.readFileSync(dir + "atlas.json"));
  const count = data.farms.length;
  const levels = Array.from({ length: 2 * count }, (_, i) => i + 1);
  const output = [];
  for (let i = 0; i < levels.length; i += 34) {
    const batch = levels.slice(i, i + 34);
    const rows = await inspect(
      (page) =>
        page.evaluate(async (levels) => {
          const s = lab.scene,
            rows = [];
          for (const level of levels) {
            const registry = lab.farms(),
              farm = registry[(level - 1) % registry.length];
            s.farm.deployToFarmLevel(level);
            for (
              let n = 0;
              n < 360 && s.farmInstance?.builtKey !== farm.mapKey;
              n++
            )
              await new Promise(requestAnimationFrame);
            const m = s.spawnSystem,
              a = s.farmInstance,
              spawns = m.deps.spawns();
            if (
              !spawns.length ||
              a.builtKey !== farm.mapKey ||
              s.farmLevel !== level
            )
              throw Error("Missing farm " + level);
            const enemies = m.monsterTypes.map((type, j) => {
              const { x, y } = spawns[j % spawns.length],
                v = m.deps.spawnMonsterAtTile(x, y, type).creature;
              return {
                type: v.type,
                maxHp: v.maxHp,
                damage: v.damage,
                xpBounty: v.xpBounty,
                goldBounty: v.goldBounty,
                respawn: m.getRespawnTime(v),
                loot: (v.lootTable ?? []).map((row) => [
                  row.item.name,
                  row.probability,
                ]),
              };
            });
            rows.push({
              level,
              key: a.builtKey,
              cap: m.maxEnemies,
              slots: m.spawnSlots.length,
              spawns: spawns.map((p) => [p.x, p.y]),
              enemies,
            });
            s.bounceToBaseInPlace();
          }
          return rows;
        }, batch),
      source,
    );
    assert.deepEqual(
      rows.map((r) => r.level),
      batch,
    );
    for (const row of rows) {
      const f = data.farms[(row.level - 1) % count],
        m = maps[f.mapKey];
      const prop = JSON.parse(entries.get(m.file)).properties.find(
        (p) => p.name === "max_enemies",
      );
      assert.equal(row.key, f.mapKey);
      assert.equal(row.cap, Number(prop.value), row.key);
      assert.equal(row.slots, row.cap);
      const points = m.markers
        .filter((k) => k.properties.some((p) => p.name === "spawn"))
        .map((p) => [p.x, p.y]);
      assert.deepEqual([...row.spawns].sort(), points.sort(), row.key);
      assert.deepEqual(
        row.enemies.map((v) => v.type),
        f.monsterTypes,
      );
      for (const { type, respawn, loot, ...stats } of row.enemies) {
        assert.deepEqual(stats, farmEnemy(row.level), row.level + " " + type);
        const expected = (tables[type]?.table ?? []).map((v) => [
          aliases[v.item] ?? v.item,
          v.probability,
        ]);
        if (f.specificDrop)
          expected.push([f.specificDrop.name, f.specificDrop.probability]);
        assert.deepEqual(loot, expected, row.level + " " + type);
        assert(Number.isFinite(respawn) && respawn > 0);
      }
    }
    output.push(...rows);
    console.log(build.displayVersion, output.length);
  }
  fs.writeFileSync(
    dir + "farm-locations.json",
    JSON.stringify({ asar: build.asar, output }, null, 2),
  );
}
