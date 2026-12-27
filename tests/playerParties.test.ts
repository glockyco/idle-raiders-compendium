import test from "node:test";
import assert from "node:assert/strict";
import { bossTypes, orderedRaids } from "../src/fightOrder.ts";
import { playerParties, type PlayerParty } from "../src/playerParties.ts";
import { farmsFor, productSources } from "../src/productSources.ts";
import { raidSources } from "../src/raidSources.ts";
import { rewardsFor } from "../src/rewardOdds.ts";
import { data, items } from "../src/rules.ts";

const parties: PlayerParty[] = Object.values(playerParties);
const recipes = new Set(data.recipes.map((r) => r.id));

// A game update can remove or rename an item, which would break the raid page.
test("Players' parties only use gear and skills their raiders can wear", () => {
  for (const { raid, beat, roster } of parties) {
    const found = orderedRaids.find((r) => r.id === raid);
    assert(found && bossTypes(found).includes(beat), raid + " " + beat);
    assert.equal(roster.length, 10);
    for (const [role, gear, skills] of roster)
      for (const id of [...gear, ...skills]) {
        assert(items[id], id);
        assert(items[id].allowed?.includes(role) ?? true, role + " " + id);
      }
  }
});

// Rewards of a tier only drop once one of its bosses is dead, and bosses only
// drop their own items after you beat them. A party that needs the loot of
// the fight it is shown for can't help anyone win it.
function dropsBefore(id: string, { raid, beat }: PlayerParty) {
  const tier = data.tierRoutes.find((r) => r.id === raid)!.lootTier;
  const bosses = bossTypes(orderedRaids.find((r) => r.id === raid)!);
  const earlier = bosses.slice(0, bosses.indexOf(beat));
  return (
    rewardsFor(id).some((r) => r.level < tier) ||
    raidSources(id).some(({ area, drops }) =>
      area.id === raid
        ? drops.some((d) => earlier.some((b) => d.boss.id === raid + "-" + b))
        : data.tierRoutes.find((r) => r.id === area.id)!.lootTier < tier,
    ) ||
    farmsFor(id).length > 0 ||
    productSources(id).quests.length > 0 ||
    recipes.has(id)
  );
}
test("Everything a party wears drops before the fight it won", () => {
  for (const party of parties)
    for (const [, gear] of party.roster)
      for (const id of gear)
        assert(dropsBefore(id, party), party.raid + " " + id);
});
test("Loot of the fight itself doesn't count as gear for it", () => {
  const seer = { ...parties[0], raid: "LairOfTheSeer", beat: "oneMouth" };
  assert(!dropsBefore("Tier8UncommonWarriorTorso", seer));
  assert(!dropsBefore("SetOfTheAncientsMageStaff", seer));
  assert(dropsBefore("Tier7ArtifactWarriorTorso", seer));
});
