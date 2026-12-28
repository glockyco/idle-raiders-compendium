import type { PlayerParty } from "./playerParties.ts";

// Parties from Century's raid guide of 2017, and one of our own in uncommon
// gear. Add one only if it wins most fights in New Adventures and every item
// drops before the fight. Test it from the raid's entrance, with books that
// were learned long before, because a new book starts on cooldown. The key is
// the boss the party was tested against. It also beat every boss before that.
type Roster = PlayerParty["roster"];
export type RaidParty = {
  name?: string;
  roster: Roster;
  // Level, WAIR and how many of 20 fights it won.
  wins: [level: number, wair: number, won: number][];
  // Enchantments the party won with, for the planner.
  enchants?: Record<string, string>;
};
// What the test party had besides its level and WAIR.
export type Setup = "tents" | "town" | "smiths" | "wisdom";
const party = (...raiders: [Roster[number][0], string, string][]): Roster =>
  raiders.map(([role, gear, skills]) => [
    role,
    gear.split(" "),
    skills
      .split(" ")
      .filter(Boolean)
      .map((skill) => "Skillbook" + skill),
  ]);
const all = {
  SkillbookBulwark: "EnchantmentBlessing",
  SkillbookMightyBlowLevel1: "EnchantmentImpact",
  SkillbookFocusedShotLevel1: "EnchantmentImpact",
  SkillbookFireballActiveLevel1: "EnchantmentImpact",
  SkillbookFlashHealLevel1: "EnchantmentQuckness",
  SkillbookCalmingShot: "EnchantmentQuckness",
};
export const centuryParties: Record<
  string,
  { setup: Setup; bosses: Record<string, RaidParty[]> }
> = {
  WoodsRaid: {
    setup: "tents",
    bosses: {
      witch: [
        {
          roster: party(
            [
              "Warrior",
              "Tier1RareWarriorHelmet FarmMapGearShield FarmMapGearShield FarmMapGearShield",
              "TauntActive",
            ],
            [
              "Warrior",
              "FarmMapGearBattleAxe FarmMapGearBattleAxe FarmMapGearBattleAxe FarmMapGearBattleAxe",
              "",
            ],
            [
              "Warrior",
              "FarmMapGearBattleAxe FarmMapGearBattleAxe FarmMapGearBattleAxe FarmMapGearBattleAxe",
              "",
            ],
            [
              "Archer",
              "AmuletofConcentration FarmMapGearArcherHood FarmMapGearArcherHood FarmMapGearArcherHood",
              "QuickShot",
            ],
            [
              "Archer",
              "FarmMapGearArcherHood FarmMapGearArcherHood FarmMapGearArcherHood FarmMapGearArcherHood",
              "",
            ],
            [
              "Priest",
              "FarmMapGearPriestStaff FarmMapGearPriestStaff FarmMapGearPriestStaff FarmMapGearPriestStaff",
              "BasicHeal",
            ],
            [
              "Priest",
              "FarmMapGearPriestStaff FarmMapGearPriestStaff FarmMapGearPriestStaff FarmMapGearPriestStaff",
              "BasicHeal",
            ],
            [
              "Priest",
              "FarmMapGearPriestStaff FarmMapGearPriestStaff FarmMapGearPriestStaff FarmMapGearPriestStaff",
              "BasicHeal",
            ],
            [
              "Mage",
              "FarmMapGearMageStaff FarmMapGearMageStaff FarmMapGearMageStaff FarmMapGearMageStaff",
              "FireballActiveLevel1",
            ],
            [
              "Mage",
              "FarmMapGearMageStaff FarmMapGearMageStaff FarmMapGearMageStaff FarmMapGearMageStaff",
              "FireballActiveLevel1",
            ],
          ),
          wins: [
            [35, 0, 2],
            [40, 0, 11],
            [45, 0, 20],
          ],
        },
      ],
    },
  },
  GardensOfEternity: {
    setup: "tents",
    bosses: {
      dragonling: [
        {
          roster: party(
            [
              "Warrior",
              "Tier1RareWarriorHelmet FarmMapGearShield FarmMapGearShield FarmMapGearShield",
              "TauntActive",
            ],
            ["Warrior", "LordSword AncientSword AncientSword AncientSword", ""],
            ["Warrior", "LordSword AncientSword AncientSword AncientSword", ""],
            [
              "Archer",
              "AmuletofConcentration FarmMapGearArcherHood FarmMapGearArcherHood StylishHat",
              "QuickShot FocusedShotLevel1",
            ],
            [
              "Archer",
              "AmuletofConcentration FarmMapGearArcherHood FarmMapGearArcherHood StylishHat",
              "FocusedShotLevel1 FocusedShotLevel1 MultishotPassive",
            ],
            [
              "Priest",
              "HumblePriestStaff HumblePriestStaff SanityCloak LeatherArmor",
              "BasicHeal HealstreakPassive HealstreakPassive",
            ],
            [
              "Priest",
              "FarmMapGearPriestStaff FarmMapGearPriestStaff SanityCloak LeatherArmor",
              "BasicHeal HealstreakPassive HealstreakPassive",
            ],
            [
              "Priest",
              "FarmMapGearPriestStaff FarmMapGearPriestStaff SanityCloak LeatherArmor",
              "BasicHeal HealstreakPassive",
            ],
            [
              "Mage",
              "MagicTwig MagicTwig MagicTwig LeatherArmor",
              "FireballActiveLevel1 Ignite Ignite",
            ],
            [
              "Mage",
              "MagicTwig MagicTwig MagicTwig LeatherArmor",
              "FireballActiveLevel1 Ignite Ignite",
            ],
          ),
          wins: [
            [50, 0, 0],
            [55, 0, 8],
            [60, 0, 20],
          ],
        },
      ],
    },
  },
  ChamberOfTheSeal: {
    setup: "town",
    bosses: {
      magadom: [
        {
          roster: party(
            [
              "Warrior",
              "BurningCaveWarriorShield BurningCaveWarriorShield BurningCaveWarriorShield BurningCaveWarriorArmor",
              "SavingThrow TauntActive Bulwark Bulwark",
            ],
            [
              "Warrior",
              "SetOfTheSealerWarrior2hAxe BurningCaveWarriorHatchet BurningCaveWarriorHatchet BurningCaveWarriorArmor",
              "PrimalRage PrimalRage PrimalRage UnrelentingAssault",
            ],
            [
              "Warrior",
              "BurningCaveWarriorHatchet BurningCaveWarriorHatchet BurningCaveWarriorHatchet BurningCaveWarriorArmor",
              "PrimalRage PrimalRage PrimalRage UnrelentingAssault",
            ],
            [
              "Archer",
              "SetOfTheSealerArcherBow BurningCaveArcherRing BurningCaveArcherTorso BurningCaveArcherTorso",
              "HailOfArrows QuickShot FocusedShotLevel1 FocusedShotLevel1",
            ],
            [
              "Archer",
              "BurningCaveArcherRing BurningCaveArcherRing BurningCaveArcherTorso BurningCaveArcherTorso",
              "HailOfArrows QuickShot FocusedShotLevel1 FocusedShotLevel1",
            ],
            [
              "Priest",
              "SetOfTheSealerPriestStaff BurningCavePriestStaff BurningCavePriestTorso BurningCavePriestTorso",
              "BasicHeal HealstreakPassive HealstreakPassive HealstreakPassive",
            ],
            [
              "Priest",
              "BurningCavePriestStaff BurningCavePriestStaff BurningCavePriestTorso BurningCavePriestTorso",
              "BasicHeal HealstreakPassive HealstreakPassive HealstreakPassive",
            ],
            [
              "Priest",
              "BurningCavePriestStaff BurningCavePriestStaff BurningCavePriestTorso BurningCavePriestTorso",
              "BasicHeal HealstreakPassive HealstreakPassive HealstreakPassive",
            ],
            [
              "Mage",
              "SetOfTheSealerMageRing BurningCaveMageStaff BurningCaveMageCloak1 BurningCaveMageCloak1",
              "FireballActiveLevel1 Ignite Ignite InnerCombustion",
            ],
            [
              "Mage",
              "BurningCaveMageStaff BurningCaveMageStaff BurningCaveMageCloak1 BurningCaveMageCloak1",
              "FireballActiveLevel1 Ignite Ignite InnerCombustion",
            ],
          ),
          wins: [
            [45, 0, 18],
            [50, 0, 20],
            [55, 0, 20],
          ],
        },
      ],
    },
  },
  FrozenCoast: {
    setup: "smiths",
    bosses: {
      ox3: [
        {
          roster: party(
            [
              "Warrior",
              "BurningSeal FrozenCoastWarriorFrozenShield FrozenCoastWarriorFrozenShield BurningCaveWarriorArmor",
              "TauntActive Bulwark Bulwark Bulwark",
            ],
            [
              "Warrior",
              "SetOfTheSealerWarrior2hAxe BurningCaveWarriorHatchet BurningCaveWarriorHatchet BurningCaveWarriorArmor",
              "PrimalRage UnrelentingAssault ConcentrateAttack MightyBlowLevel1",
            ],
            [
              "Warrior",
              "BurningCaveWarriorHatchet BurningCaveWarriorHatchet BurningCaveWarriorHatchet BurningCaveWarriorArmor",
              "PrimalRage UnrelentingAssault SavingThrow MightyBlowLevel1",
            ],
            [
              "Archer",
              "SetOfTheSealerArcherBow BurningCaveArcherRing RavagedAbodeArcherHelmet RavagedAbodeArcherHelmet",
              "HailOfArrows QuickShot FocusedShotLevel1 MultishotPassive",
            ],
            [
              "Archer",
              "SetOfTheSealerArcherBowString BurningCaveArcherRing RavagedAbodeArcherHelmet RavagedAbodeArcherHelmet",
              "HailOfArrows QuickShot FocusedShotLevel1 MultishotPassive",
            ],
            [
              "Priest",
              "SetOfTheSealerPriestStaff BurningCavePriestStaff BurningCavePriestTorso BurningCavePriestTorso",
              "SacredRite FlashHealLevel1 FlashHealLevel1 Prayer",
            ],
            [
              "Priest",
              "BurningCavePriestStaff BurningCavePriestStaff BurningCavePriestTorso BurningCavePriestTorso",
              "HealAOEPassive FlashHealLevel1 FlashHealLevel1 Prayer",
            ],
            [
              "Priest",
              "BurningCavePriestStaff BurningCavePriestStaff BurningCavePriestTorso BurningCavePriestTorso",
              "HealAOEPassive FlashHealLevel1 FlashHealLevel1 Prayer",
            ],
            [
              "Mage",
              "FrozenCoastMageStaff SetOfTheSealerMageTalisman BurningCaveMageCloak2 BurningCaveMageCloak2",
              "FireballActiveLevel1 Ignite Ignite InnerCombustion",
            ],
            [
              "Mage",
              "Tier3RareMageTorso SetOfTheSealerMageRing BurningCaveMageCloak2 BurningCaveMageCloak2",
              "FireballActiveLevel1 Ignite Ignite InnerCombustion",
            ],
          ),
          wins: [
            [60, 0, 5],
            [65, 0, 18],
            [70, 0, 20],
          ],
        },
      ],
    },
  },
  RavagedAbode: {
    setup: "smiths",
    bosses: {
      centaurboss: [
        {
          roster: party(
            [
              "Warrior",
              "BurningSeal FrozenCoastWarriorFrozenShield FrozenCoastWarriorFrozenShield SetOfTheFrozenWarriorArmor",
              "TauntActive Bulwark Bulwark Bulwark",
            ],
            [
              "Warrior",
              "SetOfTheSealerWarrior2hAxe FrozenCoastWarriorNoseRing FrozenCoastWarriorNoseRing BurningCaveWarriorArmor",
              "PrimalRage UnrelentingAssault ConcentrateAttack MightyBlowLevel1",
            ],
            [
              "Warrior",
              "SetOfTheFrozenWarriorAxe FrozenCoastWarriorNoseRing FrozenCoastWarriorNoseRing BurningCaveWarriorArmor",
              "PrimalRage UnrelentingAssault SavingThrow MightyBlowLevel1",
            ],
            [
              "Archer",
              "SetOfTheSealerArcherBow BurningCaveArcherRing RavagedAbodeArcherHelmet RavagedAbodeArcherHelmet",
              "HailOfArrows QuickShot FocusedShotLevel1 MultishotPassive",
            ],
            [
              "Archer",
              "SetOfTheFrozenArcherBow SetOfTheSealerArcherBowString RavagedAbodeArcherHelmet RavagedAbodeArcherHelmet",
              "HailOfArrows QuickShot FocusedShotLevel1 MultishotPassive",
            ],
            [
              "Priest",
              "SetOfTheSealerPriestStaff SetOfTheFrozenPriestTalisman BurningCavePriestTorso BurningCavePriestTorso",
              "SacredRite FlashHealLevel1 FlashHealLevel1 Prayer",
            ],
            [
              "Priest",
              "BurningCavePriestStaff BurningCavePriestStaff BurningCavePriestTorso BurningCavePriestTorso",
              "HealAOEPassive FlashHealLevel1 FlashHealLevel1 Prayer",
            ],
            [
              "Priest",
              "BurningCavePriestStaff BurningCavePriestStaff BurningCavePriestTorso BurningCavePriestTorso",
              "HealAOEPassive FlashHealLevel1 FlashHealLevel1 Prayer",
            ],
            [
              "Mage",
              "FrozenCoastMageStaff SetOfTheSealerMageTalisman FrozenCoastMageCap FrozenCoastMageCap",
              "FireballActiveLevel1 Ignite Ignite InnerCombustion",
            ],
            [
              "Mage",
              "Tier3RareMageTorso SetOfTheSealerMageRing FrozenCoastMageCap FrozenCoastMageCap",
              "FireballActiveLevel1 Ignite Ignite InnerCombustion",
            ],
          ),
          wins: [
            [65, 0, 2],
            [70, 0, 14],
            [75, 0, 20],
          ],
        },
      ],
    },
  },
  MountainRefuge: {
    setup: "wisdom",
    bosses: {
      metalElemental: [
        {
          roster: party(
            [
              "Warrior",
              "BurningSeal MountainRefugeWarriorShield MountainRefugeWarriorShield MountainRefugeWarriorTorso",
              "TauntActive Bulwark Bulwark Bulwark",
            ],
            [
              "Warrior",
              "SetOfTheSealerWarrior2hAxe Tier5UncommonWarriorSpear Tier5UncommonWarriorSpear SetOfTheFrozenWarriorArmor",
              "PrimalRage UnrelentingAssault WarCryLevel1 MightyBlowLevel1",
            ],
            [
              "Warrior",
              "SetOfTheFrozenWarriorAxe Tier5UncommonWarriorSpear Tier5UncommonWarriorSpear BurningCaveWarriorArmor",
              "PrimalRage UnrelentingAssault SavingThrow MightyBlowLevel1",
            ],
            [
              "Archer",
              "SetOfTheSealerArcherBow Beastslayer Tier5UncommonArcherTorso Tier5UncommonArcherTorso",
              "HailOfArrows QuickShot FocusedShotLevel1 MultishotPassive",
            ],
            [
              "Archer",
              "SetOfTheFrozenArcherBow SetOfTheSealerArcherBowString Tier5UncommonArcherTorso Tier5UncommonArcherTorso",
              "HailOfArrows QuickShot FocusedShotLevel1 MultishotPassive",
            ],
            [
              "Priest",
              "SetOfTheSealerPriestStaff Tier5UncommonPriestPotion Tier5UncommonPriestTorso MountainRefugePriestTorso",
              "SacredRite FlashHealLevel1 FlashHealLevel1 Prayer",
            ],
            [
              "Priest",
              "SetOfTheFrozenPriestTalisman Tier5UncommonPriestPotion Tier5UncommonPriestTorso MountainRefugePriestTorso",
              "HealAOEPassive FlashHealLevel1 FlashHealLevel1 Prayer",
            ],
            [
              "Priest",
              "Tier5RarePriestStaff Tier5UncommonPriestPotion Tier5UncommonPriestTorso MountainRefugePriestTorso",
              "HealAOEPassive FlashHealLevel1 FlashHealLevel1 Prayer",
            ],
            [
              "Mage",
              "SetOfTheFrozenMageStaff SetOfTheSealerMageTalisman Tier5UncommonMageTorso Tier5UncommonMageTorso",
              "FireballActiveLevel1 Ignite Ignite Ignite",
            ],
            [
              "Mage",
              "SetOfTheSealerMageRing Tier5UncommonMageTorso Tier5UncommonMageTorso Tier5UncommonMageTorso",
              "FireballActiveLevel1 Ignite Ignite Ignite",
            ],
          ),
          wins: [
            [65, 0, 3],
            [70, 0, 15],
            [75, 0, 20],
          ],
          enchants: { SkillbookBulwark: "EnchantmentBlessing" },
        },
      ],
    },
  },
  CastleOfTheUndying: {
    setup: "wisdom",
    bosses: {
      zombieboss: [
        {
          roster: party(
            [
              "Warrior",
              "BurningSeal Tier5UncommonWarriorSpear Tier5UncommonWarriorHelmet MountainRefugeWarriorShield",
              "ChallengingCry ChallengingCry Bulwark Bulwark",
            ],
            [
              "Warrior",
              "Tier5UncommonWarriorSpear Tier5UncommonWarriorSpear Tier5UncommonWarriorHelmet MountainRefugeWarriorShield",
              "Bulwark WarCryLevel1 MightyBlowLevel1 MightyBlowLevel1",
            ],
            [
              "Warrior",
              "Tier5UncommonWarriorSpear Tier5UncommonWarriorSpear Tier5UncommonWarriorHelmet FrozenCoastWarriorFrozenShield",
              "Bulwark SavingThrow MightyBlowLevel1 MightyBlowLevel1",
            ],
            [
              "Archer",
              "SetOfTheSealerArcherBow SetMountainRefugeArcherCrossbow Tier5UncommonArcherTorso MountainRefugeArcherShoes",
              "CalmingShot ExplosionArrow FocusedShotLevel1 HailOfArrows",
            ],
            [
              "Archer",
              "SetOfTheFrozenArcherBow Beastslayer Tier5UncommonArcherTorso MountainRefugeArcherShoes",
              "ExplosionArrow MarkEnemyLevel1 FocusedShotLevel1 HailOfArrows",
            ],
            [
              "Priest",
              "Tier5RarePriestStaff Tier5UncommonPriestPotion FrozenCoastPriestNecklace MountainRefugePriestTorso",
              "Prayer FlashHealLevel1 FlashHealLevel1 FlashHealLevel1",
            ],
            [
              "Priest",
              "SetOfTheFrozenPriestTalisman Tier5UncommonPriestPotion FrozenCoastPriestNecklace MountainRefugePriestTorso",
              "FlashHealLevel1 FlashHealLevel1 HealAOEActiveLevel1 RejuvenationLevel1",
            ],
            [
              "Priest",
              "Tier3RarePriestTorso Tier5UncommonPriestPotion FrozenCoastPriestNecklace MountainRefugePriestTorso",
              "Cleanse FlashHealLevel1 FlashHealLevel1 FlashHealLevel1",
            ],
            [
              "Mage",
              "Tier3RareMageTorso Tier4UncommonMageGem Tier4UncommonMageGem Tier4UncommonMageGem",
              "FireballActiveLevel1 Ignite Ignite InnerCombustion",
            ],
            [
              "Mage",
              "Tier3RareMageTorso Tier4UncommonMageGem Tier4UncommonMageGem Tier4UncommonMageGem",
              "FireballActiveLevel1 Ignite Ignite InnerCombustion",
            ],
          ),
          wins: [
            [65, 5, 4],
            [70, 6, 20],
            [75, 7, 20],
          ],
          enchants: all,
        },
      ],
      vampireboss: [
        {
          roster: party(
            [
              "Warrior",
              "BurningSeal Tier6RareWarriorHelmet Tier6RareWarriorHelmet Tier6RareWarriorHelmet",
              "Bulwark Bulwark SavingThrow TauntActive",
            ],
            [
              "Warrior",
              "Tier6UncommonWarriorSword Tier6UncommonWarriorSword Tier6UncommonWarriorSword Tier5UncommonWarriorHelmet",
              "Bulwark MightyBlowLevel1 MightyBlowLevel1 MightyBlowLevel1",
            ],
            [
              "Warrior",
              "Tier5ArtifactWarriorSword Tier6UncommonWarriorSword Tier6UncommonWarriorSword Tier5UncommonWarriorHelmet",
              "Bulwark RallyingCryLevel1 MightyBlowLevel1 MightyBlowLevel1",
            ],
            [
              "Archer",
              "Tier6ArtifactArcherBow MountainRefugeArcherShoes MountainRefugeArcherShoes Tier6RareArcherArrow",
              "CalmingShot CalmingShot MarkEnemyLevel1 FocusedShotLevel1",
            ],
            [
              "Archer",
              "Tier6ArtifactArcherBow MountainRefugeArcherShoes MountainRefugeArcherShoes Tier6RareArcherArrow",
              "CalmingShot CalmingShot MarkEnemyLevel1 FocusedShotLevel1",
            ],
            [
              "Priest",
              "SetOfTheFrozenPriestTalisman Tier5UncommonPriestPotion Tier6RarePriestRing MountainRefugePriestTorso",
              "Prayer FlashHealLevel1 FlashHealLevel1 FlashHealLevel1",
            ],
            [
              "Priest",
              "Tier6UncommonPriestRing Tier5UncommonPriestPotion Tier6RarePriestRing MountainRefugePriestTorso",
              "Prayer FlashHealLevel1 FlashHealLevel1 FlashHealLevel1",
            ],
            [
              "Priest",
              "Tier6UncommonPriestRing Tier5UncommonPriestPotion Tier6RarePriestRing MountainRefugePriestTorso",
              "Cleanse Prayer FlashHealLevel1 FlashHealLevel1",
            ],
            [
              "Mage",
              "Tier6RareMageHelmet Tier6RareMageHelmet Tier6UncommonMagePotion Tier6UncommonMagePotion",
              "FireballActiveLevel1 Ignite Ignite InnerCombustion",
            ],
            [
              "Mage",
              "Tier6RareMageHelmet Tier6RareMageHelmet Tier6UncommonMagePotion Tier6UncommonMagePotion",
              "FireballActiveLevel1 Ignite Ignite InnerCombustion",
            ],
          ),
          wins: [
            [65, 5, 12],
            [70, 6, 19],
            [75, 7, 20],
          ],
          enchants: all,
        },
      ],
      werewolfboss: [
        {
          roster: party(
            [
              "Warrior",
              "BurningSeal Tier6RareWarriorHelmet Tier6RareWarriorHelmet Tier6RareWarriorHelmet",
              "Bulwark Bulwark SavingThrow TauntActive",
            ],
            [
              "Warrior",
              "Tier6UncommonWarriorSword Tier6UncommonWarriorSword Tier6UncommonWarriorSword Tier5UncommonWarriorHelmet",
              "Bulwark MightyBlowLevel1 MightyBlowLevel1 MightyBlowLevel1",
            ],
            [
              "Warrior",
              "Tier5ArtifactWarriorSword Tier6UncommonWarriorSword Tier6UncommonWarriorSword Tier5UncommonWarriorHelmet",
              "Bulwark RallyingCryLevel1 MightyBlowLevel1 MightyBlowLevel1",
            ],
            [
              "Archer",
              "Tier6ArtifactArcherBow MountainRefugeArcherShoes MountainRefugeArcherShoes Tier6RareArcherArrow",
              "MarkEnemyLevel1 FocusedShotLevel1 FocusedShotLevel1 FocusedShotLevel1",
            ],
            [
              "Archer",
              "Tier6ArtifactArcherBow MountainRefugeArcherShoes MountainRefugeArcherShoes Tier6RareArcherArrow",
              "MarkEnemyLevel1 FocusedShotLevel1 FocusedShotLevel1 FocusedShotLevel1",
            ],
            [
              "Priest",
              "SetOfTheFrozenPriestTalisman Tier6UncommonPriestCloak Tier6RarePriestRing MountainRefugePriestTorso",
              "Prayer FlashHealLevel1 FlashHealLevel1 FlashHealLevel1",
            ],
            [
              "Priest",
              "Tier6UncommonPriestRing Tier6UncommonPriestCloak Tier6RarePriestRing MountainRefugePriestTorso",
              "Prayer FlashHealLevel1 FlashHealLevel1 FlashHealLevel1",
            ],
            [
              "Priest",
              "Tier6UncommonPriestRing Tier6UncommonPriestCloak Tier6RarePriestRing MountainRefugePriestTorso",
              "Prayer FlashHealLevel1 FlashHealLevel1 RejuvenationLevel1",
            ],
            [
              "Mage",
              "Tier6RareMageHelmet Tier6RareMageHelmet Tier6UncommonMagePotion Tier6UncommonMagePotion",
              "FireballActiveLevel1 Ignite Ignite InnerCombustion",
            ],
            [
              "Mage",
              "Tier6RareMageHelmet Tier6RareMageHelmet Tier6UncommonMagePotion Tier6UncommonMagePotion",
              "FireballActiveLevel1 Ignite Ignite InnerCombustion",
            ],
          ),
          wins: [
            [75, 7, 11],
            [80, 8, 18],
            [85, 9, 20],
          ],
          enchants: all,
        },
      ],
    },
  },
  TombOfThePharao: {
    setup: "wisdom",
    bosses: {
      sarkophagus: [
        {
          name: "Century's party",
          roster: party(
            [
              "Warrior",
              "SetOfUndyingWarriorTorso Tier6RareWarriorHelmet Tier6RareWarriorHelmet Tier6RareWarriorHelmet",
              "Bulwark Bulwark SavingThrow TauntActive",
            ],
            [
              "Warrior",
              "BurningSeal Tier6UncommonWarriorSword Tier6UncommonWarriorSword Tier5UncommonWarriorHelmet",
              "Bulwark MightyBlowLevel1 MightyBlowLevel1 MightyBlowLevel1",
            ],
            [
              "Warrior",
              "Tier5ArtifactWarriorSword Tier6UncommonWarriorSword Tier6UncommonWarriorSword Tier5UncommonWarriorHelmet",
              "Bulwark RallyingCryLevel1 MightyBlowLevel1 MightyBlowLevel1",
            ],
            [
              "Archer",
              "Tier6ArtifactArcherBow MountainRefugeArcherShoes MountainRefugeArcherShoes Tier6RareArcherArrow",
              "CalmingShot CalmingShot MarkEnemyLevel1 FocusedShotLevel1",
            ],
            [
              "Archer",
              "Tier6ArtifactArcherBow MountainRefugeArcherShoes MountainRefugeArcherShoes Tier6RareArcherArrow",
              "CalmingShot CalmingShot MarkEnemyLevel1 FocusedShotLevel1",
            ],
            [
              "Priest",
              "SetOfTheFrozenPriestTalisman Tier6UncommonPriestCloak Tier6RarePriestRing MountainRefugePriestTorso",
              "Prayer Prayer FlashHealLevel1 FlashHealLevel1",
            ],
            [
              "Priest",
              "Tier6UncommonPriestRing Tier6UncommonPriestCloak Tier6RarePriestRing MountainRefugePriestTorso",
              "Prayer Prayer FlashHealLevel1 FlashHealLevel1",
            ],
            [
              "Priest",
              "Tier6UncommonPriestRing Tier6UncommonPriestCloak Tier6RarePriestRing MountainRefugePriestTorso",
              "Prayer Prayer FlashHealLevel1 FlashHealLevel1",
            ],
            [
              "Mage",
              "Tier6RareMageHelmet Tier6RareMageHelmet Tier6RareMageHelmet Tier6RareMageHelmet",
              "FireballActiveLevel1 Ignite Ignite InnerCombustion",
            ],
            [
              "Mage",
              "Tier6RareMageHelmet Tier6RareMageHelmet Tier6RareMageHelmet Tier6RareMageHelmet",
              "FireballActiveLevel1 Ignite Ignite InnerCombustion",
            ],
          ),
          wins: [
            [60, 7, 19],
            [65, 7, 20],
            [70, 8, 20],
          ],
          enchants: all,
        },
        {
          name: "Easier to get",
          roster: party(
            [
              "Warrior",
              "SetOfUndyingWarriorTorso Tier6UncommonWarriorShield Tier6UncommonWarriorShield Tier6UncommonWarriorShield",
              "Bulwark Bulwark ShieldBlockLevel1 TauntActive",
            ],
            [
              "Warrior",
              "Tier6UncommonWarriorSword Tier6UncommonWarriorSword Tier6UncommonWarriorHelmet Tier6UncommonWarriorHelmet",
              "Bulwark MightyBlowLevel1 MightyBlowLevel1 MightyBlowLevel1",
            ],
            [
              "Warrior",
              "Tier6UncommonWarriorSword Tier6UncommonWarriorSword Tier6UncommonWarriorHelmet Tier6UncommonWarriorHelmet",
              "Bulwark RallyingCryLevel1 MightyBlowLevel1 MightyBlowLevel1",
            ],
            [
              "Archer",
              "Tier6UncommonArcherBow MountainRefugeArcherShoes MountainRefugeArcherShoes Tier6UncommonArcherBow",
              "CalmingShot CalmingShot MarkEnemyLevel1 FocusedShotLevel1",
            ],
            [
              "Archer",
              "Tier6UncommonArcherBow MountainRefugeArcherShoes MountainRefugeArcherShoes Tier6UncommonArcherBow",
              "CalmingShot CalmingShot MarkEnemyLevel1 FocusedShotLevel1",
            ],
            [
              "Priest",
              "Tier6UncommonPriestRing Tier6UncommonPriestCloak MountainRefugePriestTorso Tier6UncommonPriestCloak",
              "Prayer Prayer FlashHealLevel1 FlashHealLevel1",
            ],
            [
              "Priest",
              "Tier6UncommonPriestRing Tier6UncommonPriestCloak MountainRefugePriestTorso Tier6UncommonPriestCloak",
              "Prayer Prayer FlashHealLevel1 FlashHealLevel1",
            ],
            [
              "Priest",
              "Tier6UncommonPriestRing Tier6UncommonPriestCloak MountainRefugePriestTorso Tier6UncommonPriestCloak",
              "Prayer Prayer FlashHealLevel1 FlashHealLevel1",
            ],
            [
              "Mage",
              "Tier5UncommonMageCloak Tier5UncommonMageCloak Tier6UncommonMagePotion Tier6UncommonMagePotion",
              "FireballActiveLevel1 Ignite Ignite InnerCombustion",
            ],
            [
              "Mage",
              "Tier5UncommonMageCloak Tier5UncommonMageCloak Tier6UncommonMagePotion Tier6UncommonMagePotion",
              "FireballActiveLevel1 Ignite Ignite InnerCombustion",
            ],
          ),
          wins: [
            [60, 7, 4],
            [65, 7, 11],
            [70, 8, 20],
          ],
          enchants: all,
        },
      ],
      pharao: [
        {
          roster: party(
            [
              "Warrior",
              "SetOfUndyingWarriorTorso Tier7RareWarriorTorso Tier7RareWarriorTorso Tier7RareWarriorTorso",
              "Bulwark Bulwark SavingThrow ChallengingCry",
            ],
            [
              "Warrior",
              "BurningSeal Tier7RareWarriorHelmet Tier7RareWarriorHelmet Tier7UncommonWarriorTorso",
              "Bulwark ConcentrateAttack AttackAOEPassive AttackAOEPassive",
            ],
            [
              "Warrior",
              "Tier5ArtifactWarriorSword Tier7RareWarriorHelmet Tier7RareWarriorHelmet Tier7UncommonWarriorTorso",
              "Bulwark RallyingCryLevel1 AttackAOEPassive AttackAOEPassive",
            ],
            [
              "Archer",
              "Tier6ArtifactArcherBow MountainRefugeArcherShoes MountainRefugeArcherShoes Tier7RareArcherCloak",
              "MarkEnemyLevel1 HailOfArrows FocusedShotLevel1 FocusedShotLevel1",
            ],
            [
              "Archer",
              "Tier6ArtifactArcherBow MountainRefugeArcherShoes MountainRefugeArcherShoes Tier7RareArcherCloak",
              "MarkEnemyLevel1 HailOfArrows FocusedShotLevel1 FocusedShotLevel1",
            ],
            [
              "Priest",
              "SetOfTheFrozenPriestTalisman Tier6UncommonPriestCloak Tier7RarePriestCloak Tier7RarePriestCloak",
              "Prayer Prayer FlashHealLevel1 FlashHealLevel1",
            ],
            [
              "Priest",
              "Tier7UncommonPriestStar Tier6UncommonPriestCloak Tier7RarePriestCloak Tier7RarePriestCloak",
              "Prayer Prayer FlashHealLevel1 FlashHealLevel1",
            ],
            [
              "Priest",
              "Tier7UncommonPriestStar Tier6UncommonPriestCloak Tier7RarePriestCloak Tier7RarePriestCloak",
              "Prayer Prayer FlashHealLevel1 FlashHealLevel1",
            ],
            [
              "Mage",
              "Tier7RareMageBook Tier7RareMageBook Tier7UncommonMageHelmet Tier7UncommonMageHelmet",
              "FireballActiveLevel1 Ignite Ignite InnerCombustion",
            ],
            [
              "Mage",
              "Tier7RareMageBook Tier7RareMageBook Tier7UncommonMageHelmet Tier7UncommonMageHelmet",
              "FireballActiveLevel1 Ignite Ignite InnerCombustion",
            ],
          ),
          wins: [
            [60, 7, 19],
            [65, 7, 19],
            [70, 8, 20],
          ],
          enchants: all,
        },
      ],
      anubis: [
        {
          roster: party(
            [
              "Warrior",
              "SetOfUndyingWarriorTorso ForgottenSanctuaryWarriorShield Tier6RareWarriorHelmet Tier6RareWarriorHelmet",
              "Bulwark SavingThrow TauntActive ShieldBlockLevel1",
            ],
            [
              "Warrior",
              "ForgottenSanctuaryWarriorSword Tier7UncommonWarriorTorso Tier7UncommonWarriorTorso Tier7UncommonWarriorTorso",
              "MightyBlowLevel1 MightyBlowLevel1 AttackAOEPassive AttackAOEPassive",
            ],
            [
              "Warrior",
              "Tier5ArtifactWarriorSword Tier7UncommonWarriorTorso Tier7UncommonWarriorTorso Tier7UncommonWarriorTorso",
              "MightyBlowLevel1 MightyBlowLevel1 AttackAOEPassive AttackAOEPassive",
            ],
            [
              "Archer",
              "ForgottenSanctuaryArtifactArcherCloak Tier7UncommonArcherTorso Tier7RareArcherCloak Tier7UncommonArcherTorso",
              "FocusedShotLevel1 FocusedShotLevel1 FocusedShotLevel1 Adrenaline",
            ],
            [
              "Archer",
              "Tier7UncommonArcherCrossbow Tier7UncommonArcherCrossbow Tier7RareArcherCloak Tier7UncommonArcherTorso",
              "FocusedShotLevel1 FocusedShotLevel1 FocusedShotLevel1 Adrenaline",
            ],
            [
              "Priest",
              "ForgottenSanctuaryArtifactPriestStaff Tier6RarePriestRing Tier6RarePriestRing Tier7RarePriestCloak",
              "Prayer HealAOEActiveLevel1 FlashHealLevel1 FlashHealLevel1",
            ],
            [
              "Priest",
              "Tier7UncommonPriestStar Tier6RarePriestRing Tier6RarePriestRing Tier7RarePriestCloak",
              "Prayer HealAOEActiveLevel1 FlashHealLevel1 FlashHealLevel1",
            ],
            [
              "Priest",
              "Tier7UncommonPriestStar Tier6RarePriestRing Tier7UncommonPriestHelmet Tier7UncommonPriestHelmet",
              "Prayer HealAOEActiveLevel1 FlashHealLevel1 FlashHealLevel1",
            ],
            [
              "Mage",
              "Tier7UncommonMageRing Tier7UncommonMageRing Tier7RareMageBook Tier7RareMageBook",
              "FireballActiveLevel1 Ignite Ignite InnerCombustion",
            ],
            [
              "Mage",
              "Tier7UncommonMageRing Tier7UncommonMageRing Tier7RareMageBook Tier7RareMageBook",
              "FireballActiveLevel1 Ignite Ignite InnerCombustion",
            ],
          ),
          wins: [
            [70, 8, 9],
            [75, 9, 19],
            [80, 10, 20],
          ],
          enchants: all,
        },
      ],
    },
  },
  LairOfTheSeer: {
    setup: "wisdom",
    bosses: {
      oneMouth: [
        {
          roster: party(
            [
              "Warrior",
              "SetOfUndyingWarriorTorso ForgottenSanctuaryWarriorShield Tier6RareWarriorHelmet Tier6RareWarriorHelmet",
              "Bulwark SavingThrow TauntActive ShieldBlockLevel1",
            ],
            [
              "Warrior",
              "ForgottenSanctuaryWarriorSword Tier7UncommonWarriorTorso Tier7UncommonWarriorTorso Tier7UncommonWarriorTorso",
              "MightyBlowLevel1 MightyBlowLevel1 AttackAOEPassive AttackAOEPassive",
            ],
            [
              "Warrior",
              "Tier5ArtifactWarriorSword Tier7UncommonWarriorTorso Tier7UncommonWarriorTorso Tier7UncommonWarriorTorso",
              "MightyBlowLevel1 MightyBlowLevel1 AttackAOEPassive AttackAOEPassive",
            ],
            [
              "Archer",
              "ForgottenSanctuaryArtifactArcherCloak Tier7UncommonArcherTorso Tier7RareArcherCloak Tier7UncommonArcherTorso",
              "FocusedShotLevel1 FocusedShotLevel1 FocusedShotLevel1 Adrenaline",
            ],
            [
              "Archer",
              "Tier7UncommonArcherCrossbow Tier7UncommonArcherCrossbow Tier7RareArcherCloak Tier7UncommonArcherTorso",
              "FocusedShotLevel1 FocusedShotLevel1 FocusedShotLevel1 Adrenaline",
            ],
            [
              "Priest",
              "ForgottenSanctuaryArtifactPriestStaff Tier6RarePriestRing Tier6RarePriestRing Tier7RarePriestCloak",
              "Prayer HealAOEActiveLevel1 FlashHealLevel1 FlashHealLevel1",
            ],
            [
              "Priest",
              "Tier7UncommonPriestStar Tier6RarePriestRing Tier6RarePriestRing Tier7RarePriestCloak",
              "Prayer HealAOEActiveLevel1 FlashHealLevel1 FlashHealLevel1",
            ],
            [
              "Priest",
              "Tier7UncommonPriestStar Tier6RarePriestRing Tier7UncommonPriestHelmet Tier7UncommonPriestHelmet",
              "Prayer HealAOEActiveLevel1 FlashHealLevel1 FlashHealLevel1",
            ],
            [
              "Mage",
              "Tier7UncommonMageRing Tier7UncommonMageRing Tier7RareMageBook Tier7RareMageBook",
              "FireballActiveLevel1 Ignite Ignite InnerCombustion",
            ],
            [
              "Mage",
              "Tier7UncommonMageRing Tier7UncommonMageRing Tier7RareMageBook Tier7RareMageBook",
              "FireballActiveLevel1 Ignite Ignite InnerCombustion",
            ],
          ),
          wins: [
            [70, 9, 6],
            [75, 10, 15],
            [80, 11, 20],
          ],
          enchants: all,
        },
      ],
    },
  },
};
