import { test } from "node:test";
import assert from "node:assert/strict";
import { data } from "../src/rules.ts";
import {
  baseOdds,
  rewardRaids,
  rewardRates,
  dropRequirement,
} from "../src/rewardOdds.ts";
test("base and earlier raid chances use one roll with cumulative cutoffs", () => {
  assert.deepEqual(rewardRates(1), {
    artifact: 2,
    rare: 18,
    uncommon: 130,
    common: 450,
  });
  assert.deepEqual(rewardRates(1, true), {
    artifact: 2,
    rare: 18,
    uncommon: 980,
    common: 3000,
  });
  assert.deepEqual(rewardRates(16), { artifact: 2, rare: 18 });
  assert.equal(
    baseOdds(data.buckets.find((r) => r.id === "VeteransHelmet")!),
    "1 in 1,500,000",
  );
  assert.deepEqual(
    rewardRaids(1).map((r) => r.id),
    ["Crypt", "WoodsRaid", "GardensOfEternity", "DawnFortress"],
  );
});
test("every list has a positive rate and its entries account for the full list", () => {
  for (const row of data.buckets) {
    assert(rewardRates(row.level)[row.rarity] > 0);
    const group = data.buckets.filter(
      (r) => r.level === row.level && r.rarity === row.rarity,
    );
    assert.equal(
      group.reduce((sum, r) => sum + r.weight, 0),
      row.total,
    );
    if (row.id === "NinjaNekoCat")
      assert.match(dropRequirement(row.id)!, /Hanzo/);
  }
});

test("limits can differ between pieces of the same set", () => {
  assert.match(dropRequirement("SetOfTheSealerMageRing")!, /don’t have a copy/);
  assert.match(dropRequirement("SetOfTheSealerArcherBow")!, /once you have 20/);
  assert.equal(dropRequirement("StylishHat"), undefined);
});

import { rewardProgress } from "../src/rewardOdds.ts";
import { readProgress, restoreProgress } from "../src/save-progress.ts";
import { fixture } from "./save-fixture.ts";
test("Tier 3 rewards need a qualifying boss even after reaching the Tower's third tier", () => {
  const cleared = [
    "Crypt",
    "WoodsRaid",
    "GardensOfEternity",
    "BurningCave",
    "ChamberOfTheSeal",
  ];
  const game = {
    ...fixture().s_subsystems,
    maxFarmUnlocked: 1,
    chainFinishedRaids: cleared,
  };
  const legacy = readProgress(game)!;
  assert.equal(rewardProgress(legacy).current, undefined);
  const before = readProgress({ ...game, bossKilled: [] })!;
  assert.deepEqual(rewardProgress(before), { progression: 3, current: 2 });
  const after = readProgress({
    ...game,
    bossKilled: ["blue_witch_copy1", "other"],
  })!;
  assert.deepEqual(after.bossKilled, ["blue_witch_copy1"]);
  assert.deepEqual(rewardProgress(restoreProgress(after)), {
    progression: 3,
    current: 3,
  });
  assert.equal(
    rewardProgress({ cleared: [], bossKilled: after.bossKilled }).current,
    1,
  );
});

test("seasonal bosses can drop earlier-tier rewards without unlocking the pool", () => {
  assert.deepEqual(
    rewardRaids(12)
      .map((r) => r.id)
      .sort(),
    ["GreenHouseOfTheBotanist", "LastBotanicum"],
  );
  assert.ok(rewardRaids(12, "extra").some((r) => r.id === "HalloweenSpecial"));
});
