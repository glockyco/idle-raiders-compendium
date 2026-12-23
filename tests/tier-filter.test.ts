import { test } from "node:test";
import assert from "node:assert/strict";
import { cardTier, inTierRange } from "../src/gearTier.ts";

test("Only a header establishes the equipment tier", () => {
  const text = "Raid Tier 12 Item";
  assert.equal(cardTier({ part: "head", text }), 12);
  assert.equal(cardTier({ part: "body", text }), undefined);
  assert.equal(cardTier({ part: "head", text: "Unknown" }), undefined);
});

test("Tier ranges include their endpoints and exclude untiered gear only when filtered", () => {
  assert.equal(inTierRange(undefined, "", ""), true);
  assert.equal(inTierRange(undefined, "", "2"), false);
  assert.equal(inTierRange(2, "2", "2"), true);
  assert.equal(inTierRange(3, "", "2"), false);
  assert.equal(inTierRange(1, "2", ""), false);
});
