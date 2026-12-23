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
        const a = s.aiUpgradeSystem,
          r = s.raiders[0].creature,
          k = "TankAheadUpgrade",
          lead = s.tankLead,
          rows = [];
        if (!a.unlockUpgrade(k, 0)) throw Error(k);
        for (let index = 0; lab.raidDef(index); index++) {
          const map = lab.raidDef(index).mapKey;
          if (!s.deployRaidFromActivity(index)) throw Error("deploy " + map);
          for (let i = 0; i < 360 && !s.activeInstance.raidPopulated; i++)
            await new Promise(requestAnimationFrame);
          const world = s.activeInstance.map,
            spots = s.activeInstance
              .built()
              .tilemap.tankspots.map(({ x, y }) => [x, y]),
            samples = [];
          const old = Math.random;
          try {
            for (const active of [false, true]) {
              if (active && !a.activateUpgrade(k)) throw Error(k);
              for (const tank of [0, 1])
                for (let i = 0; i < spots.length; i++) {
                  lead.reset();
                  r.tank = tank;
                  let n = 0;
                  Math.random = () =>
                    n++ === 0 ? (i + 0.5) / spots.length : 0.5;
                  s.raidArrivalTankspot(r, world);
                  samples.push([active, tank, i, lead.spotOf(r)]);
                }
              if (active) a.deactivateUpgrade(k);
            }
          } finally {
            Math.random = old;
            lead.reset();
          }
          rows.push({ map, spots, samples });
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
      "/tankmaps.json",
    JSON.stringify(result),
  );
}
