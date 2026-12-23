import { test } from "node:test";
import assert from "node:assert/strict";
import { bookFamilies } from "../src/rules.ts";
import { comparisonRows, bookStatLabel } from "../src/skillComparison.ts";
test("Shield Block includes mitigation even though the stat list omits it", () => {
  const rows = comparisonRows(bookFamilies.get("ShieldBlock")!);
  assert.deepEqual(rows.find((r) => r.key === "value")?.values, [
    "10%",
    "15%",
    "18%",
  ]);
  assert.deepEqual(rows.find((r) => r.key === "cost")?.values, [
    "25 Rage",
    "27.5 Rage",
    "32.5 Rage",
  ]);
});

test("book cards and comparisons distinguish extra mana from the base cost", () => {
  const ids = bookFamilies.get("ArcaneBombardment")!;
  const cost = comparisonRows(ids).find((row) => row.key === "cost")!;
  assert.equal(cost.label, "Extra cost");
  assert.equal(bookStatLabel(ids[0], "Cost to execute"), cost.label);
  assert.equal(
    bookStatLabel("SkillbookFocusedShot", "Cost to execute"),
    "Cost",
  );
  assert.equal(
    bookStatLabel(
      "MercBookLuckyCharm",
      "Dice rolls rolled again per adventure",
    ),
    "Rerolls per adventure",
  );
  assert.equal(
    bookStatLabel("MercBookLuckyCharm", "Adventure speed"),
    "Adventure speed",
  );
});
