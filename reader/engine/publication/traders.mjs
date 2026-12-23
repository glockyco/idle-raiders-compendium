import { inspect, snapshot } from "../runtime.js";
import { restore } from "../archive.js";
import fs from "node:fs";
import assert from "node:assert/strict";
const { entries, meta } = restore(snapshot);
const src = entries
  .get(
    [...entries.keys()].find((k) => /^web\/assets\/index-[^/]+\.js$/.test(k)),
  )
  .toString();
const live = await inspect((p) =>
  p.evaluate(() => {
    const t = lab.scene.tradingSystem;
    return {
      market: t.getTrader("Market").possible,
      tower: t.getTrader("ScholarsTower").possible,
      books: [...lab.items]
        .filter(([k, v]) => v.abilitySkill)
        .map(([id, v]) => ({
          id,
          base: v.baseLevelType?.replace(/Level1$/, ""),
          level: v.level,
        })),
    };
  }),
);
const start = src.indexOf("={Merchant:`BuildingPlan");
assert(start > 0 && start === src.lastIndexOf("={Merchant:`BuildingPlan"));
const raw = src.slice(start, src.indexOf("}", start));
const tokens = (key) =>
  [
    ...raw
      .split(key + ":[")[1]
      .split("]")[0]
      .matchAll(/`([^`]+)`/g),
  ].map((m) => m[1]);
const merchant = raw.split("`")[1].split(".");
assert.deepEqual(live.market, tokens("Market"));
assert.deepEqual(live.tower, [
  ...tokens("ScholarsTowerCore"),
  ...tokens("ScholarsTowerExtra"),
]);
const tower = live.tower.flatMap((id) => {
  const levels = live.books.filter((v) => v.base === id).map((v) => v.id);
  return levels.length ? levels : [id];
});
const rows = { Market: live.market, ScholarsTower: tower, Merchant: merchant };
console.log(
  live.books.length,
  Object.entries(rows).map(([key, v]) => [key, v.length]),
  tower.filter((id) => !live.books.some((v) => v.id === id)),
);
fs.writeFileSync(
  "private/publication-traders.json",
  JSON.stringify({ hash: meta.asar, rows }),
);
