import test from "node:test";
import assert from "node:assert/strict";
import { bossTypes, orderedRaids } from "../src/fightOrder.ts";
import { playerParties, type PlayerParty } from "../src/playerParties.ts";
import { centuryParties } from "../src/centuryParties.ts";
import { farmsFor, productSources } from "../src/productSources.ts";
import { raidSources } from "../src/raidSources.ts";
import { rewardRaids, rewardsFor } from "../src/rewardOdds.ts";
import { data, items } from "../src/rules.ts";
import { offers } from "../src/tower.ts";
import { grants } from "../src/upgradeBooks.ts";

const parties: PlayerParty[] = [
  ...Object.values(playerParties),
  ...Object.entries(centuryParties).flatMap(([raid, { bosses }]) =>
    Object.entries(bosses).flatMap(([beat, choices]) =>
      choices.map(({ roster }) => ({
        raid,
        beat,
        from: "centuryGuide" as const,
        roster,
      })),
    ),
  ),
];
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

// Rewards of a tier only drop once one of its bosses is dead, in this raid or in
// another one of the same tier. Bosses only drop their own items after you beat
// them. A party that needs the loot of its own fight can't help anyone win it.
const tierOf = (id: string) =>
  data.tierRoutes.find((r) => r.id === id)!.lootTier;
const position = (id: string) => orderedRaids.findIndex((r) => r.id === id);
function dropsBefore(id: string, { raid, beat }: PlayerParty) {
  const tier = tierOf(raid);
  const bosses = bossTypes(orderedRaids[position(raid)]);
  const earlier = bosses.slice(0, bosses.indexOf(beat));
  const before = (other: string) =>
    tierOf(other) < tier ||
    (tierOf(other) === tier && position(other) < position(raid));
  const open =
    earlier.length > 0 ||
    rewardRaids(tier).some((r) => r.id !== raid && before(r.id));
  return (
    rewardsFor(id).some((r) => r.level < tier || (r.level === tier && open)) ||
    raidSources(id).some(({ area, drops }) =>
      area.id === raid
        ? drops.some((d) => earlier.some((b) => d.boss.id === raid + "-" + b))
        : before(area.id),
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
test("Players can have every book of a tested party before the fight", () => {
  for (const party of parties.filter((p) => p.from === "centuryGuide"))
    for (const [, , skills] of party.roster)
      for (const id of skills)
        assert(
          // New Priests start with Basic Heal.
          id === "SkillbookBasicHeal" ||
            offers.get(id)?.tiers.some((t) => t <= tierOf(party.raid)) ||
            grants[id] ||
            dropsBefore(id, party),
          party.raid + " " + id,
        );
});
// A party on a raid page has to win most fights at a strength the page names.
test("Every tested party wins, and more often when it is stronger", () => {
  for (const [raid, { bosses }] of Object.entries(centuryParties))
    for (const [boss, choices] of Object.entries(bosses))
      for (const { name, wins } of choices) {
        assert.equal(wins.length, 3, raid + " " + boss);
        const share = wins.map(([, , won, fights = 20]) => won / fights);
        assert(share[2] >= 0.75, raid + " " + boss);
        // By chance, a stronger party can win a little less often.
        for (const i of [1, 2])
          assert(share[i] >= share[i - 1] - 0.151, raid + " " + boss);
        // Parties share a table, except one for WAIR 0.
        if (name !== "WAIR 0")
          assert.deepEqual(
            wins.map(([level, wair]) => [level, wair]),
            choices[0].wins.map(([level, wair]) => [level, wair]),
          );
      }
});
test("Loot of the fight itself doesn't count as gear for it", () => {
  const seer = { ...parties[0], raid: "LairOfTheSeer", beat: "oneMouth" };
  assert(!dropsBefore("Tier8UncommonWarriorTorso", seer));
  assert(!dropsBefore("SetOfTheAncientsMageStaff", seer));
  assert(dropsBefore("Tier7ArtifactWarriorTorso", seer));
});
