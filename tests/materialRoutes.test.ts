import { test } from "node:test";
import assert from "node:assert/strict";
import { materialRoutes, spareYield } from "../src/materialRoutes.ts";
import { extractionBudget } from "../src/extractionStock.ts";
import { data, fresh, type Stock } from "../src/rules.ts";
import { product } from "../src/index.ts";

test("shop materials have matching map chances across every listed enemy", () => {
  for (const [id, levels, price, chance] of [
    ["MagicDust", [49, 50, 51], 50, 0.02],
    ["MysteryStone", [52, 53], 500, 0.002],
    ["VariousMetals", [22], 50, 0.02],
    ["Obsidian", [23], 500, 0.002],
  ] as const) {
    const route = materialRoutes(id, 1)!;
    assert.deepEqual(
      route.farms.map((f) => f.level),
      levels,
    );
    assert.equal(route.price, price);
    assert.equal(route.built, undefined);
    for (const f of route.farms) {
      assert.equal(f.chance, chance);
      const rolls = data.farmLoot.filter(
        (r) => r.id === id && r.level === f.level,
      );
      assert.ok(rolls.length && rolls.every((r) => r.weight === chance));
    }
  }
  assert.equal(materialRoutes("OxHide", 1), undefined);
  assert.equal(materialRoutes("MagicDust", 0), undefined);
});
test("use only the shortfall, with one protected stack and no lucky rounding", () => {
  const stock = {
    counts: { HealingPotion: 40 },
    extractionStock: {
      HealingPotion: { bag: 40, plain: 21, loadout: 2, worn: 0 },
    },
    progress: {
      frontier: 48,
      placed: [],
      buildings: [],
      offers: { Merchant: ["MagicDust"] },
    },
  } as unknown as Stock;
  const goal = product("HealingPotion");
  const budget = extractionBudget(
    stock,
    { party: fresh(), loadouts: {} },
    { active: [goal], done: [], quantities: { [goal.path]: 5 } },
    [],
  )!;
  const route = materialRoutes("MagicDust", 200, stock, budget)!;
  assert.equal(route.saved, true);
  assert.equal(route.built, false);
  assert.equal(route.frontier, 48);
  assert.deepEqual(route.spare, {
    key: "HealingPotion",
    copies: 16,
    yieldCount: 16,
  });
  assert.equal(spareYield("MagicDust", 3, budget)?.copies, 3);
  assert.deepEqual(spareYield("MysteryStone", 2, budget), {
    key: "HealingPotion",
    copies: 10,
    yieldCount: 1,
  });
  stock.extractionStock!.HealingPotion.plain = 14;
  assert.equal(spareYield("MysteryStone", 1, budget), undefined);
});
