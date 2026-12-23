import test from "node:test";
import assert from "node:assert/strict";
import { projectMissiles } from "../src/missiles.ts";
import { bookFamilies } from "../src/rules.ts";
test("Magic Missiles pays for the cast, then checks each extra pair separately", () => {
  const [base] = bookFamilies.get("MagicMissiles")!;
  const [one, two] = bookFamilies.get("ArcaneBombardment")!;
  for (const [mana, shots, left] of [
    [29, 0, 29],
    [30, 3, 0],
    [38, 3, 8],
    [39, 5, 1],
    [40, 5, 2],
    [40.5, 5, 0.5],
    [48, 5, 8],
    [49, 7, 1],
  ]) {
    const v = projectMissiles(base, [one, two], true, mana);
    assert.deepEqual(
      [v.shots, v.left, v.cooldown],
      [shots, left, shots ? 0 : null],
    );
  }
  assert.equal(projectMissiles(base, [one], false, 40).shots, 3);
  assert.equal(projectMissiles(base, [one], false, 41).shots, 5);
});
