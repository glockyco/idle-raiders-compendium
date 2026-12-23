import { inspect, snapshot } from "../runtime.js";
import { restore } from "../archive.js";
import assert from "node:assert/strict";
import fs from "node:fs";
for (const src of [snapshot]) {
  const { meta } = restore(src);
  const result = await inspect(
    (page) =>
      page.evaluate(() => {
        const s = lab.scene;
        const b = s.baseBuilding,
          p = s.prophecySystem,
          g = s.gameSystem,
          rows = [],
          bs = b.buildingPlacementSystem;
        g.setGold(1e7);
        const names = [
          "Town Hall",
          "Crafter's Shop",
          "Scholar's Tower",
          "Market",
          "Training Facility",
          "Mercenary Guild",
        ];
        for (const [i, k] of [
          "townhall",
          "craftinghouse",
          "scholarsTower",
          "market",
          "trainingFacility",
          "mercenaryGuild",
        ].entries()) {
          const name = names[i],
            def = b.buildingByName(name),
            foot = b.resolveBuildingFootprint(name),
            id = "PlaceBuilding" + k,
            q = p.getProphecy(id);
          const view = () => [
            g.getXP(),
            g.getNextLevelRequiredXP(),
            q.reward.xp,
            p.getProphecy(id).getState(),
            b.buildingCountByKey(k),
            g.getGold(),
            s.statSystem.getTotalBuildingsBuiltByBuilding(def),
          ];
          b.unlockBuilding(name);
          if (i === 0) {
            p.update();
            p.update();
            if (q.isActive()) throw Error("premature town hall quest");
            s.unlockedBaseBuilding = true;
          }
          p.update();
          p.update();
          const before = view();
          const build = () => {
            b.buildModeBuilding = def;
            const grid = b.baseGrid();
            for (let y = 2; y < 18; y++)
              for (let x = 1; x < 18; x++)
                if (b.canPlaceAtCursorTile(foot, x, y, grid).ok) {
                  b.tryPlaceAtTile(x, y);
                  return bs.getPlacedBuildings().find((v) => v.name === name);
                }
          };
          const rec = build(),
            placed = view();
          p.update();
          p.update();
          const complete = view(),
            claim = s.questLogHooks().claim(id),
            after = view();
          if (!rec) throw Error(name);
          b.demolishBuilding(rec, { exact: true, quiet: true });
          const removed = view();
          build();
          const rebuilt = view();
          rows.push({
            name,
            id,
            before,
            placed,
            complete,
            claim,
            after,
            removed,
            rebuilt,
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
      "/buildxp.json",
    JSON.stringify(result),
  );
}
