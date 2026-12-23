import { inspect, snapshot } from "../runtime.js";
import { restore } from "../archive.js";
import assert from "node:assert/strict";
import fs from "node:fs";
for (const src of [snapshot]) {
  const { meta } = restore(src);
  const result = await inspect(
    (page) =>
      page.evaluate(async () => {
        const s = lab.scene;
        const m = s.miningSystem,
          n = s.townNpcs,
          p = s.progressionSystem,
          rows = [];
        p.deserialize(100, 101, 0);
        m.enable();
        for (const level of [1, 26, 38, 49, 58, 26, 93]) {
          const key = lab.farms()[(level - 1) % lab.farms().length].mapKey;
          s.farm.deployToFarmLevel(level);
          for (let i = 0; i < 360 && s.farmInstance?.builtKey !== key; i++)
            await new Promise(requestAnimationFrame);
          if (s.farmInstance.builtKey !== key) throw Error(key);
          const active = n.onMineWorkerMap(),
            spot = n.deps.activeTilemap()?.genericSpots.mineWorkerSpot;
          const state = () => [
            m.mineWorkerWaitsOn(key),
            n.mineWorkerOnMap(),
            m.getMaxMinersActive(),
            [...m.serialize().already_used_maps_increase_mine_worker],
          ];
          const before = state();
          if (active && !n.mineWorkerOnMap()) {
            if (m.mineWorkerWaitsOn(key)) n.spawnMineWorker();
            else
              m.tryToSpawnMineWorkerOnThisMap(
                key,
                () => s.npcSystem.canSpawn("MineWorker"),
                () => n.spawnMineWorker(),
              );
          }
          const spawned = state();
          const npc = s.npcSystem
            .getNPCs("MineWorker")
            ?.find((v) => v.getEntity()?.currentMap === s.farmInstance.map);
          const pos = npc?.getEntity().getPosition();
          if (npc) n.mineWorkerTemplate().onClick(npc);
          rows.push({
            level,
            key,
            active,
            spot: spot ? [spot.x, spot.y] : null,
            pos: pos ? [pos.x, pos.y] : null,
            before,
            spawned,
            after: state(),
          });
        }
        return rows;
      }),
    src,
  );

  console.log(meta.asar.slice(0, 8), JSON.stringify(result).slice(0, 1200));
  fs.writeFileSync(
    (process.env.IR_COVERAGE ?? process.env.IR_OBSERVATIONS) +
      "/" +
      meta.asar +
      "/workerroute.json",
    JSON.stringify(result),
  );
}
