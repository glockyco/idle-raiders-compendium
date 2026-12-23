import {
  directHeal,
  multiHitDamage,
  energyDrain,
} from "../src/combatExamples.ts";
import test from "node:test";
import assert from "node:assert/strict";
test("Standard Priest heals apply outgoing and received bonuses once per target", () => {
  assert.deepEqual(directHeal("SkillbookGreatHeal", 10, 1.5, 1.25), {
    base: 600,
    total: 1125,
  });
  assert.equal(directHeal("SkillbookHealAOEActiveLevel1", 10, 1, 1)?.total, 15);
  assert.equal(directHeal("SkillbookFlashHealLevel3", 10, 1, 1)?.total, 150);
  assert.equal(directHeal("SkillbookBasicHeal", 10, 1, 1), null);
});
test("Beam damage includes five ticks and uses the target defense multiplier", () => {
  assert.deepEqual(multiHitDamage(225, 5, 0.8), { hit: 36, total: 180 });
  assert.deepEqual(multiHitDamage(5600, 5, 0.8), { hit: 896, total: 4480 });
});
test("Leaving early changes hit count without increasing damage per hit", () => {
  assert.deepEqual(multiHitDamage(225, 5, 0.8, 2), { hit: 36, total: 72 });
  assert.equal(multiHitDamage(225, 5, 0.8, 0).total, 0);
  assert.equal(multiHitDamage(1462.5, 15, 1, 2).total, 195);
});

test("Both beams drain up to three energy per hit, independent of damage", () => {
  assert.equal(energyDrain(15, 5), 15);
  assert.equal(energyDrain(15, 5, 0), 0);
  assert.equal(energyDrain(15, 5, 2), 6);
});
