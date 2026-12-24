import test from "node:test";
import assert from "node:assert/strict";
import {
  expertiseXp,
  killExpertise,
  raiderXp,
  xpBetween,
} from "../src/levels.ts";

test("XP costs match amounts measured in the game", () => {
  assert.deepEqual(
    [1, 7, 8, 16, 49, 50, 200].map(raiderXp),
    [10, 45, 96, 315, 1060, 50000, 5918830],
  );
  assert.deepEqual(
    [1, 49, 50, 99, 100, 150].map(expertiseXp),
    [57063, 418217, 455753, 3481789, 5351359, 8801015],
  );
});
test("A range adds up the levels you leave, not the target level", () => {
  assert.equal(xpBetween(raiderXp, 1, 4), 10 + 20 + 24);
  assert.equal(xpBetween(raiderXp, 50, 50), 0);
});
test("Raid tiers and Mercenary Training multiply Expertise XP", () => {
  assert.equal(killExpertise(1000, 5, 2), 2250);
});
