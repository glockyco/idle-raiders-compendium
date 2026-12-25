import test from "node:test";
import assert from "node:assert/strict";
import {
  farmArtifacts,
  raidArtifacts,
  routeArtifacts,
} from "../src/runArtifacts.ts";

test("Farm rewards count from the level that unlocks them", () => {
  assert.equal(farmArtifacts(9), 0);
  assert.equal(farmArtifacts(10), 100);
  assert.equal(farmArtifacts(19), 100);
  assert.equal(farmArtifacts(20), 300);
});
test("A run counts every boss group on the way, including the last raid", () => {
  assert.equal(routeArtifacts("Crypt"), 20);
  assert.equal(routeArtifacts("WoodsRaid"), 110);
  assert.equal(raidArtifacts("WorldsEnd").all, 7 * 1820);
});
