import test from "node:test";
import assert from "node:assert/strict";
import { conflicts, fillRoster, fresh, newConflicts } from "../src/rules.ts";

test("A book without its Raider Upgrade doesn't block another raider's gear", () => {
  const party = { ...fresh(), roster: fillRoster([]) };
  const archer = party.roster.find((a) => a.role === "Archer")!;
  archer.skills = ["SkillbookHailOfArrows"];
  archer.variants = [{ options: {}, enchants: [] }];
  assert.equal(conflicts(party).length, 1);
  const next = structuredClone(party);
  next.roster[0].gear[0] = "BurningCaveWarriorShield";
  assert.deepEqual(
    newConflicts(party, next, undefined, { edited: 0, slot: 0 }),
    [],
  );
  // A second copy of the same book is a new problem.
  const second = structuredClone(party);
  const other = second.roster.filter((a) => a.role === "Archer")[1];
  other.skills = ["SkillbookHailOfArrows"];
  other.variants = [{ options: {}, enchants: [] }];
  assert.equal(newConflicts(party, second).length, 1);
});
