import test from "node:test";
import assert from "node:assert/strict";
import { fromSave } from "../src/io.ts";
import { inventoryChanges } from "../src/compareInventory.ts";
import { fixture } from "./save-fixture.ts";
import { product } from "../src/index.ts";

test("Save comparison uses actual quantities, includes reserved copies and prioritizes goals", () => {
  const a = fromSave(fixture()).stock;
  a.progress = {
    raiderLevel: 50,
    highest: 1,
    frontier: 1,
    unlocked: [],
    cleared: [],
    buildings: [],
    recipes: [],
  };
  const b = structuredClone(a);
  b.gold += 100;
  b.progress!.raiderLevel = 160;
  b.reserved = [];
  b.counts.LeatherArmor = 1;
  b.counts.AncientSword = 0;
  b.counts.MagicDust = 10;
  b.pendingArtifacts = 5;
  const result = inventoryChanges(a, b, new Set([product("MagicDust").path]));
  assert.deepEqual(
    result.totals.map((r) => r.name),
    ["Save level", "Gold"],
  );
  assert.deepEqual(
    result.items.map((r) => [r.name, r.before, r.after]),
    [
      ["Magic Dust", 0, 10],
      ["Ancient Sword", 1, 0],
    ],
  );
  assert.deepEqual(inventoryChanges(a, a, new Set()), {
    items: [],
    totals: [],
  });
});
