import { test } from "node:test";
import assert from "node:assert/strict";
import { gearTiers, tierOptions } from "../src/equipment.ts";
test("Equipment uses item card tiers", () => {
  assert.equal(gearTiers.size, 540);
  assert.deepEqual(
    tierOptions,
    Array.from({ length: 16 }, (_, i) => i + 1),
  );
  assert.equal(gearTiers.get("AncientSword"), 1);
  assert.equal(gearTiers.get("BurningCaveMageRing"), 2);
  assert.equal(gearTiers.get("GoldenSword"), undefined);
});
