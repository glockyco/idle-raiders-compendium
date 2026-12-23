import { test } from "node:test";
import assert from "node:assert/strict";
import { bookDescription } from "../src/ItemSummary.ts";

test("Book descriptions reflect the equipped skill cost, including increases and unchanged costs", () => {
  for (const [id, pattern] of [
    ["MercBookQuickShot", /Raises .*Explosion Arrow from 75 to 85/],
    ["MercBookQuickShotUncommon", /still costs 75 mana/],
    ["MercBookQuickShotRare", /Lowers .*Explosion Arrow from 75 to 60/],
    ["MercBookLightDraw", /Lowers .*Focused Shot from 100 to 80/],
    ["MercBookLightDrawUncommon", /Lowers .*Focused Shot from 100 to 65/],
    ["MercBookLightDrawRare", /Lowers .*Focused Shot from 100 to 50/],
  ] as const)
    assert.match(bookDescription(id) ?? "", pattern, id);
});
