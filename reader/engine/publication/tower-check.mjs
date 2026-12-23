import { inspect, candidate } from "../runtime.js";
import { restore } from "../archive.js";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import fs from "node:fs";
const catalog = JSON.parse(fs.readFileSync("../compendium/src/catalog.json"));
assert.equal(catalog.build, restore(candidate).meta.build);
const result = await inspect(
  (p) =>
    p.evaluate(() => {
      const {
        merchant,
        books,
        pools,
        excluded,
        tiers,
        own,
        any,
        filter,
        rank,
      } = lab.towerRules();
      const tower = lab.scene.tradingSystem.getTrader("ScholarsTower");
      const normal = pools.ScholarsTowerCore.map((id) => books[id] ?? [id]);
      const extra = pools.ScholarsTowerExtra.map((id) => tower.resolve(id));
      const rows = [];
      for (let tier = 1; tier <= 16; tier++) {
        const draws = [];
        for (const roll of [0.005, 0.05, 0.2, 0.6]) {
          const seen = [];
          const shop = new merchant({
            currentProgressionTier: () => tier,
            maxProgressionTier: () => 16,
            rng: () => roll,
            scholarsTowerCore: pools.ScholarsTowerCore,
            skillbooksByLevel: () => books,
            occurrenceCount: (key) => {
              seen.push(key);
              return 0;
            },
          });
          shop.pickTowerBook();
          draws.push(seen.reverse());
        }
        rows.push(draws);
      }

      const offers = [];
      for (const chance of [0.14999, 0.15]) {
        const sequence = [0.1, 0.1, chance, 0],
          added = [];
        new merchant({
          currentProgressionTier: () => 1,
          maxProgressionTier: () => 1,
          rng: () => sequence.shift(),
          scholarsTowerCore: pools.ScholarsTowerCore,
          scholarsTowerExtra: pools.ScholarsTowerExtra,
          skillbooksByLevel: () => books,
          occurrenceCount: () => 0,
          scholarsTower: () => ({
            addOffer: (id) => added.push(tower.resolve(id)),
          }),
        }).dripScholarsTower();
        offers.push(added);
      }
      return {
        offers,
        merc: any(),
        ranks: [0, 0.8, 0.99].map((r) => rank(any(), r, undefined, 0)),
        normal,
        extra,
        rows,
        required: Object.entries(tiers)
          .filter(([k, v]) => !excluded.has(k))
          .map(([k, v]) => [k, v.tier]),
      };
    }),
  candidate,
);

assert.deepEqual(
  result.offers.map((a) => a.length),
  [2, 1],
);
assert.equal(result.offers[0][1], result.extra[0]);
assert.deepEqual(
  new Set(result.merc),
  new Set(catalog.mercBooks.map((b) => b.id)),
);
for (const [i, ids] of result.ranks.entries())
  for (const id of ids)
    assert.equal(catalog.cards[id][0].plate, ["normal", "uncommon", "rare"][i]);
const { normal, extra, required, rows } = result;
const levels = rows.map((draws) =>
  draws.map((ids) => {
    const level = normal.findIndex((a) => a.length === 3);
    const choice = normal[level].indexOf(ids[level]);
    assert(choice >= 0);
    assert.deepEqual(
      ids,
      normal.map((a) => a[Math.min(choice, a.length - 1)]),
    );
    return choice;
  }),
);
const text =
  JSON.stringify({
    build: catalog.build,
    normal,
    extra,
    required: Object.fromEntries(required),
    levels,
  }) + "\n";
const dest = "../compendium/src/tower.json";
const manifest = "../compendium/release.json";
const release = JSON.parse(fs.readFileSync(manifest));
assert.equal(release.build, catalog.build);
const hash = createHash("sha256").update(text).digest("hex");
if (process.argv.includes("--write")) {
  fs.writeFileSync(dest, text);
  release.tower = hash;
  fs.writeFileSync(manifest, JSON.stringify(release, null, 2) + "\n");
} else {
  assert.equal(fs.readFileSync(dest, "utf8"), text);
  assert.equal(release.tower, hash);
}
console.log(normal.flat().length, extra.length, levels);
