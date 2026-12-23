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
        const g = s.raidSystem,
          a = s.aiUpgradeSystem,
          rows = [];
        const slots = () => {
          s.recomputeAISlots();
          return a.getMaxActiveUpgrades();
        };
        for (let i = 0; lab.raidDef(i); i++) {
          const v = lab.raidDef(i),
            key = v.mapKey;
          g.clearFinishedRaids();
          const base = slots();
          g.markRaidFinished(key);
          const single = slots();
          g.markRaidFinished(key);
          const twice = slots();
          g.clearFinishedRaids();
          rows.push([key, base, single, twice, slots()]);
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
      "/aislotraid.json",
    JSON.stringify(result),
  );
}
