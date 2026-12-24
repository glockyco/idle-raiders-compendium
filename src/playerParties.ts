import type { Actor } from "./rules.ts";
import type { SourceId } from "./sources.ts";

// Parties from screenshots that players posted on Discord, together with the
// fight they won. Add one only if the player says so. The items were matched
// to the game's icons. If two items share icon and rarity, this lists the one
// from the higher tier.
export type PlayerParty = {
  raids: string[];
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
  botanicum: {
    raids: ["LastBotanicum"],
    from: "botanicumParty",
    level: 271,
    wair: 22,
    roster: [
      raider(
        "Warrior",
        [
          "Tier9ArtifactWarriorItem5",
          "Tier10UncommonWarriorItem5",
          "Tier9WarriorSetItem1",
          "SetOfUndyingWarriorTorso",
        ],
        ["SavingThrow", "ChallengingCry", "Bulwark", "ShieldBlockLevel1"],
      ),
      raider(
        "Warrior",
        [
          "Tier10UncommonWarriorItem5",
          "Tier10UncommonWarriorItem5",
          "Tier8RareWarriorHelmet",
          "Tier8RareWarriorHelmet",
        ],
        [
          "Disarm",
          "ShieldBlockLevel1",
          "ShieldBlockLevel1",
          "AttackAOEPassive",
        ],
      ),
      raider(
        "Warrior",
        [
          "ForgottenSanctuaryWarriorSword",
          "Tier9ArtifactWarriorItem5",
          "Tier10UncommonWarriorItem5",
          "Tier9RareWarriorItem7",
        ],
        [
          "ShieldBlockLevel1",
          "ShieldBlockLevel1",
          "ShieldBlockLevel1",
          "AttackAOEPassive",
        ],
      ),
      raider(
        "Archer",
        [
          "Tier8ArtifactArcherBow",
          "Tier10ArtifactArcherItem1",
          "Tier9ArtifactArcherItem2",
          "Tier10ArtifactArcherItem3",
        ],
        [
          "ExplosionArrow",
          "ExplosionArrow",
          "ExplosionArrow",
          "ExplosionArrow",
        ],
      ),
      raider(
        "Archer",
        [
          "ForgottenSanctuaryArtifactArcherCloak",
          "Tier11UncommonArcherItem1",
          "Tier8RareArcherCloak",
          "Tier9ArtifactArcherItem3",
        ],
        [
          "MarkEnemyLevel1",
          "CripplingShot",
          "ExplosionArrow",
          "ExplosionArrow",
        ],
      ),
      raider(
        "Priest",
        [
          "Tier10RarePriestItem1",
          "Tier9ArtifactPriestItem6",
          "Tier10RarePriestItem3Bonus",
          "Tier11UncommonPriestItem3",
        ],
        ["Prayer", "Prayer", "FlashHealLevel1", "HealAOEActiveLevel1"],
      ),
      raider(
        "Priest",
        [
          "Tier9UncommonPriestItem2",
          "Tier9ArtifactPriestItem6",
          "Tier10RarePriestItem3Bonus",
          "Tier11UncommonPriestItem3",
        ],
        ["Prayer", "Prayer", "FlashHealLevel1", "HealAOEActiveLevel1"],
      ),
      raider(
        "Priest",
        [
          "Tier11UncommonPriestItem2",
          "Tier10RarePriestItem3Bonus",
          "AntiSporeCollar",
          "Tier11UncommonPriestItem3",
        ],
        ["Cleanse", "Prayer", "FlashHealLevel1", "HealAOEActiveLevel1"],
      ),
      raider(
        "Mage",
        [
          "Tier8ArtifactMageStaff",
          "Tier11UncommonMageItem1",
          "Tier8RareMageMote",
          "Tier9ArtifactMageItem3",
        ],
        [
          "FireballActiveLevel1",
          "InnerCombustion",
          "ArcaneBombardmentLevel1",
          "ArcaneBarrage",
        ],
      ),
      raider(
        "Mage",
        [
          "Tier9ArtifactMageItem4",
          "Tier9MageSetItem",
          "Tier10RareMageItem1Bonus",
          "Tier10RareMageItem1Bonus",
        ],
        ["FrostShardActiveLevel1", "ChillLevel1", "ChillLevel1", "ChillLevel1"],
      ),
    ],
  },
  penguins: {
    raids: ["Penguin1"],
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
  werewolf: {
    raids: ["CastleOfTheUndying", "TombOfThePharao", "LairOfTheSeer"],
    from: "werewolfParty",
    roster: [
      raider(
        "Warrior",
        [
          "SetOfUndyingWarriorTorso",
          "ForgottenSanctuaryWarriorShield",
          "Tier7ArtifactWarriorTorso",
          "Tier8UncommonWarriorShield",
        ],
        ["Bulwark", "SavingThrow", "TauntActive", "Bulwark"],
      ),
      raider(
        "Warrior",
        [
          "Tier8UncommonWarriorSpear",
          "Tier8RareWarriorHelmet",
          "Tier8UncommonWarriorTorso",
          "Tier8UncommonWarriorTorso",
        ],
        [
          "WarCryLevel1",
          "MightyBlowLevel1",
          "MightyBlowLevel1",
          "AttackAOEPassive",
        ],
      ),
      raider(
        "Warrior",
        [
          "ForgottenSanctuaryWarriorSword",
          "Tier8RareWarriorHelmet",
          "Tier8UncommonWarriorTorso",
          "Tier8UncommonWarriorTorso",
        ],
        [
          "MightyBlowLevel1",
          "MightyBlowLevel1",
          "AttackAOEPassive",
          "AttackAOEPassive",
        ],
      ),
      raider(
        "Archer",
        [
          "SetMountainRefugeArcherCrossbow",
          "Tier8UncommonArcherHelmet",
          "Tier8ArtifactArcherBow",
          "ForgottenSanctuaryArtifactArcherCloak",
        ],
        ["FocusedShotLevel1", "FocusedShotLevel1", "QuickShot", "Adrenaline"],
      ),
      raider(
        "Archer",
        [
          "Tier8RareArcherCloak",
          "Tier8UncommonArcherHelmet",
          "Tier8ArtifactArcherBow",
          "Tier8RareArcherCloak",
        ],
        ["MarkEnemyLevel1", "FocusedShotLevel1", "QuickShot", "Adrenaline"],
      ),
      raider(
        "Priest",
        [
          "Tier8UncommonPriestStaff",
          "Tier7ArtifactPriestRobe",
          "ForgottenSanctuaryArtifactPriestStaff",
          "Tier7RarePriestCloak",
        ],
        ["Prayer", "HealAOEActiveLevel1", "FlashHealLevel1", "SacredRite"],
      ),
      raider(
        "Priest",
        [
          "Tier5ArtifactPriestMask",
          "Tier8UncommonPriestStaff",
          "Tier8UncommonPriestGem",
          "Tier7RarePriestCloak",
        ],
        ["Prayer", "HealAOEActiveLevel1", "FlashHealLevel1", "FlashHealLevel1"],
      ),
      raider(
        "Priest",
        [
          "SetMountainRefugePriestGloves",
          "Tier6RarePriestRing",
          "Tier8UncommonPriestGem",
          "Tier7RarePriestCloak",
        ],
        ["Prayer", "HealAOEActiveLevel1", "FlashHealLevel1", "FlashHealLevel1"],
      ),
      raider(
        "Mage",
        [
          "Tier8ArtifactMageStaff",
          "Tier8RareMageStaff",
          "Tier8RareMageStaff",
          "Tier8RareMageMote",
        ],
        ["FireballActiveLevel1", "Ignite", "Ignite", "InnerCombustion"],
      ),
      raider(
        "Mage",
        [
          "SetOfTheAncientsMageStaff",
          "SetOfUndyingMageRobe",
          "Tier8RareMageStaff",
          "Tier8RareMageMote",
        ],
        ["FireballActiveLevel1", "Ignite", "Ignite", "InnerCombustion"],
      ),
    ],
  },
} satisfies Record<string, PlayerParty>;
