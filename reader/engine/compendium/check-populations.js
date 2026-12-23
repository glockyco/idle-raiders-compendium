import { inspect, snapshot } from "../runtime.js";
import { extract } from "../extract.js";
import fs from "node:fs";
import assert from "node:assert/strict";
for (const source of [snapshot]) {
  const {
    result: { build, data },
  } = extract(source);
  const dir = "private/reports/" + build.asar + "/populations";
  fs.mkdirSync(dir, { recursive: true });
  const requests = data.raidList.filter(
    (row) =>
      !process.argv.slice(2).length || process.argv.slice(2).includes(row.map),
  );
  assert(requests.length);
  const live = [];
  for (let i = 0; i < requests.length; i += 4) {
    const maps = requests.slice(i, i + 4);
    const rows = await inspect(
      (page) =>
        page.evaluate(
          async (maps) => {
            const s = lab.scene,
              out = [];
            // Capture before the first movement update, even on a slow frame.
            let monsters;
            const populate = s.spawnRaidPopulation;
            s.spawnRaidPopulation = function (...args) {
              const result = populate.apply(this, args);
              monsters = this.activeInstance.monsters.map(({ creature: c }) => {
                const { x, y } = c.getPosition();
                return {
                  type: c.type,
                  family: c.family,
                  x,
                  y,
                  maxHp: c.maxHp,
                  damage: c.damage,
                  draws: c.droppedItems ?? 1,
                  loot: (c.lootTable ?? []).map((v) => ({
                    id: v.item.name,
                    p: v.probability,
                  })),
                  active: c.activeAbilities?.map((v) => v.name) ?? [],
                  passives: c.passivesList?.map((v) => v.name) ?? [],
                };
              });
              return result;
            };
            for (const map of maps) {
              monsters = undefined;
              const i = lab.raidIndex(map);
              if (!s.deployRaidFromActivity(i)) throw Error("Rejected " + map);
              for (let n = 0; n < 360 && !s.activeInstance.raidPopulated; n++)
                await new Promise(requestAnimationFrame);
              const a = s.activeInstance;
              if (!a.raidPopulated || s.currentMode !== "RAID")
                throw Error("Missing population " + map);
              if (!monsters) throw Error("No spawn snapshot " + map);
              const { bossTypes, encounters, doNotSpawn = [] } = lab.raidDef(i);
              out.push({
                bossTypes,
                encounters,
                doNotSpawn,
                map,
                builtKey: a.builtKey,
                width: a.tilemap?.widthInPixels,
                height: a.tilemap?.heightInPixels,
                monsters,
              });
              s.bounceToBaseInPlace();
            }
            s.spawnRaidPopulation = populate;
            return out;
          },
          maps.map((v) => v.map),
        ),
      source,
    );
    for (const [j, row] of rows.entries()) {
      const raid = maps[j];
      assert.equal(row.map, raid.map);
      assert.deepEqual(row.encounters, raid.groups, raid.map);
      assert.ok(
        [raid.map, raid.mapAsset].includes(row.builtKey),
        row.builtKey + " vs " + raid.map,
      );
      assert.ok(row.monsters.length > 0, raid.id);
      for (const m of row.monsters)
        assert([m.x, m.y, m.maxHp, m.damage].every(Number.isFinite), m.type);
      const missing = raid.groups
        .flat()
        .filter((id) => !row.monsters.some((v) => v.type === id));
      const record = { asar: build.asar, id: raid.id, ...row, missing };
      fs.writeFileSync(
        dir + "/" + raid.id + ".json",
        JSON.stringify(record, null, 2),
      );
      live.push(record);
      console.log(build.displayVersion, raid.id, row.monsters.length, missing);
    }
  }
  assert.equal(live.length, requests.length);
}
