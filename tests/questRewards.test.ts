import test from "node:test";
import assert from "node:assert/strict";
import { data } from "../src/rules.ts";
import { routes, questObjective } from "../src/index.ts";
import { questRewards, rewardTarget } from "../src/questRewardData.ts";

test("The Crypt unlock and gold are separate from its book choice", () => {
  const { fixed, gold, choice } = questRewards(
    data.quests.find((q) => q.id === "ClearRaidCrypt")!,
  );
  assert.deepEqual(fixed, ["WoodsRaid"]);
  assert.equal(gold, 800);
  assert.deepEqual(choice, [
    "SkillbookHitstreakPassive",
    "SkillbookHealstreakPassive",
    "SkillbookFrostShardActiveLevel1",
  ]);
});

test("Quest rewards lead to reference pages, including upgrades and unlocks", () => {
  for (const quest of data.quests) {
    const { fixed, choice } = questRewards(quest);
    for (const id of [...fixed, ...choice]) {
      const target = rewardTarget(id);
      assert.ok(target.name && routes.includes(target.path), id);
    }
  }
  assert.equal(
    rewardTarget("TempleOfTheAncientsUnlock").path,
    "/buildings/TempleoftheAncients/",
  );
  assert.equal(rewardTarget("MaxActiveRaiderUpgrades").path, "/automation/");
});
test("Quest objectives and automatic learning are not claimable items", () => {
  for (const id of [
    "BuildTheBeastSlayer",
    "ExtractMaterials",
    "FindKeyToTheCrypt",
  ])
    assert.deepEqual(
      questRewards(data.quests.find((q) => q.id === id)!).fixed,
      [],
    );
});

test("Recruitment quests distinguish empty tents from a full party", () => {
  const text = (id: string) =>
    questObjective(data.quests.find((q) => q.id === id)!)!;
  assert.match(text("RallyYourRaiders"), /10 raiders/);
  assert.match(text("HireRaider2"), /10 kills on farms/);
  assert.match(text("HireRaider10"), /125 kills on farms/);
  assert.match(text("CommunionWithTheAncients"), /do a soft reset/);
});
