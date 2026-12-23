import assert from "node:assert/strict";
import test from "node:test";
import { items, itemRouting, data } from "../src/rules.ts";
import { bagFacts } from "../src/bag-routing.ts";

test("routing facts cover every item and agree with displayed tiers and levels", () => {
  assert.deepEqual(Object.keys(itemRouting).sort(), Object.keys(items).sort());
  for (const [id, item] of Object.entries(items)) {
    const facts = bagFacts(id);
    const headers = data.cards[id]
      .filter((r) => r.part === "head")
      .map((r) => r.text);
    assert.equal(
      facts.tier,
      Number(
        headers.find((t) => /^Raid Tier \d+ Item$/.test(t))?.split(" ")[2] ?? 0,
      ),
      id,
    );
    if (item.kind === "Skills") {
      assert.ok(headers.includes("Level " + facts.bookLevel), id);
      assert.equal(facts.rarity, headers.includes("Uncommon Item") ? 3 : 0, id);
    }
  }
});
