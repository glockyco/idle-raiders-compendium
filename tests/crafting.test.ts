import test from "node:test";
import assert from "node:assert/strict";
import { data } from "../src/rules.ts";
import { batchLimit, craftBudget } from "../src/crafting.ts";
test("Recipe totals and shortages respect every ingredient and single-use limits", () => {
  for (const r of data.recipes) {
    const qty = r.once ? 1 : 3;
    const stock = {
      gold: qty * r.gold,
      wisdom: qty * r.artifacts,
      counts: Object.fromEntries(r.items.map((v) => [v.item, qty * v.count])),
    };
    const { rows, maximum } = craftBudget(r, qty, stock);
    assert.equal(maximum, qty);
    assert.ok(rows.every((v) => v.total === v.available && v.missing === 0));
    for (const key of Object.keys(stock.counts)) {
      stock.counts[key]--;
      const short = craftBudget(r, qty, stock);
      assert.equal(short.maximum, qty - 1);
      assert.equal(short.rows.find((v) => v.item === key)?.missing, 1);
      stock.counts[key]++;
    }
    assert.equal(craftBudget(r, qty).maximum, undefined);
    for (const bad of [0, 0.5, batchLimit(r) + 1])
      assert.throws(() => craftBudget(r, bad));
  }
});
