import test from "node:test";
import assert from "node:assert/strict";
import { centuryParties } from "../src/centuryParties.ts";
import { bossTypes } from "../src/fightOrder.ts";
import { findPages } from "../src/index.ts";
import { raids } from "../src/rules.ts";
import { testedBoss } from "../src/testedParty.ts";

test("Every boss of a raid with tested parties leads to one of them", () => {
  for (const raid of raids) {
    const tested = Object.keys(centuryParties[raid.id]?.bosses ?? {});
    for (const type of bossTypes(raid))
      assert.equal(
        tested.includes(testedBoss(raid.id, type) ?? ""),
        tested.length > 0,
        raid.id + " " + type,
      );
  }
});
test("A boss gets the party of its own fight, or of the next tested one", () => {
  assert.equal(testedBoss("BanishedWarriors", "banishedOrc2"), "banishedOrc1");
  assert.equal(testedBoss("BurningCave", "lavrador"), "lavarock");
  assert.equal(
    testedBoss("CastleOfTheUndying", "werewolfboss"),
    "werewolfboss",
  );
});
test("Bosses of one fight share a search result", () => {
  assert.equal(findPages("lizard setup").results.length, 1);
});
