import { inspect } from "../runtime.js";
import assert from "node:assert/strict";

// One hour of work can be shared across miners, including across a reload.
const result = await inspect((page) =>
  page.evaluate(() => {
    const s = lab.scene;
    const m = s.miningSystem,
      d = s.miningDeps,
      g = s.gameSystem,
      rows = [];
    m.enable();
    m.setMaxMiners(20);
    for (const prospect of [0, 1, 2, 10])
      for (const workers of [1, 2, 5])
        for (let rank = 0; rank <= 5; rank++)
          for (const first of [false, true])
            for (const amount of [0, 0.5, 0.999999])
              for (const reload of [false, true]) {
                const roll = first ? 0.01 * rank - 1e-8 : 0.01 * rank;
                m.deserialize(
                  {
                    miners: Array.from({ length: workers }, () => ({
                      sw: 0,
                      isActive: true,
                    })),
                    upgrades: { prospect, lucky: rank },
                  },
                  true,
                  d,
                );
                g.setGold(1e6);
                let calls = 0;
                m.random = () => [roll, amount][calls++];
                const seconds = 3600 / workers;
                m.recomputeDefaultObsidianRate(d);
                m.accrue(seconds / 2);
                const partial = m.stone_hours;
                if (reload) m.deserialize(m.serialize(), true, d);
                m.accrue(seconds / 2);
                const items = [],
                  bag = { createItem: (k, n) => items.push([k, n]) };
                const found = m.payOutFinds(bag),
                  again = m.payOutFinds(bag);
                rows.push({
                  prospect,
                  workers,
                  rank,
                  first,
                  amount,
                  reload,
                  calls,
                  partial,
                  remainder: m.stone_hours,
                  found,
                  again,
                  items,
                });
              }
    return rows;
  }),
);
assert.equal(result.length, 864);
for (const row of result) {
  const { prospect, rank, first, amount } = row;
  const stones = first && rank ? 1 + Math.floor(amount * rank) : 0;
  const metals = prospect * 10;
  assert.equal(row.partial, rank ? 0.5 : 0);
  assert.equal(row.remainder, 0);
  assert.deepEqual(row.found, { metals, stones });
  assert.deepEqual(row.again, { metals: 0, stones: 0 });
  assert.deepEqual(row.items, [
    ...(metals ? [["VariousMetals", metals]] : []),
    ...(stones ? [["MysteryStone", stones]] : []),
  ]);
}

// The mine calculator uses these rates.
const rates = await inspect((page) =>
  page.evaluate(() => {
    const m = lab.scene.miningSystem,
      d = lab.scene.miningDeps,
      c = lab.scene.craftingSystem,
      rows = [];
    lab.scene.enableMine();
    for (const rank of [0, 10, 100, 500])
      for (const veins of [0, 1, 3, 10])
        for (const union of [0, 1, 5])
          for (const workers of [1, 5, 14]) {
            c.unlockedEquipmentStatImprovements = rank;
            m.deserialize(
              {
                miners: Array.from({ length: workers }, () => ({
                  sw: 0,
                  isActive: true,
                })),
                upgrades: { veins, union, shafts: 5 },
              },
              true,
              d,
            );
            m.recomputeDefaultObsidianRate(d);
            rows.push({
              veins,
              union,
              workers: m.getTotalActiveMiners(),
              need: d.getNecessaryObsidianForNextLevel(),
              hourly: m.getObsidianPerSecond() * 3600,
              wage: m.getMinerCost(),
              slots: m.getMaxMinersActive(),
            });
          }
    return rows;
  }),
);
for (const { veins, union, workers, need, hourly, wage, slots } of rates) {
  const expected = (workers * need * (1 + veins / 10)) / 4800;
  assert(Math.abs(hourly / expected - 1) < 1e-9);
  assert.equal(wage, Math.round(10000 * (1 + veins / 10) * (1 - union / 20)));
  assert.equal(slots, 10);
}
console.log(
  "Verified",
  result.length,
  "mine payouts and",
  rates.length,
  "rates",
);
