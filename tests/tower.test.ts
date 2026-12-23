import test from "node:test";
import assert from "node:assert/strict";
import {
  offers,
  requiredRaids,
  levelOdds,
  rankOdds,
  tiers,
} from "../src/tower.ts";
import { data, raids } from "../src/rules.ts";
import { acquisition } from "../src/acquisition.ts";

test("Tower restocks match the picker, including the final tier fallback", () => {
  assert.equal(offers.size, 48);
  assert.deepEqual(
    [...offers.keys()],
    data.traders.find((t) => t.id === "ScholarsTower")!.ids,
  );
  for (const id of ["SkillbookMarkEnemy", "SkillbookRallyingCry"]) {
    assert.deepEqual(offers.get(id + "Level1")?.tiers, tiers);
    assert.ok(!acquisition.get(id + "Level2")?.has("Traders"));
  }
  assert.deepEqual(
    offers.get("SkillbookShieldBlockLevel1")?.tiers,
    [1, 2, 3, 4, 16],
  );
  assert.deepEqual(
    offers.get("SkillbookShieldBlockLevel2")?.tiers,
    [2, 3, 4, 5, 6, 7],
  );
  assert.deepEqual(
    offers.get("SkillbookFireballActiveLevel2")?.tiers,
    tiers.slice(1),
  );
  assert.deepEqual(levelOdds(5), [0, 99, 1]);
  assert.deepEqual(levelOdds(16), [30, 0, 70]);
  for (const [id, tier] of requiredRaids)
    assert.equal(raids.find((r) => r.id === id)?.tier, tier);
});
test("Every eligible mercenary skill has all three ranks", () => {
  assert.deepEqual(rankOdds(0), [72, 24, 4]);
  assert.deepEqual(rankOdds(10), [63.2, 31.6, 5.3]);
  for (const owner of Object.keys(data.mercNames)) {
    const books = data.mercBooks.filter((b) => b.owner === owner);
    for (const family of new Set(books.map((b) => b.family))) {
      assert.deepEqual(
        books
          .filter((b) => b.family === family)
          .map((b) => data.cards[b.id][0].plate)
          .sort(),
        ["normal", "rare", "uncommon"],
      );
    }
  }
});
