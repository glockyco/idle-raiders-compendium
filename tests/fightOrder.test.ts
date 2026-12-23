import assert from "node:assert/strict";
import test from "node:test";
import { raids } from "../src/rules.ts";
import {
  orderedRaids,
  bossTypes,
  encounterTypes,
  fightGroups,
} from "../src/fightOrder.ts";
test("Raid picker order preserves every enemy and assignment key", () => {
  for (const raid of raids) {
    assert.deepEqual(
      new Set(encounterTypes(raid)),
      new Set(raid.spawns.map((s) => s.type)),
      raid.id,
    );
    assert.deepEqual(
      new Set(fightGroups(raid).map((g) => g[0])),
      new Set(raid.groups.map((g) => g[0])),
      raid.id,
    );
  }
  const woods = raids.find((r) => r.id === "WoodsRaid")!;
  assert.deepEqual(bossTypes(woods), ["bigtree", "harpy", "witch"]);
  assert.equal(woods.groups[0][0], "witch");
});

test("Raid lists use tier then picker sequence without changing assignment keys", () => {
  assert.equal(orderedRaids.length, raids.length);
  assert.deepEqual(new Set(orderedRaids), new Set(raids));
  assert.deepEqual(
    orderedRaids.filter((r) => r.tier === 1).map((r) => r.id),
    ["Crypt", "WoodsRaid", "GardensOfEternity", "DawnFortress"],
  );
  assert.ok(
    orderedRaids.every((r, i) => i === 0 || orderedRaids[i - 1].tier <= r.tier),
  );
});
