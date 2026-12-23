import test from "node:test";
import assert from "node:assert/strict";
import { bookFamilies, data, bookLevel } from "../src/rules.ts";
import { matchesRank, rankLimit } from "../src/bookRank.ts";
test("Every mercenary family has exactly one book per displayed tier", () => {
  const groups = new Set(data.mercBooks.map((b) => b.family));
  assert.equal(groups.size, 76);
  for (const key of groups) {
    const rows = data.mercBooks.filter((b) => b.family === key);
    const ids = [...new Set(rows.map((b) => b.id))];
    assert.equal(ids.length, 3);
    for (const [tier, roman] of [
      ["normal", "I"],
      ["uncommon", "II"],
      ["rare", "III"],
    ]) {
      const found = ids.filter((id) => matchesRank(id, tier));
      assert.equal(found.length, 1);
      assert.ok(data.resources[found[0]].name.endsWith(" " + roman));
    }
  }
});
test("Highest listed level includes each raider skill exactly once", () => {
  for (const ids of bookFamilies.values()) {
    assert.deepEqual(
      ids.map(bookLevel),
      ids.map((_, n) => n + 1),
    );
    assert.deepEqual(
      ids.filter((id) => matchesRank(id, "highest")),
      [ids.at(-1)],
    );
    ids.forEach((id, n) => assert.ok(matchesRank(id, String(n + 1))));
  }
});

test("Known sources exclude unverified ranks and skills", () => {
  assert.ok(matchesRank("SkillbookFocusedShotLevel2", "sourced"));
  assert.ok(!matchesRank("SkillbookFocusedShotLevel3", "sourced"));
  assert.ok(!matchesRank("SkillbookEarthShaker", "sourced"));
  for (const ids of bookFamilies.values())
    assert.ok(ids.filter((id) => matchesRank(id, "sourced")).length <= 1);
});

test("Every level in a partially sourced family points to the same highest obtainable book", () => {
  const limits = [...bookFamilies.values()].filter((f) => rankLimit(f[0]));
  assert.equal(limits.length, 4);
  for (const family of limits) {
    for (const id of family)
      assert.deepEqual(rankLimit(id), {
        confirmed: family.at(-2),
        unconfirmed: family.length,
        bonusOnly: [
          "SkillbookMarkEnemyLevel1",
          "SkillbookRallyingCryLevel1",
        ].includes(family[0]),
      });
  }
});
