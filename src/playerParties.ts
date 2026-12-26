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
  witch: {
    raids: ["icy_caverns_r1"],
    from: "witchParty",
    roster: [
      raider(
        "Warrior",
        [
          "Tier1RareWarriorHelmet",
          "BurningCaveWarriorShield",
          "BurningCaveWarriorArmor",
          "BurningCaveWarriorArmor",
        ],
        ["Bulwark", "ShieldBlockLevel1", "TauntActive"],
      ),
      raider(
        "Warrior",
        [
          "SetOfTheSealerWarrior2hAxe",
          "BurningCaveWarriorHatchet",
          "Tier2WarriorCloak",
          "FrozenCoastWarriorHelmet",
        ],
        [
          "MightyBlowLevel1",
          "AttackAOEPassive",
          "PrimalRage",
          "HitstreakPassive",
        ],
      ),
      raider(
        "Warrior",
        [
          "BurnedOutSeal",
          "BurningCaveWarriorHatchet",
          "BurningCaveWarriorRing",
          "BurningCaveWarriorHatchet",
        ],
        ["RallyingCryLevel1", "WarCryLevel1", "WarCryLevel1", "WarCryLevel1"],
      ),
      raider(
        "Priest",
        [
          "BurningCavePriestStaff",
          "BurningCavePriestStaff",
          "BurningCavePriestRing",
          "BurningCavePriestTorso",
        ],
        ["FlashHealLevel1", "BasicHeal", "HealAOEPassive", "HealstreakPassive"],
      ),
      raider(
        "Priest",
        [
          "BurningCavePriestStaff",
          "BurningCavePriestStaff",
          "SetOfTheSealerPriestStaff",
          "BurningCavePriestTorso",
        ],
        [
          "FlashHealLevel1",
          "RejuvenationLevel1",
          "BasicHeal",
          "HealstreakPassive",
        ],
      ),
      raider(
        "Priest",
        [
          "BurningCavePriestStaff",
          "BurningCavePriestStaff",
          "BurningCavePriestCloak",
          "HumblePriestStaff",
        ],
        ["RejuvenationLevel1", "BasicHeal", "HealstreakPassive"],
      ),
      raider(
        "Archer",
        [
          "SetOfTheSealerArcherBow",
          "SetOfTheSealerArcherBowString",
          "BurningCaveArcherBow",
          "BurningCaveArcherRing",
        ],
        ["HailOfArrows", "QuickShot", "Adrenaline", "HitstreakPassive"],
      ),
      raider(
        "Archer",
        [
          "BurningCaveArcherBow",
          "BurningCaveArcherBow",
          "BurningCaveArcherHelmet",
          "BurningCaveArcherTorso",
        ],
        ["HailOfArrows", "QuickShot", "Adrenaline", "HitstreakPassive"],
      ),
      raider(
        "Mage",
        [
          "FrozenCoastMageStaffCopy",
          "FrozenCoastMageStaffCopy",
          "FrozenCoastMageStaffCopy",
          "SetOfTheSealerMageRing",
        ],
        [
          "MagicMissilesLevel1",
          "ArcaneBombardmentLevel1",
          "ArcaneBarrage",
          "ArcaneFrenzyLevel1",
        ],
      ),
      raider(
        "Mage",
        [
          "FrozenCoastMageStaffCopy",
          "FrozenCoastMageStaffCopy",
          "FrozenCoastMageStaffCopy",
          "SetOfTheSealerMageTalisman",
        ],
        [
          "FrostShardActiveLevel1",
          "FrostShardActiveLevel1",
          "ChillLevel1",
          "ChillLevel1",
        ],
      ),
    ],
  },
  golem: {
    raids: ["MountainRefuge"],
    from: "golemParty",
    level: 59,
    wair: 1,
    roster: [
      raider(
        "Warrior",
        [
          "BurningSeal",
          "MountainRefugeWarriorShield",
          "MountainRefugeWarriorShield",
          "SetOfTheFrozenWarriorArmor",
        ],
        ["Bulwark", "Bulwark", "Bulwark", "TauntActive"],
      ),
      raider(
        "Warrior",
        [
          "SetOfTheFrozenWarriorGloves",
          "FrozenCoastWarriorSpear",
          "SetOfTheFrozenWarriorAxe",
          "BurningCaveWarriorArmor",
        ],
        ["MightyBlowLevel1", "PrimalRage", "PrimalRage", "UnrelentingAssault"],
      ),
      raider(
        "Warrior",
        [
          "SetOfTheSealerWarrior2hAxe",
          "FrozenCoastWarriorSpear",
          "Tier5UncommonWarriorSpear",
          "BurningCaveWarriorArmor",
        ],
        [
          "MightyBlowLevel1",
          "PrimalRage",
          "AttackAOEPassive",
          "UnrelentingAssault",
        ],
      ),
      raider(
        "Archer",
        [
          "Tier3RareArcherHelmet",
          "SetOfTheSealerArcherBowString",
          "Beastslayer",
          "Tier4UncommonArcherTorso",
        ],
        ["QuickShot", "QuickShot", "Adrenaline", "FocusedShotLevel1"],
      ),
      raider(
        "Archer",
        [
          "SetOfTheSealerArcherBow",
          "SetOfTheFrozenArcherBow",
          "Tier4UncommonArcherTorso",
          "Tier4UncommonArcherTorso",
        ],
        ["MarkEnemyLevel1", "MarkEnemyLevel1", "QuickShot", "QuickShot"],
      ),
      raider(
        "Priest",
        [
          "SetOfTheSealerPriestStaff",
          "SetOfTheFrozenPriestTalisman",
          "Tier5UncommonPriestPotion",
          "MountainRefugePriestTorso",
        ],
        ["FlashHealLevel1", "FlashHealLevel1", "HealAOEPassive", "Prayer"],
      ),
      raider(
        "Priest",
        [
          "Tier4RarePriestStaff",
          "BurningCavePriestStaff",
          "BurningCavePriestStaff",
          "MountainRefugePriestTorso",
        ],
        ["BasicHeal", "FlashHealLevel1", "HealstreakPassive", "Prayer"],
      ),
      raider(
        "Priest",
        [
          "BurningCavePriestStaff",
          "BurningCavePriestStaff",
          "BurningCavePriestStaff",
          "Tier4UncommonPriestCharm",
        ],
        ["BasicHeal", "FlashHealLevel1", "HealstreakPassive", "Prayer"],
      ),
      raider(
        "Mage",
        [
          "Tier4UncommonMageGem",
          "Tier4UncommonMageGem",
          "Tier4UncommonMageGem",
          "Tier4UncommonMageGem",
        ],
        ["FireballActiveLevel1", "Ignite", "Ignite", "Ignite"],
      ),
      raider(
        "Mage",
        [
          "SetOfTheSealerMageTalisman",
          "SetOfTheSealerMageRing",
          "SetOfTheFrozenMageStaff",
          "MountainRefugeMageCap",
        ],
        [
          "FrostShardActiveLevel1",
          "FrostShardActiveLevel1",
          "ChillLevel1",
          "ChillLevel1",
        ],
      ),
    ],
  },
  manufactory: {
    raids: ["ArcaneManufactory"],
    from: "manufactoryParty",
    level: 298,
    wair: 0,
    roster: [
      raider(
        "Warrior",
        [
          "ForgottenSanctuaryWarriorSword",
          "Tier9ArtifactWarriorItem5",
          "Tier8RareWarriorHelmet",
          "Tier9ArtifactWarriorItem1",
        ],
        [
          "AttackAOEPassive",
          "AttackAOEPassive",
          "MightyBlowLevel1",
          "ShieldBlockLevel1",
        ],
      ),
      raider(
        "Warrior",
        [
          "Tier9ArtifactWarriorItem3",
          "Tier9ArtifactWarriorItem5",
          "Tier8RareWarriorHelmet",
          "Tier8RareWarriorHelmet",
        ],
        [
          "AttackAOEPassive",
          "AttackAOEPassive",
          "MightyBlowLevel1",
          "ShieldBlockLevel1",
        ],
      ),
      raider(
        "Warrior",
        [
          "Tier9ArtifactWarriorItem3",
          "Tier9ArtifactWarriorItem5",
          "Tier8RareWarriorHelmet",
          "Tier8RareWarriorHelmet",
        ],
        ["TauntActive", "Bulwark", "Disarm", "ShieldBlockLevel1"],
      ),
      raider(
        "Mage",
        [
          "Tier8ArtifactMageStaff",
          "Tier8ArtifactMageStaff",
          "Tier8ArtifactMageStaff",
          "Tier9ArtifactMageItem1",
        ],
        ["FireballActiveLevel1", "Ignite", "Ignite", "InnerCombustion"],
      ),
      raider(
        "Mage",
        [
          "Tier8ArtifactMageStaff",
          "Tier8ArtifactMageStaff",
          "Tier8ArtifactMageStaff",
          "Tier9ArtifactMageItem1",
        ],
        ["FireballActiveLevel1", "Ignite", "Ignite", "InnerCombustion"],
      ),
      raider(
        "Archer",
        [
          "Tier8ArtifactArcherBow",
          "Tier8UncommonArcherHelmet",
          "Tier9ArtifactArcherItem3",
          "Tier9ArtifactArcherItem3",
        ],
        ["QuickShot", "QuickShot", "CalmingShot", "MarkEnemyLevel1"],
      ),
      raider(
        "Archer",
        [
          "Tier8ArtifactArcherBow",
          "Tier8UncommonArcherHelmet",
          "Tier9ArtifactArcherItem3",
          "Tier9ArtifactArcherItem3",
        ],
        ["QuickShot", "QuickShot", "CalmingShot", "Adrenaline"],
      ),
      raider(
        "Priest",
        [
          "ForgottenSanctuaryArtifactPriestStaff",
          "Tier7ArtifactPriestRobe",
          "Tier7ArtifactPriestRobe",
          "Tier7RarePriestCloak",
        ],
        ["RejuvenationLevel1", "FlashHealLevel1", "FlashHealLevel1", "Prayer"],
      ),
      raider(
        "Priest",
        [
          "Tier9ArtifactPriestItem4",
          "Tier7ArtifactPriestRobe",
          "Tier7ArtifactPriestRobe",
          "Tier7RarePriestCloak",
        ],
        ["RejuvenationLevel1", "FlashHealLevel1", "FlashHealLevel1", "Prayer"],
      ),
      raider(
        "Priest",
        [
          "Tier7ArtifactPriestRobe",
          "Tier7ArtifactPriestRobe",
          "Tier7ArtifactPriestRobe",
          "Tier7RarePriestCloak",
        ],
        ["RejuvenationLevel1", "FlashHealLevel1", "FlashHealLevel1", "Prayer"],
      ),
    ],
  },
  orcs: {
    raids: ["BanishedWarriors"],
    from: "orcParty",
    level: 52,
    wair: 11,
    roster: [
      raider(
        "Warrior",
        [
          "SetOfUndyingWarriorTorso",
          "Tier9WarriorSetItem1",
          "ForgottenSanctuaryWarriorShield",
          "Tier9UncommonWarriorItem5",
        ],
        ["Bulwark", "ChallengingCry", "ShieldBlockLevel1", "ShieldBlockLevel1"],
      ),
      raider(
        "Warrior",
        [
          "ForgottenSanctuaryWarriorSword",
          "Tier9RareWarriorItem1Bonus",
          "Tier9RareWarriorItem2",
          "Tier9RareWarriorItem1",
        ],
        [
          "AttackAOEPassive",
          "AttackAOEPassive",
          "MightyBlowLevel1",
          "MightyBlowLevel1",
        ],
      ),
      raider(
        "Warrior",
        [
          "Tier9UncommonWarriorItem5",
          "Tier9UncommonWarriorItem1",
          "Tier9UncommonWarriorItem1",
          "Tier9RareWarriorItem7",
        ],
        ["Disarm", "ShieldBlockLevel1", "ShieldBlockLevel1", "WarCryLevel1"],
      ),
      raider(
        "Archer",
        [
          "Tier9RareArcherItem1",
          "Tier9UncommonArcherItem3",
          "Tier9UncommonArcherItem3",
          "Tier9RareArcherItem5Bonus",
        ],
        ["CalmingShot", "MarkEnemyLevel1", "Adrenaline", "Adrenaline"],
      ),
      raider(
        "Archer",
        [
          "Tier9RareArcherItem4Bonus",
          "Tier9RareArcherItem3",
          "Tier9UncommonArcherItem3",
          "Tier9UncommonArcherItem4",
        ],
        ["CalmingShot", "MarkEnemyLevel1", "CripplingShot", "Adrenaline"],
      ),
      raider(
        "Priest",
        [
          "Tier8UncommonPriestGem",
          "Tier9UncommonPriestItem3",
          "Tier9UncommonPriestItem3",
          "Tier9UncommonPriestItem3",
        ],
        ["Prayer", "HealAOEActiveLevel1", "FlashHealLevel1", "FlashHealLevel1"],
      ),
      raider(
        "Priest",
        [
          "Tier8UncommonPriestGem",
          "Tier9UncommonPriestItem3",
          "Tier9UncommonPriestItem3",
          "Tier9UncommonPriestItem3",
        ],
        ["Prayer", "HealAOEActiveLevel1", "FlashHealLevel1", "FlashHealLevel1"],
      ),
      raider(
        "Priest",
        [
          "ForgottenSanctuaryArtifactPriestStaff",
          "Tier9UncommonPriestItem3",
          "Tier9UncommonPriestItem3",
          "Tier9UncommonPriestItem3",
        ],
        ["Prayer", "HealAOEActiveLevel1", "FlashHealLevel1", "FlashHealLevel1"],
      ),
      raider(
        "Mage",
        [
          "Tier8RareMageMote",
          "Tier8RareMageMote",
          "Tier9RareMageItem4",
          "Tier9UncommonMageItem2",
        ],
        ["FireballActiveLevel1", "InnerCombustion", "Ignite", "Ignite"],
      ),
      raider(
        "Mage",
        [
          "Tier8ArtifactMageStaff",
          "Tier8ArtifactMageStaff",
          "Tier9RareMageItem1Bonus",
          "Tier9UncommonMageItem2",
        ],
        ["FireballActiveLevel1", "InnerCombustion", "Ignite", "Ignite"],
      ),
    ],
  },
  coven: {
    raids: ["CovensSeat"],
    from: "covenParty",
    level: 1248,
    roster: [
      raider(
        "Warrior",
        [
          "Tier9ArtifactWarriorItem3",
          "Tier9ArtifactWarriorItem3",
          "Tier10ArtifactWarriorItem6",
          "Tier10ArtifactWarriorItem6",
        ],
        ["Bulwark", "ShieldBlockLevel1", "ShieldBlockLevel1", "SavingThrow"],
      ),
      raider(
        "Warrior",
        [
          "SetOfTheSealerWarrior2hAxeUpgraded",
          "ForgottenSanctuaryWarriorSword",
          "Tier10ArtifactWarriorItem6",
          "Tier12UncommonWarriorItem5",
        ],
        ["Bulwark", "ShieldBlockLevel1", "ShieldBlockLevel1", "WarCryLevel1"],
      ),
      raider(
        "Warrior",
        [
          "Tier9ArtifactWarriorItem3",
          "Tier9ArtifactWarriorItem3",
          "Tier10ArtifactWarriorItem6",
          "Tier12UncommonWarriorItem5",
        ],
        ["Bulwark", "ShieldBlockLevel1", "ShieldBlockLevel1", "SavingThrow"],
      ),
      raider(
        "Archer",
        [
          "Tier10ArtifactArcherItem3",
          "Tier10ArtifactArcherItem3",
          "Tier12ArtifactArcherItem3",
          "Tier10ArcherSetItem",
        ],
        ["MarkEnemyLevel1", "CripplingShot", "MultishotPassive", "Adrenaline"],
      ),
      raider(
        "Archer",
        [
          "Tier10ArtifactArcherItem3",
          "Tier10ArtifactArcherItem3",
          "Tier12ArtifactArcherItem3",
          "SetOfTheSealerArcherBowUpgraded",
        ],
        ["MarkEnemyLevel1", "CripplingShot", "MultishotPassive", "Adrenaline"],
      ),
      raider(
        "Mage",
        [
          "SetOfTheSealerMageRingUpgraded",
          "Tier12ArtifactMageItem1",
          "Tier10ArtifactMageItem2",
          "Tier9ArtifactMageItem1",
        ],
        [
          "ArcaneBarrage",
          "FireballActiveLevel1",
          "ArcaneFrenzyLevel1",
          "ArcaneBombardmentLevel1",
        ],
      ),
      raider(
        "Mage",
        [
          "SetOfTheAncientsMageStaff",
          "Tier9MageSetItem",
          "Tier10ArtifactMageItem1",
          "Tier9ArtifactMageItem1",
        ],
        [
          "ArcaneBarrage",
          "FireballActiveLevel1",
          "ArcaneFrenzyLevel1",
          "ArcaneBombardmentLevel1",
        ],
      ),
      raider(
        "Priest",
        [
          "Tier9UncommonPriestItem3",
          "Tier9UncommonPriestItem3",
          "Tier10PriestSetItem",
          "Tier10ArtifactPriestItem3",
        ],
        ["FlashHealLevel1", "FlashHealLevel1", "FlashHealLevel1", "Prayer"],
      ),
      raider(
        "Priest",
        [
          "Tier9UncommonPriestItem3",
          "Tier9UncommonPriestItem3",
          "Tier9UncommonPriestItem3",
          "AntiSporeCollar",
        ],
        ["FlashHealLevel1", "FlashHealLevel1", "FlashHealLevel1", "Prayer"],
      ),
      raider(
        "Priest",
        [
          "Tier9UncommonPriestItem3",
          "Tier9UncommonPriestItem3",
          "Tier9UncommonPriestItem3",
          "SetOfTheAncientsPriestTorso",
        ],
        ["FlashHealLevel1", "FlashHealLevel1", "FlashHealLevel1", "Prayer"],
      ),
    ],
  },
  throne: {
    raids: ["BanditCastle3"],
    from: "throneParty",
    roster: [
      raider(
        "Warrior",
        [
          "Tier13ArtifactWarriorItem4",
          "Tier13UncommonWarriorItem3",
          "Tier13ItemSetWarriorHelmet",
          "Tier13RareWarriorItem3",
        ],
        ["SavingThrow", "TauntActive", "ConcentrateAttack", "ChallengingCry"],
      ),
      raider(
        "Warrior",
        [
          "Tier13ArtifactWarriorItem1",
          "Tier13ItemSetWarriorAxe",
          "Tier13UncommonWarriorCloakBandit",
          "ForgottenSanctuaryWarriorSword",
        ],
        [
          "MightyBlowLevel1",
          "MightyBlowLevel1",
          "AttackAOEPassive",
          "AttackAOEPassive",
        ],
      ),
      raider(
        "Warrior",
        [
          "Tier13RareWarriorItem3",
          "Tier13RareWarriorItem3",
          "Tier12ArtifactWarriorItem2",
          "Tier9WarriorSetItem1",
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
          "Tier13UncommonArcherHelmet",
          "Tier12ArtifactArcherItem1",
          "Tier12ArtifactArcherItem1",
          "Tier8ArtifactArcherBow",
        ],
        ["QuickShot", "QuickShot", "QuickShot", "Adrenaline"],
      ),
      raider(
        "Archer",
        [
          "Tier11ArtifactArcherItem1",
          "Tier12ArtifactArcherItem2",
          "Tier12ItemSetArcher",
          "Tier8ArtifactArcherBow",
        ],
        ["QuickShot", "MarkEnemyLevel1", "CripplingShot", "Adrenaline"],
      ),
      raider(
        "Priest",
        [
          "Tier13UncommonPriestCloakBandit",
          "Tier13UncommonPriestCloakBandit",
          "Tier13UncommonWarriorHelmetEyepatchBrown",
          "Tier9RarePriestItem2Bonus",
        ],
        ["Prayer", "Prayer", "FlashHealLevel1", "RejuvenationLevel1"],
      ),
      raider(
        "Priest",
        [
          "Tier13UncommonPriestCloakBandit",
          "Tier13UncommonPriestCloakBandit",
          "Tier13UncommonWarriorHelmetEyepatchBrown",
          "Tier9RarePriestItem2Bonus",
        ],
        ["Prayer", "Prayer", "FlashHealLevel1", "FlashHealLevel1"],
      ),
      raider(
        "Priest",
        [
          "Tier13UncommonPriestCloakBandit",
          "Tier13UncommonPriestCloakBandit",
          "Tier12ItemSetPriest",
          "AntiSporeCollar",
        ],
        ["Prayer", "Prayer", "FlashHealLevel1", "FlashHealLevel1"],
      ),
      raider(
        "Mage",
        [
          "Tier13ArtifactMageItem2",
          "Tier13ArtifactMageItem1",
          "Tier12ArtifactMageItem1",
          "Tier12ArtifactMageItem2",
        ],
        [
          "FireballActiveLevel1",
          "FireballActiveLevel1",
          "InnerCombustion",
          "ArcaneBarrage",
        ],
      ),
      raider(
        "Mage",
        [
          "Tier10ArtifactMageItem1",
          "Tier13UncommonWarriorHelmetEyepatchBrown",
          "Tier11RareMageItem2Bonus",
          "Tier9MageSetItem",
        ],
        [
          "FireballActiveLevel1",
          "FireballActiveLevel1",
          "InnerCombustion",
          "ArcaneBarrage",
        ],
      ),
    ],
  },
  penguinMaster: {
    raids: ["Penguin2"],
    from: "penguinMasterParty",
    wair: 107,
    roster: [
      raider(
        "Warrior",
        [
          "Tier13ArtifactWarriorItem4",
          "Tier13ItemSetWarriorHelmet",
          "Tier13UncommonWarriorItem3",
          "Tier12ArtifactWarriorItem3",
        ],
        ["ChallengingCry", "RallyingCryLevel1", "SavingThrow", "WarCryLevel1"],
      ),
      raider(
        "Warrior",
        [
          "Tier14ArtifactWarriorKrampusCane",
          "Tier14ArtifactWarriorMeatShield",
          "Tier13ArtifactWarriorItem2",
          "Tier14ArtifactWarriorTaintedTriskull",
        ],
        [
          "AttackAOEPassive",
          "AttackAOEPassive",
          "AttackAOEPassive",
          "MightyBlowLevel1",
        ],
      ),
      raider(
        "Warrior",
        [
          "Tier13ItemSetWarriorAxe",
          "Tier13ItemSetWarriorBlade",
          "Tier13ArtifactWarriorItem2",
          "Tier13UncommonWarriorCloakBandit",
        ],
        [
          "AttackAOEPassive",
          "AttackAOEPassive",
          "AttackAOEPassive",
          "MightyBlowLevel1",
        ],
      ),
      raider(
        "Archer",
        [
          "Tier14ArtifactArcherFleshKrampus",
          "Tier14ArtifactArcherFishHunter",
          "Tier14ArtifactArcherTriskull",
          "Tier14ArtifactArcherTriskull",
        ],
        ["HailOfArrows", "MultishotPassive", "MultishotPassive", "Adrenaline"],
      ),
      raider(
        "Archer",
        [
          "Tier14ArtifactArcherFishHunter",
          "Tier14ArtifactArcherFishHunter",
          "Tier14ArtifactArcherTriskull",
          "Tier14ArtifactArcherTriskull",
        ],
        ["HailOfArrows", "MultishotPassive", "MultishotPassive", "Adrenaline"],
      ),
      raider(
        "Priest",
        [
          "Tier14ArtifactPriestShipplank",
          "Tier13ArtifactPriestItem2",
          "Tier14ArtifactPriestMonocle",
          "Tier8UncommonPriestGem",
        ],
        [
          "SacredRite",
          "HealstreakPassive",
          "HealstreakPassive",
          "HealAOEPassive",
        ],
      ),
      raider(
        "Priest",
        [
          "Tier12ArtifactPriestItem1",
          "Tier13ArtifactPriestItem2",
          "Tier14ArtifactPriestMonocle",
          "Tier8UncommonPriestGem",
        ],
        [
          "FlashHealLevel1",
          "HealstreakPassive",
          "HealstreakPassive",
          "HealAOEPassive",
        ],
      ),
      raider(
        "Priest",
        [
          "Tier12ArtifactPriestItem1",
          "Tier13ArtifactPriestItem2",
          "Tier14ArtifactPriestMonocle",
          "Tier8UncommonPriestGem",
        ],
        [
          "RejuvenationLevel1",
          "HealstreakPassive",
          "HealstreakPassive",
          "HealAOEPassive",
        ],
      ),
      raider(
        "Mage",
        [
          "Tier13ArtifactMageItem2",
          "Tier12ArtifactMageItem3",
          "Tier14ArtifactMageIceShield",
          "Tier14ArtifactMageIceShield",
        ],
        [
          "ArcaneBombardmentLevel1",
          "ArcaneBombardmentLevel1",
          "ArcaneBombardmentLevel1",
          "ArcaneBarrage",
        ],
      ),
      raider(
        "Mage",
        [
          "Tier13ItemSetMageStaff",
          "Tier12ArtifactMageItem3",
          "Tier14ArtifactMageIceShield",
          "Tier14ArtifactMageIceShield",
        ],
        [
          "ArcaneBombardmentLevel1",
          "ArcaneBombardmentLevel1",
          "ArcaneBombardmentLevel1",
          "ArcaneBarrage",
        ],
      ),
    ],
  },
} satisfies Record<string, PlayerParty>;
