import { inspect, snapshot } from "../runtime.js";
import { extract } from "../extract.js";
import { mainTables } from "../loot.js";
import fs from "node:fs";
import assert from "node:assert/strict";
for (const source of [snapshot]) {
  const {
    result: { build, data },
  } = extract(source);
  const out = await inspect(
    (page) =>
      page.evaluate(async () => {
        const s = lab.scene;
        const map = "Vikingforest2";
        s.deployRaidFromActivity(lab.raidIndex(map));
        for (let n = 0; n < 360 && !s.activeInstance.raidPopulated; n++)
          await new Promise(requestAnimationFrame);
        const a = s.activeInstance,
          r = s.raiders[0].creature,
          log = a.monsters.find(
            (v) => v.creature.type === "raid_woodLog",
          ).creature;
        for (let i = 0; i < 1200 && r.currentMap !== log.currentMap; i++)
          s.sim.advance(1000 / 60);
        const world = log.currentMap;
        const view = () => ({
          seen: a.monsters.map((v) => v.creature.type),
          onMap: world.entitiesOnMap.map((v) => v.type),
          state: s.raidSystem.serializeRaidMapStates()[map],
        });
        if (r.currentMap !== world) throw Error("No raid entry");
        const before = view();
        log.hp = 0;
        s.gameSystem.killEntity(r, log);
        const next = a.monsters.at(-1).creature;
        if (log === next) throw Error("No follow-up");
        const during = view();
        const detail = {
          type: next.type,
          typeHash: next.typeHash,
          maxHp: next.maxHp,
          damage: next.damage,
          draws: next.droppedItems ?? 1,
          loot: next.lootTable.map((v) => ({
            id: v.item.name,
            p: v.probability,
          })),
          active: next.activeAbilities.map((v) => v.name),
          passives: next.passivesList.map((v) => v.name),
        };
        const grants = [],
          combat = s.combat,
          old = combat.grantLoot,
          random = Math.random;
        try {
          combat.grantLoot = (target, item) => grants.push(item.name);
          Math.random = () => 0;
          next.hp = 0;
          s.gameSystem.killEntity(r, next);
        } finally {
          Math.random = random;
          combat.grantLoot = old;
        }
        return { before, during, after: view(), detail, grants };
      }),
    source,
  );
  const def = mainTables(data).centuryv08;
  assert.deepEqual(
    out.detail.loot,
    def.table.map((v) => ({ id: v.item, p: v.probability })),
  );
  assert.equal(out.detail.draws, def.droppedItems);
  assert.equal(out.detail.type, "raid_woodLog");
  assert.equal(out.detail.typeHash, -1310740831);
  assert.equal(out.detail.maxHp, 12000000000000);
  assert(!out.during.state?.deadGroups?.includes(2));
  assert.deepEqual(out.after.state.deadGroups, [2]);
  assert.ok(out.grants.includes(out.detail.loot[0].id));
  fs.writeFileSync(
    "private/reports/" + build.asar + "/wood-log-phase.json",
    JSON.stringify(
      { asar: build.asar, definition: "centuryv08", ...out },
      null,
      2,
    ),
  );
  console.log(
    build.displayVersion,
    "second phase, kill lock and first item confirmed",
  );
}
