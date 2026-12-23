import { test } from "node:test";
import assert from "node:assert/strict";
import { readProgress, restoreProgress } from "../src/save-progress.ts";
import { fixture } from "./save-fixture.ts";

test("Imported stock records offers independently of owned copies and paid farm items", () => {
  const d = fixture().s_subsystems;
  const progress = readProgress({
    ...d,
    maxFarmUnlocked: 1,
    maxFarmLevelReached: 20,
    farmItemsPaidThrough: 10,
    meta: {
      ...d.meta,
      trading: {
        traders: [
          {
            type: "Market",
            data: {
              offered: [
                { name: "ManaPotion", count: 2 },
                { name: "ScrollOfHealing", count: 0 },
              ],
            },
          },
          { type: "ScholarsTower", data: { offered: [] } },
        ],
      },
    },
  })!;
  assert.deepEqual(progress.offers, {
    Market: ["ManaPotion"],
    ScholarsTower: [],
  });
  assert.equal(progress.farmItemsPaidThrough, 10);
  const restored = restoreProgress(JSON.parse(JSON.stringify(progress)));
  assert.deepEqual(restored.offers, progress.offers);
  assert.equal(restored.farmItemsPaidThrough, 10);
  assert.throws(() =>
    restoreProgress({ ...progress, offers: { Market: [123 as any] } }),
  );
  assert.throws(() =>
    restoreProgress({ ...progress, farmItemsPaidThrough: -1 }),
  );
  assert.equal(
    readProgress({ ...d, maxFarmUnlocked: 1, maxFarmLevelReached: 20 })
      ?.farmItemsPaidThrough,
    20,
  );
  assert.equal(
    restoreProgress({ ...progress, farmItemsPaidThrough: undefined })
      .farmItemsPaidThrough,
    undefined,
  );
});
