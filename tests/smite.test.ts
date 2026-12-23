import test from "node:test";
import assert from "node:assert/strict";
import { smite } from "../src/smite.ts";
test("Brian needs Smite and Judgement before Judgement Day repeats a hit", () => {
  const day = "MercBookJudgementDay",
    book = "MercBookJudgementRare";
  assert.equal(smite(9, [day, book]), undefined);
  assert.equal(smite(10, [day])?.second, 0);
  assert.deepEqual(smite(35, [day, book]), {
    first: 875,
    second: 437.5,
    cut: 0,
    stacks: 0,
  });
  assert.deepEqual(smite(90, [book, day]), {
    first: 1000,
    second: 500,
    cut: 3,
    stacks: 1,
  });
  assert.deepEqual(
    smite(65, ["MercBookJudgementCommon", "MercBookJudgementDayCommon"]),
    { first: 550, second: 82.5, cut: 2, stacks: 0 },
  );
});

import { data } from "../src/rules.ts";
import { displayedBookValue } from "../src/skillComparison.ts";
test("Judgement Day accounts for Smite’s cast time across all ranks", () => {
  const rows = data.mercBooks
    .filter((b) => b.family === "MercBookJudgementDay")
    .map((b) => data.cards[b.id].find((r) => r.label === "Second Smite after"));
  assert.equal(rows.length, 3);
  for (const row of rows) {
    assert.equal(row?.value, "2 seconds");
    assert.equal(
      displayedBookValue(row!.label!, row!.value!),
      "4 s · 3 s at Expertise 35",
    );
  }
});
