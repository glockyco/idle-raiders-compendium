import { test } from "node:test";
import assert from "node:assert/strict";
import { readProgress, restoreProgress } from "../src/save-progress.ts";
const temple = "Temple of the Ancients";
const save = {
  maxFarmUnlocked: 1,
  meta: { crafting: {} },
  unlockedBuildings: [temple],
};
test("Building counts distinguish an unlocked Temple from a placed one", () => {
  for (const count of [0, 1]) {
    const p = readProgress({
      ...save,
      buildings: { [temple]: count, unknown: 1 },
    })!;
    assert.deepEqual(p.buildings, [temple]);
    assert.deepEqual(restoreProgress(p).placed, count ? [temple] : []);
  }
  const legacy = readProgress(save)!;
  assert.equal(restoreProgress(legacy).placed, undefined);
  assert.throws(() => readProgress({ ...save, buildings: { [temple]: -1 } }));
});
test("Armory and War Tent check lifetime clears after a reset", () => {
  const progress = readProgress({
    ...save,
    softResetCount: 1,
    meta: {
      ...save.meta,
      statSystem: JSON.stringify({
        totalFinishedRaids: { DawnFortress: 1, BurningCave: 0 },
      }),
    },
  })!;
  assert.deepEqual(progress.cleared, []);
  assert.deepEqual(restoreProgress(progress).everCleared, ["DawnFortress"]);
});
test("Normalize the Runesmith's internal building name and preserve extraction progress", () => {
  const p = readProgress({
    ...save,
    unlockedBuildings: ["Crafter's Shop"],
    buildings: { "Crafter's Shop": 1 },
    meta: {
      ...save.meta,
      statSystem: JSON.stringify({ _totalDismemberedItems: 99 }),
    },
  })!;
  assert.deepEqual(p.placed, ["Runesmith's shop"]);
  assert.deepEqual(p.buildings, p.placed);
  assert.equal(restoreProgress(p).extracted, 99);
  assert.throws(() => restoreProgress({ ...p, extracted: -1 }));
});
