import type { Actor } from "./rules.ts";
import type { SourceId } from "./sources.ts";

// Parties from screenshots that players posted on Discord, together with the
// fight they won. Add one only if the player says so and every item drops
// before that fight, so that someone who is stuck there can use it. Parties
// for farming a raid wear its own rewards and don't help anyone beat it, and a
// raid with a tested party in centuryParties.ts needs no second one. The items
// were matched to the game's icons. If two items share icon and rarity, this
// lists the one from the higher tier.
export type PlayerParty = {
  raid: string;
  beat: string;
  from: SourceId;
  level?: number;
  wair?: number;
  roster: [role: Actor["role"], gear: string[], skills: string[]][];
};
const book = (id: string) => "Skillbook" + id;
const raider = (
  role: string,
  gear: string[],
  skills: string[],
): PlayerParty["roster"][number] => [role, gear, skills.map(book)];

export const playerParties = {
  penguins: {
    raid: "Penguin1",
    beat: "raid_penguinBaby",
    from: "penguinParty",
    wair: 65,
    roster: [
      raider(
        "Warrior",
        [
          "Tier13ArtifactWarriorItem2",
          "Tier13ArtifactWarriorItem1",
          "Tier13ItemSetWarriorAxe",
          "Tier13ArtifactWarriorItem1",
        ],
        [
          "MightyBlowLevel1",
          "AttackAOEPassive",
          "AttackAOEPassive",
          "AttackAOEPassive",
        ],
      ),
      raider(
        "Warrior",
        [
          "Tier13ItemSetWarriorHelmet",
          "Tier9WarriorSetItem1",
          "Tier13ArtifactWarriorItem4",
          "Tier13ArtifactWarriorItem4",
        ],
        ["SavingThrow", "Disarm", "RallyingCryLevel1", "WarCryLevel1"],
      ),
      raider(
        "Warrior",
        [
          "Tier13ArtifactWarriorItem2",
          "Tier13ArtifactWarriorItem1",
          "Tier13ItemSetWarriorBlade",
          "Tier13ArtifactWarriorItem1",
        ],
        [
          "MightyBlowLevel1",
          "AttackAOEPassive",
          "AttackAOEPassive",
          "AttackAOEPassive",
        ],
      ),
      raider(
        "Archer",
        [
          "Tier12ArtifactArcherItem1",
          "Tier13ArtifactArcherItem1",
          "Tier10ArcherSetItem",
          "Tier8ArtifactArcherBow",
        ],
        ["HailOfArrows", "MarkEnemyLevel1", "MultishotPassive", "QuickShot"],
      ),
      raider(
        "Archer",
        [
          "Tier12ArtifactArcherItem1",
          "Tier13ArtifactArcherItem1",
          "Tier12ItemSetArcher",
          "Tier8ArtifactArcherBow",
        ],
        ["HailOfArrows", "CripplingShot", "MultishotPassive", "QuickShot"],
      ),
      raider(
        "Priest",
        [
          "Tier13RarePriestItem2",
          "Tier13ArtifactPriestItem1",
          "Tier13ArtifactPriestItem1",
          "Tier13ArtifactPriestItem2",
        ],
        ["FlashHealLevel1", "DivineIntervention", "SacredRite", "Prayer"],
      ),
      raider(
        "Priest",
        [
          "Tier13RarePriestItem2",
          "Tier12ItemSetPriest",
          "Tier12ArtifactPriestItem1",
          "Tier13ArtifactPriestItem2",
        ],
        ["RejuvenationLevel1", "FlashHealLevel1", "HealAOEPassive", "Prayer"],
      ),
      raider(
        "Priest",
        [
          "Tier13RarePriestItem2",
          "Tier10PriestSetItem",
          "Tier12ArtifactPriestItem1",
          "Tier13ArtifactPriestItem2",
        ],
        ["Cleanse", "FlashHealLevel1", "HealAOEPassive", "Prayer"],
      ),
      raider(
        "Mage",
        [
          "Tier8ArtifactMageStaff",
          "Tier13ArtifactMageItem1",
          "Tier12ArtifactMageItem2",
          "Tier9ArtifactMageItem1",
        ],
        ["FireballActiveLevel1", "InnerCombustion", "Ignite", "ArcaneBarrage"],
      ),
      raider(
        "Mage",
        [
          "Tier11MageSetItem2",
          "Tier11MageSetItem1",
          "Tier13ItemSetMageStaff",
          "Tier9MageSetItem",
        ],
        ["FireballActiveLevel1", "InnerCombustion", "Ignite", "ArcaneBarrage"],
      ),
    ],
  },
} satisfies Record<string, PlayerParty>;
