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
          rows = [],
          options = [
            "SkillbookHitstreakPassive",
            "SkillbookHealstreakPassive",
            "SkillbookIgnite",
            "SkillbookFrostShardActiveLevel1",
          ];
        p.update();
        p.update();
        for (const [id, v] of p.all) {
          const claims = [];
          for (const pick of [undefined, ...options]) {
            const paid = [],
              was = q.claimed.has(id),
              sink = Object.fromEntries(
                ["gold", "xp", "wisdom", "item"].map((k) => [
                  k,
                  (x) => paid.push([k, x]),
                ]),
              );
            q.claimed.delete(id);
            const early = q.claim(id, false, sink, pick),
              ok = q.claim(id, true, sink, pick),
              again = ok ? q.claim(id, true, sink, pick) : false;
            if (!was) q.claimed.delete(id);
            if (early || ok || again || paid.length)
              claims.push({ pick: pick ?? null, early, ok, again, paid });
          }
          rows.push({
            id,
            title: v.title,
            description: v.description,
            reward: v.reward,
            previous: p.getPreviousProphecies(id),
            next: p.getNextProphecies(id),
            state: v.getState(),
            goals: v.getGoals(),
            progress: v.getProgressValue(),
            claims,
          });
        }
        return { xp: s.gameSystem.getNextLevelRequiredXP(), rows };
      }),
    src,
  );

  console.log(meta.asar.slice(0, 8), JSON.stringify(result).slice(0, 1200));
  fs.writeFileSync(
    (process.env.IR_COVERAGE ?? process.env.IR_OBSERVATIONS) +
      "/" +
      meta.asar +
      "/questsettled.json",
    JSON.stringify(result),
  );
}
