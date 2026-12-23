import { inspect, snapshot } from "../runtime.js";
import { extract } from "../pipeline/extract.js";
import fs from "node:fs";
import assert from "node:assert/strict";
const {
  result: { data, build },
} = extract(snapshot);
const frames = {};
for (let i = 0; i < data.farms.length; i += 24) {
  const chunk = await inspect((page) =>
    page.evaluate(
      async (levels) => {
        const s = lab.scene,
          records = {};
        for (const level of levels) {
          const farm = lab.farms()[level - 1];
          s.farm.deployToFarmLevel(level);
          for (
            let n = 0;
            n < 360 && s.farmInstance?.builtKey !== farm.mapKey;
            n++
          )
            await new Promise(requestAnimationFrame);
          if (s.farmInstance?.builtKey !== farm.mapKey)
            throw Error(farm.mapKey);
          const m = s.spawnSystem;
          for (const type of m.monsterTypes) {
            if (records[type]) continue;
            const { x, y } = m.deps.spawns()[0],
              t = m.deps.spawnMonsterAtTile(x, y, type),
              f = t.sprite?.frame;
            if (!f) {
              const portrait = s.portraitOf(t.creature);
              if (!portrait?.parts?.length) throw Error(type);
              records[type] = { portrait };
            } else
              records[type] = {
                texture: t.sprite.texture.key,
                frame: f.name,
                x: f.cutX,
                y: f.cutY,
                w: f.cutWidth,
                h: f.cutHeight,
              };
          }
          s.bounceToBaseInPlace();
        }
        return records;
      },
      data.farms.slice(i, i + 24).map((_, j) => i + j + 1),
    ),
  );
  Object.assign(frames, chunk);
}
assert.deepEqual(
  Object.keys(frames).sort(),
  [...new Set(data.farms.flatMap((f) => f.monsterTypes))].sort(),
);
fs.writeFileSync(
  "private/publication-farm-portraits.json",
  JSON.stringify({ hash: build.asar, frames }),
);
console.log(Object.keys(frames).length, frames.redSlime);
