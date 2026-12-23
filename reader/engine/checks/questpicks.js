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
        const p = s.prophecySystem,
          q = s.questLogState,
          g = s.gameSystem,
          b = s.inventorySystem,
          h = s.questLogHooks(),
          rows = [];
        const keys = [
            "SkillbookHitstreakPassive",
            "SkillbookHealstreakPassive",
            "SkillbookIgnite",
            "SkillbookFrostShardActiveLevel1",
            "SummonMerchant",
          ],
          bag = () => keys.map((k) => b.count(k));
        for (const id of [
          "RallyYourRaiders",
          "ClearRaidCrypt",
          "PlaceBuildingtownhall",
          "AquireKnowledge",
          "ToArms",
          "enterRaid_q1",
          "placeBuilding_q1",
          "placeBuilding_q2",
          "placeBuilding_q3",
        ]) {
          const v = p.getProphecy(id);
          v.setState(1);
          for (const pick of id === "ClearRaidCrypt" ||
          id === "RallyYourRaiders"
            ? [undefined, ...keys.slice(0, 4)]
            : [undefined]) {
            b.clear();
            g.setGold(0);
            q.claimed.delete(id);
            const finished = v.isFinished(),
              ok = h.claim(id, pick),
              repeat = h.claim(id, pick);
            rows.push({
              id,
              pick: pick ?? null,
              finished,
              ok,
              repeat,
              gold: g.getGold(),
              items: bag(),
            });
          }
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
      "/questpicks.json",
    JSON.stringify(result),
  );
}
