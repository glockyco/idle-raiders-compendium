import { test } from "node:test";
import assert from "node:assert/strict";
import { fresh, actor, previewTransfer } from "../src/rules.ts";
import { partyImpact } from "../src/rosterChanges.ts";
test("Dropping Arcane Life affects unequipped raiders and removes Mage grants", () => {
  const p = fresh();
  p.roster = [
    actor("Warrior"),
    actor("Warrior"),
    actor("Priest"),
    actor("Mage"),
  ];
  p.roster[0].gear[0] = "Tier9WarriorSetItem1";
  p.roster[3].gear[0] = "Tier9MageSetItem";
  const next = previewTransfer(p, 1, 0, false).party!;
  const changes = partyImpact(p, next);
  assert.equal(changes[2].after.MAX_ENERGY, changes[2].before.MAX_ENERGY - 100);
  assert.deepEqual(
    changes[3].lost.map((g) => g.id),
    ["SkillbookMagicMissilesLevel1", "SkillbookArcaneBombardmentLevel1"],
  );
  assert.deepEqual(changes[2].lost, []);
  assert.deepEqual(partyImpact(next, p)[3].gained, changes[3].lost);
  const swap = previewTransfer(p, 1, 0, true).party!;
  assert.deepEqual(partyImpact(p, swap)[3].lost, []);
  assert.equal(p.roster[0].gear[0], "Tier9WarriorSetItem1");
});
