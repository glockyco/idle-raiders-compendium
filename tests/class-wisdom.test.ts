import { test } from "node:test";
import assert from "node:assert/strict";
import { classes } from "../src/rules.ts";
import { product } from "../src/index.ts";
import {
  classWisdom,
  wisdomClass,
  classUpgradeSummary,
  wisdom,
  costBetween,
} from "../src/wisdom.ts";

test("class upgrades have discoverable prices and reciprocal class links", () => {
  assert.deepEqual(Object.keys(classWisdom).sort(), [...classes].sort());
  assert.equal(wisdomClass.size, 8);
  for (const [role, ids] of Object.entries(classWisdom))
    for (const id of ids) {
      assert.equal(wisdomClass.get(id), role);
      assert.ok(classUpgradeSummary[id]);
      assert.ok(product(id).name.includes(wisdom[id].name));
      assert.ok(costBetween(wisdom[id], 0, 1)! > 0);
    }
});
