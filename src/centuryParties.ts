import type { PlayerParty } from "./playerParties.ts";

// Parties from Century's raid guide of 2017, and two of our own. Some are
// for raids his guide skips, where his party for another raid wins. Add one only if it wins most fights in New Adventures and every item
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
  // Only if it had something else than the other parties of the raid.
  setup?: Setup;
};
// What the test party had besides its level and WAIR.
export type Setup = "tents" | "town" | "smiths" | "wisdom" | "shield";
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
  ArcaneManufactory: {
    setup: "wisdom",
    bosses: {
      machineDemon: [
        {
          roster: party(
            [
              "Warrior",
              "SetOfUndyingWarriorTorso Tier8RareWarriorHelmet ForgottenSanctuaryWarriorShield Tier8UncommonWarriorShield",
              "Bulwark TauntActive ShieldBlockLevel1 Disarm",
            ],
            [
              "Warrior",
              "ForgottenSanctuaryWarriorSword Tier8UncommonWarriorTorso Tier8UncommonWarriorTorso Tier8UncommonWarriorTorso",
              "Bulwark MightyBlowLevel1 MightyBlowLevel1 AttackAOEPassive",
            ],
            [
              "Warrior",
              "Tier5ArtifactWarriorSword Tier8UncommonWarriorTorso Tier8UncommonWarriorTorso Tier8UncommonWarriorTorso",
              "Bulwark MightyBlowLevel1 MightyBlowLevel1 AttackAOEPassive",
            ],
            [
              "Archer",
              "ForgottenSanctuaryArtifactArcherCloak Tier8RareArcherCloak Tier7RareArcherCloak MountainRefugeArcherShoes",
              "QuickShot QuickShot QuickShot Adrenaline",
            ],
            [
              "Archer",
              "Tier8UncommonArcherCrossbow Tier7UncommonArcherCrossbow Tier7RareArcherCloak MountainRefugeArcherShoes",
              "QuickShot QuickShot MarkEnemyLevel1 Adrenaline",
            ],
            [
              "Priest",
              "SetOfTheFrozenPriestTalisman Tier8UncommonPriestStaff Tier5ArtifactPriestMask Tier7RarePriestCloak",
              "HealAOEActiveLevel1 HealAOEActiveLevel1 SacredRite DivineIntervention",
            ],
            [
              "Priest",
              "Tier8UncommonPriestGem Tier8UncommonPriestStaff ForgottenSanctuaryArtifactPriestStaff Tier7RarePriestCloak",
              "Prayer Prayer HealAOEActiveLevel1 HealAOEActiveLevel1",
            ],
            [
              "Priest",
              "Tier8UncommonPriestGem Tier8UncommonPriestGem Tier4ArtifactPriestStaff Tier7UncommonPriestHelmet",
              "Prayer HealAOEActiveLevel1 Cleanse FlashHealLevel1",
            ],
            [
              "Mage",
              "Tier8ArtifactMageStaff Tier8ArtifactMageStaff Tier8ArtifactMageStaff Tier8RareMageMote",
              "FireballActiveLevel1 Ignite Ignite InnerCombustion",
            ],
            [
              "Mage",
              "Tier6UncommonMageCloak Tier8RareMageMote Tier8RareMageMote Tier8RareMageMote",
              "FrostShardActiveLevel1 ChillLevel1 ChillLevel1 ChillLevel1",
            ],
          ),
          wins: [
            [100, 13, 2],
            [110, 15, 20],
            [120, 16, 20],
          ],
          enchants: {
            SkillbookBulwark: "EnchantmentBlessing",
            SkillbookMightyBlowLevel1: "EnchantmentImpact",
            SkillbookFireballActiveLevel1: "EnchantmentImpact",
            SkillbookFlashHealLevel1: "EnchantmentQuckness",
            SkillbookQuickShot: "EnchantmentImpact",
          },
        },
      ],
      sawMonster: [
        {
          roster: party(
            [
              "Warrior",
              "SetOfUndyingWarriorTorso Tier9UncommonWarriorItem5 ForgottenSanctuaryWarriorShield Tier8UncommonWarriorShield",
              "Bulwark Bulwark Disarm TauntActive",
            ],
            [
              "Warrior",
              "ForgottenSanctuaryWarriorSword Tier8UncommonWarriorTorso Tier8UncommonWarriorTorso Tier8UncommonWarriorTorso",
              "Bulwark MightyBlowLevel1 MightyBlowLevel1 MightyBlowLevel1",
            ],
            [
              "Warrior",
              "Tier5ArtifactWarriorSword Tier8UncommonWarriorTorso Tier8UncommonWarriorTorso Tier8UncommonWarriorTorso",
              "Bulwark MightyBlowLevel1 MightyBlowLevel1 MightyBlowLevel1",
            ],
            [
              "Archer",
              "Tier9UncommonArcherItem4 MountainRefugeArcherShoes MountainRefugeArcherShoes MountainRefugeArcherShoes",
              "CalmingShot CalmingShot MarkEnemyLevel1 Adrenaline",
            ],
            [
              "Archer",
              "ForgottenSanctuaryArtifactArcherCloak Tier9UncommonArcherItem1 Tier8RareArcherCloak Tier8UncommonArcherCrossbow",
              "QuickShot QuickShot QuickShot Adrenaline",
            ],
            [
              "Priest",
              "Tier9RarePriestItem3Bonus Tier9UncommonPriestItem2 Tier9UncommonPriestItem3 Tier9UncommonPriestItem3",
              "Prayer HealAOEActiveLevel1 HealAOEActiveLevel1 HealAOEPassive",
            ],
            [
              "Priest",
              "Tier9RarePriestItem5 Tier9UncommonPriestItem3 Tier9UncommonPriestItem3 Tier9UncommonPriestItem3",
              "Prayer HealAOEActiveLevel1 HealAOEActiveLevel1 HealAOEPassive",
            ],
            [
              "Priest",
              "Tier9RarePriestItem5 Tier8UncommonPriestGem Tier9UncommonPriestItem3 Tier9UncommonPriestItem3",
              "Prayer HealAOEActiveLevel1 HealAOEActiveLevel1 HealAOEPassive",
            ],
            [
              "Mage",
              "Tier8ArtifactMageStaff Tier8ArtifactMageStaff Tier8RareMageMote Tier9UncommonMageItem2",
              "FireballActiveLevel1 Ignite Ignite InnerCombustion",
            ],
            [
              "Mage",
              "Tier8ArtifactMageStaff Tier8RareMageMote Tier8RareMageMote Tier9UncommonMageItem2",
              "FireballActiveLevel1 Ignite Ignite InnerCombustion",
            ],
          ),
          wins: [
            [85, 11, 17],
            [92, 13, 20],
            [100, 14, 20],
          ],
          enchants: {
            SkillbookBulwark: "EnchantmentBlessing",
            SkillbookMightyBlowLevel1: "EnchantmentImpact",
            SkillbookFireballActiveLevel1: "EnchantmentImpact",
            SkillbookCalmingShot: "EnchantmentQuckness",
            SkillbookQuickShot: "EnchantmentImpact",
          },
        },
      ],
    },
  },
  BanishedWarriors: {
    setup: "shield",
    bosses: {
      banishedOrc1: [
        {
          roster: party(
            [
              "Warrior",
              "SetOfUndyingWarriorTorso Tier9WarriorSetItem1 ForgottenSanctuaryWarriorShield Tier9ArtifactWarriorItem5",
              "Bulwark ChallengingCry ShieldBlockLevel1 ShieldBlockLevel1",
            ],
            [
              "Warrior",
              "ForgottenSanctuaryWarriorSword Tier9ArtifactWarriorItem1 Tier9RareWarriorItem2 Tier8UncommonWarriorTorso",
              "MightyBlowLevel1 MightyBlowLevel1 AttackAOEPassive AttackAOEPassive",
            ],
            [
              "Warrior",
              "Tier9ArtifactWarriorItem3 Tier9RareWarriorItem6 Tier9RareWarriorItem6 Tier9RareWarriorItem7",
              "Bulwark Disarm ShieldBlockLevel1 ShieldBlockLevel1",
            ],
            [
              "Archer",
              "Tier9ArtifactArcherItem2 Tier9RareArcherItem3 Tier9RareArcherItem3 Tier9ArtifactArcherItem4",
              "CalmingShot MarkEnemyLevel1 CripplingShot Adrenaline",
            ],
            [
              "Archer",
              "Tier9ArtifactArcherItem2 Tier9RareArcherItem3 Tier9RareArcherItem3 Tier9UncommonArcherItem4",
              "CalmingShot MarkEnemyLevel1 CripplingShot Adrenaline",
            ],
            [
              "Priest",
              "Tier9UncommonPriestItem2 Tier9UncommonPriestItem3 Tier9UncommonPriestItem3 Tier9RarePriestItem3",
              "Prayer Prayer HealAOEActiveLevel1 FlashHealLevel1",
            ],
            [
              "Priest",
              "Tier9UncommonPriestItem2 Tier9UncommonPriestItem3 Tier9UncommonPriestItem3 Tier9UncommonPriestItem3",
              "Prayer Prayer HealAOEActiveLevel1 FlashHealLevel1",
            ],
            [
              "Priest",
              "Tier9UncommonPriestItem2 Tier9UncommonPriestItem3 Tier9UncommonPriestItem3 Tier9UncommonPriestItem3",
              "Prayer Prayer HealAOEActiveLevel1 FlashHealLevel1",
            ],
            [
              "Mage",
              "Tier9ArtifactMageItem3 Tier8ArtifactMageStaff Tier8ArtifactMageStaff Tier9ArtifactMageItem1",
              "FireballActiveLevel1 InnerCombustion ArcaneBombardmentLevel1 ArcaneBarrage",
            ],
            [
              "Mage",
              "Tier9RareMageItem1Bonus Tier9MageSetItem Tier8RareMageMote Tier8ArtifactMageStaff",
              "FireballActiveLevel1 InnerCombustion ArcaneBombardmentLevel1 ArcaneBarrage",
            ],
          ),
          wins: [
            [70, 12, 5],
            [80, 13, 17],
            [90, 14, 20],
          ],
          enchants: {
            SkillbookBulwark: "EnchantmentBlessing",
            SkillbookMightyBlowLevel1: "EnchantmentImpact",
            SkillbookFireballActiveLevel1: "EnchantmentImpact",
            SkillbookFlashHealLevel1: "EnchantmentQuckness",
            SkillbookCalmingShot: "EnchantmentQuckness",
          },
          setup: "wisdom",
        },
      ],
      banishedCow: [
        {
          roster: party(
            [
              "Warrior",
              "SetOfUndyingWarriorTorso Tier9WarriorSetItem1 ForgottenSanctuaryWarriorShield Tier9ArtifactWarriorItem5",
              "Bulwark SavingThrow TauntActive Disarm",
            ],
            [
              "Warrior",
              "ForgottenSanctuaryWarriorSword Tier9ArtifactWarriorItem1 Tier10RareWarriorItem2 Tier9RareWarriorItem1",
              "MightyBlowLevel1 MightyBlowLevel1 AttackAOEPassive AttackAOEPassive",
            ],
            [
              "Warrior",
              "Tier9ArtifactWarriorItem3 Tier8RareWarriorHelmet Tier9RareWarriorItem7 Tier10UncommonWarriorItem5",
              "ShieldBlockLevel1 ShieldBlockLevel1 ShieldBlockLevel1 AttackAOEPassive",
            ],
            [
              "Archer",
              "Tier9ArtifactArcherItem2 Tier9RareArcherItem3 Tier9RareArcherItem3 Tier9ArtifactArcherItem4",
              "CalmingShot CalmingShot CripplingShot Adrenaline",
            ],
            [
              "Archer",
              "Tier9ArtifactArcherItem2 Tier9RareArcherItem3 Tier9RareArcherItem3 Tier10UncommonArcherItem4",
              "CalmingShot CalmingShot MarkEnemyLevel1 Adrenaline",
            ],
            [
              "Priest",
              "Tier10RarePriestItem1 Tier9UncommonPriestItem3 Tier9UncommonPriestItem3 Tier9UncommonPriestItem3",
              "Prayer Prayer FlashHealLevel1 FlashHealLevel1",
            ],
            [
              "Priest",
              "Tier10RarePriestItem3Bonus Tier9UncommonPriestItem3 Tier9UncommonPriestItem3 Tier9UncommonPriestItem3",
              "Prayer Prayer FlashHealLevel1 FlashHealLevel1",
            ],
            [
              "Priest",
              "Tier10RarePriestItem5 Tier9UncommonPriestItem3 Tier9UncommonPriestItem3 Tier9UncommonPriestItem3",
              "Prayer Prayer FlashHealLevel1 FlashHealLevel1",
            ],
            [
              "Mage",
              "Tier9ArtifactMageItem3 Tier8ArtifactMageStaff Tier8ArtifactMageStaff Tier9ArtifactMageItem1",
              "FireballActiveLevel1 InnerCombustion ArcaneBombardmentLevel1 ArcaneBarrage",
            ],
            [
              "Mage",
              "Tier10RareMageItem7Bonus Tier8ArtifactMageStaff Tier9MageSetItem Tier10ArtifactMageItem1",
              "FrostShardActiveLevel1 ChillLevel1 ChillLevel1 ChillLevel1",
            ],
          ),
          wins: [
            [95, 17, 15],
            [105, 19, 19],
            [115, 21, 20],
          ],
          enchants: {
            SkillbookBulwark: "EnchantmentBlessing",
            SkillbookMightyBlowLevel1: "EnchantmentImpact",
            SkillbookFireballActiveLevel1: "EnchantmentImpact",
            SkillbookFlashHealLevel1: "EnchantmentQuckness",
            SkillbookCalmingShot: "EnchantmentQuckness",
          },
        },
      ],
    },
  },
  CovensSeat: {
    setup: "shield",
    bosses: {
      blue_witch: [
        {
          roster: party(
            [
              "Warrior",
              "SetOfUndyingWarriorTorso Tier9WarriorSetItem1 Tier9ArtifactWarriorItem5 ForgottenSanctuaryWarriorShield",
              "Bulwark SavingThrow ChallengingCry",
            ],
            [
              "Warrior",
              "ForgottenSanctuaryWarriorSword Tier10ArtifactWarriorItem1 Tier9ArtifactWarriorItem1 Tier10RareWarriorItem2",
              "MightyBlowLevel1 MightyBlowLevel1 AttackAOEPassive AttackAOEPassive",
            ],
            [
              "Warrior",
              "Tier9ArtifactWarriorItem3 Tier8RareWarriorHelmet Tier10UncommonWarriorItem5 Tier10ArtifactWarriorItem6",
              "ShieldBlockLevel1 ShieldBlockLevel1 ShieldBlockLevel1 AttackAOEPassive",
            ],
            [
              "Archer",
              "Tier9ArtifactArcherItem2 Tier10RareArcherItem1 Tier10ArtifactArcherItem1 ForgottenSanctuaryArtifactArcherCloak",
              "ExplosionArrow ExplosionArrow ExplosionArrow Adrenaline",
            ],
            [
              "Archer",
              "Tier9ArtifactArcherItem2 Tier10RareArcherItem1 Tier10RareArcherItem1 SetOfTheAncientsArcherHelmet",
              "ExplosionArrow MarkEnemyLevel1 CripplingShot Adrenaline",
            ],
            [
              "Priest",
              "Tier10RarePriestItem1 Tier9UncommonPriestItem2 Tier10UncommonPriestItem1 Tier10ArtifactPriestItem3",
              "Prayer Prayer FlashHealLevel1 HealAOEActiveLevel1",
            ],
            [
              "Priest",
              "Tier10RarePriestItem1 Tier10RarePriestItem3Bonus Tier10UncommonPriestItem1 Tier10PriestSetItem",
              "Prayer Prayer FlashHealLevel1 HealAOEActiveLevel1",
            ],
            [
              "Priest",
              "Tier10RarePriestItem1 Tier10RarePriestItem3Bonus Tier10UncommonPriestItem1 Tier9RarePriestItem3",
              "Prayer Prayer FlashHealLevel1 HealAOEActiveLevel1",
            ],
            [
              "Mage",
              "Tier9ArtifactMageItem3 Tier8ArtifactMageStaff Tier10ArtifactMageItem1 Tier9ArtifactMageItem1",
              "FireballActiveLevel1 InnerCombustion ArcaneBombardmentLevel1 ArcaneBarrage",
            ],
            [
              "Mage",
              "Tier10RareMageItem7Bonus Tier10UncommonMageItem2 Tier10UncommonMageItem3 Tier9MageSetItem",
              "FrostShardActiveLevel1 ChillLevel1 ArcaneBombardmentLevel1 ArcaneBarrage",
            ],
          ),
          wins: [
            [145, 28, 6],
            [160, 31, 10],
            [175, 34, 17],
          ],
          enchants: {
            SkillbookBulwark: "EnchantmentBlessing",
            SkillbookMightyBlowLevel1: "EnchantmentImpact",
            SkillbookFireballActiveLevel1: "EnchantmentImpact",
            SkillbookFlashHealLevel1: "EnchantmentQuckness",
            SkillbookShieldBlockLevel1: "EnchantmentQuckness",
            SkillbookSavingThrow: "EnchantmentQuckness",
            SkillbookExplosionArrow: "EnchantmentImpact",
            SkillbookAttackAOEPassive: "EnchantmentImpact",
          },
        },
      ],
    },
  },
  LastBotanicum: {
    setup: "shield",
    bosses: {
      Kakto1Raid: [
        {
          roster: party(
            [
              "Warrior",
              "Tier8RareWarriorHelmet Tier10ArtifactWarriorItem6 Tier9ArtifactWarriorItem5 Tier9WarriorSetItem1",
              "Bulwark SavingThrow ChallengingCry ShieldBlockLevel1",
            ],
            [
              "Warrior",
              "ForgottenSanctuaryWarriorSword Tier11ArtifactWarriorItem1 Tier11ArtifactWarriorItem1 Tier11RareWarriorItem2",
              "MightyBlowLevel1 MightyBlowLevel1 AttackAOEPassive AttackAOEPassive",
            ],
            [
              "Warrior",
              "Tier11ArtifactWarriorItem3 Tier10ArtifactWarriorItem1 Tier11RareWarriorItem1 Tier11RareWarriorItem2",
              "MightyBlowLevel1 MightyBlowLevel1 AttackAOEPassive AttackAOEPassive",
            ],
            [
              "Archer",
              "Tier11ArtifactArcherItem3 Tier11ArtifactArcherItem1 Tier11ArtifactArcherItem1 Tier8ArtifactArcherBow",
              "HailOfArrows ExplosionArrow Adrenaline Adrenaline",
            ],
            [
              "Archer",
              "Tier11RareArcherItem3 Tier10ArtifactArcherItem1 Tier11UncommonArcherItem1 Tier8ArtifactArcherBow",
              "HailOfArrows ExplosionArrow Adrenaline Adrenaline",
            ],
            [
              "Priest",
              "Tier11RarePriestItem1 Tier11RarePriestItem2 Tier11UncommonPriestItem3 Tier10ArtifactPriestItem3",
              "Prayer Prayer HealAOEActiveLevel1 FlashHealLevel1",
            ],
            [
              "Priest",
              "Tier11RarePriestItem1 Tier11RarePriestItem2 Tier11UncommonPriestItem3 Tier11UncommonPriestItem3",
              "Prayer Prayer HealAOEActiveLevel1 FlashHealLevel1",
            ],
            [
              "Priest",
              "Tier11RarePriestItem1 Tier11RarePriestItem2 AntiSporeCollar Tier11UncommonPriestItem3",
              "Prayer Prayer HealAOEActiveLevel1 FlashHealLevel1",
            ],
            [
              "Mage",
              "Tier11ArtifactMageItem3 Tier11RareMageItem2Bonus Tier10ArtifactMageItem1 Tier9ArtifactMageItem1",
              "FireballActiveLevel1 InnerCombustion ArcaneBombardmentLevel1 ArcaneBarrage",
            ],
            [
              "Mage",
              "Tier11ArtifactMageItem3 Tier11RareMageItem2Bonus Tier10ArtifactMageItem1 Tier9MageSetItem",
              "FireballActiveLevel1 InnerCombustion ArcaneBombardmentLevel1 ArcaneBarrage",
            ],
          ),
          wins: [
            [100, 28, 19],
            [110, 29, 19],
            [120, 30, 20],
          ],
          enchants: {
            SkillbookBulwark: "EnchantmentBlessing",
            SkillbookMightyBlowLevel1: "EnchantmentImpact",
            SkillbookFireballActiveLevel1: "EnchantmentImpact",
            SkillbookFlashHealLevel1: "EnchantmentQuckness",
            SkillbookHailOfArrows: "EnchantmentImpact",
            SkillbookAttackAOEPassive: "EnchantmentImpact",
            SkillbookShieldBlockLevel1: "EnchantmentQuckness",
          },
        },
      ],
      shroom1Raid: [
        {
          roster: party(
            [
              "Warrior",
              "Tier8RareWarriorHelmet Tier10ArtifactWarriorItem6 Tier9ArtifactWarriorItem5 Tier9WarriorSetItem1",
              "Bulwark SavingThrow ChallengingCry ShieldBlockLevel1",
            ],
            [
              "Warrior",
              "ForgottenSanctuaryWarriorSword Tier11ArtifactWarriorItem1 Tier11ArtifactWarriorItem1 Tier11RareWarriorItem2",
              "MightyBlowLevel1 MightyBlowLevel1 AttackAOEPassive AttackAOEPassive",
            ],
            [
              "Warrior",
              "Tier11ArtifactWarriorItem3 Tier10ArtifactWarriorItem1 Tier12UncommonWarriorItem1 Tier11RareWarriorItem2",
              "MightyBlowLevel1 MightyBlowLevel1 AttackAOEPassive AttackAOEPassive",
            ],
            [
              "Archer",
              "Tier11ArtifactArcherItem3 Tier12ArtifactArcherItem1 Tier11ArtifactArcherItem1 Tier8ArtifactArcherBow",
              "HailOfArrows ExplosionArrow Adrenaline Adrenaline",
            ],
            [
              "Archer",
              "Tier11RareArcherItem3 Tier11ArtifactArcherItem1 Tier10ArtifactArcherItem1 Tier8ArtifactArcherBow",
              "HailOfArrows ExplosionArrow Adrenaline Adrenaline",
            ],
            [
              "Priest",
              "Tier11RarePriestItem1 Tier11RarePriestItem2 Tier11UncommonPriestItem3 Tier10ArtifactPriestItem3",
              "Prayer Prayer HealAOEActiveLevel1 FlashHealLevel1",
            ],
            [
              "Priest",
              "Tier11RarePriestItem1 Tier11RarePriestItem2 Tier11UncommonPriestItem3 Tier11UncommonPriestItem3",
              "Prayer Prayer HealAOEActiveLevel1 FlashHealLevel1",
            ],
            [
              "Priest",
              "Tier11RarePriestItem1 Tier11RarePriestItem2 AntiSporeCollar Tier11UncommonPriestItem3",
              "Prayer Prayer HealAOEActiveLevel1 FlashHealLevel1",
            ],
            [
              "Mage",
              "Tier11ArtifactMageItem3 Tier11RareMageItem2Bonus Tier10ArtifactMageItem1 Tier9ArtifactMageItem1",
              "FireballActiveLevel1 InnerCombustion ArcaneBombardmentLevel1 ArcaneBarrage",
            ],
            [
              "Mage",
              "Tier11ArtifactMageItem3 Tier11RareMageItem2Bonus Tier10ArtifactMageItem1 Tier9MageSetItem",
              "FireballActiveLevel1 InnerCombustion ArcaneBombardmentLevel1 ArcaneBarrage",
            ],
          ),
          wins: [
            [160, 38, 9],
            [180, 43, 16],
            [200, 48, 20],
          ],
          enchants: {
            SkillbookBulwark: "EnchantmentBlessing",
            SkillbookMightyBlowLevel1: "EnchantmentImpact",
            SkillbookFireballActiveLevel1: "EnchantmentImpact",
            SkillbookFlashHealLevel1: "EnchantmentQuckness",
            SkillbookHailOfArrows: "EnchantmentImpact",
            SkillbookAttackAOEPassive: "EnchantmentImpact",
            SkillbookShieldBlockLevel1: "EnchantmentQuckness",
          },
        },
      ],
    },
  },
  GreenHouseOfTheBotanist: {
    setup: "shield",
    bosses: {
      botanist: [
        {
          roster: party(
            [
              "Warrior",
              "Tier8RareWarriorHelmet Tier10ArtifactWarriorItem6 Tier9ArtifactWarriorItem5 Tier9WarriorSetItem1",
              "Bulwark SavingThrow ChallengingCry ShieldBlockLevel1",
            ],
            [
              "Warrior",
              "ForgottenSanctuaryWarriorSword Tier11ArtifactWarriorItem1 Tier11ArtifactWarriorItem1 Tier11RareWarriorItem2",
              "MightyBlowLevel1 MightyBlowLevel1 AttackAOEPassive AttackAOEPassive",
            ],
            [
              "Warrior",
              "Tier11ArtifactWarriorItem3 Tier10ArtifactWarriorItem1 Tier12UncommonWarriorItem1 Tier11RareWarriorItem2",
              "MightyBlowLevel1 MightyBlowLevel1 AttackAOEPassive AttackAOEPassive",
            ],
            [
              "Archer",
              "Tier11ArtifactArcherItem3 Tier12ArtifactArcherItem1 Tier11ArtifactArcherItem1 Tier8ArtifactArcherBow",
              "HailOfArrows ExplosionArrow Adrenaline Adrenaline",
            ],
            [
              "Archer",
              "Tier11RareArcherItem3 Tier11ArtifactArcherItem1 Tier10ArtifactArcherItem1 Tier8ArtifactArcherBow",
              "HailOfArrows ExplosionArrow Adrenaline Adrenaline",
            ],
            [
              "Priest",
              "Tier11RarePriestItem1 Tier11RarePriestItem2 Tier11UncommonPriestItem3 Tier10ArtifactPriestItem3",
              "Prayer Prayer HealAOEActiveLevel1 FlashHealLevel1",
            ],
            [
              "Priest",
              "Tier11RarePriestItem1 Tier11RarePriestItem2 Tier11UncommonPriestItem3 Tier11UncommonPriestItem3",
              "Prayer Prayer HealAOEActiveLevel1 FlashHealLevel1",
            ],
            [
              "Priest",
              "Tier11RarePriestItem1 Tier11RarePriestItem2 AntiSporeCollar Tier11UncommonPriestItem3",
              "Prayer Prayer HealAOEActiveLevel1 FlashHealLevel1",
            ],
            [
              "Mage",
              "Tier11ArtifactMageItem3 Tier11RareMageItem2Bonus Tier10ArtifactMageItem1 Tier9ArtifactMageItem1",
              "FireballActiveLevel1 InnerCombustion ArcaneBombardmentLevel1 ArcaneBarrage",
            ],
            [
              "Mage",
              "Tier11ArtifactMageItem3 Tier11RareMageItem2Bonus Tier10ArtifactMageItem1 Tier9MageSetItem",
              "FireballActiveLevel1 InnerCombustion ArcaneBombardmentLevel1 ArcaneBarrage",
            ],
          ),
          wins: [
            [160, 40, 7],
            [180, 45, 16],
            [200, 50, 20],
          ],
          enchants: {
            SkillbookBulwark: "EnchantmentBlessing",
            SkillbookMightyBlowLevel1: "EnchantmentImpact",
            SkillbookFireballActiveLevel1: "EnchantmentImpact",
            SkillbookFlashHealLevel1: "EnchantmentQuckness",
            SkillbookHailOfArrows: "EnchantmentImpact",
            SkillbookAttackAOEPassive: "EnchantmentImpact",
            SkillbookShieldBlockLevel1: "EnchantmentQuckness",
          },
        },
      ],
    },
  },
  BanditCastle1: {
    setup: "shield",
    bosses: {
      raid_bandit2h: [
        {
          roster: party(
            [
              "Warrior",
              "Tier8RareWarriorHelmet Tier10ArtifactWarriorItem6 Tier12RareWarriorItem3 Tier9WarriorSetItem1",
              "Bulwark SavingThrow ChallengingCry ShieldBlockLevel1",
            ],
            [
              "Warrior",
              "ForgottenSanctuaryWarriorSword Tier11ArtifactWarriorItem1 Tier11ArtifactWarriorItem1 Tier11RareWarriorItem2",
              "MightyBlowLevel1 MightyBlowLevel1 AttackAOEPassive AttackAOEPassive",
            ],
            [
              "Warrior",
              "Tier12ArtifactWarriorItem2 Tier10ArtifactWarriorItem1 Tier12UncommonWarriorItem1 Tier11RareWarriorItem2",
              "MightyBlowLevel1 MightyBlowLevel1 AttackAOEPassive AttackAOEPassive",
            ],
            [
              "Archer",
              "Tier11ArtifactArcherItem3 Tier12ArtifactArcherItem1 Tier11ArtifactArcherItem1 Tier8ArtifactArcherBow",
              "CalmingShot CalmingShot HailOfArrows MarkEnemyLevel1",
            ],
            [
              "Archer",
              "Tier11RareArcherItem3 Tier11ArtifactArcherItem1 Tier10ArtifactArcherItem1 Tier8ArtifactArcherBow",
              "CalmingShot CalmingShot HailOfArrows MarkEnemyLevel1",
            ],
            [
              "Priest",
              "Tier11RarePriestItem1 Tier11RarePriestItem2 Tier11UncommonPriestItem3 Tier10ArtifactPriestItem3",
              "Prayer FlashHealLevel1 HealAOEActiveLevel1 HealAOEActiveLevel1",
            ],
            [
              "Priest",
              "Tier11RarePriestItem1 Tier11RarePriestItem2 Tier11UncommonPriestItem3 Tier11UncommonPriestItem3",
              "Prayer FlashHealLevel1 HealAOEActiveLevel1 HealAOEActiveLevel1",
            ],
            [
              "Priest",
              "Tier11RarePriestItem1 Tier11RarePriestItem2 Tier11UncommonPriestItem3 Tier11UncommonPriestItem3",
              "Prayer FlashHealLevel1 HealAOEActiveLevel1 HealAOEActiveLevel1",
            ],
            [
              "Mage",
              "Tier11ArtifactMageItem3 Tier11RareMageItem2Bonus Tier10ArtifactMageItem1 Tier9ArtifactMageItem1",
              "FireballActiveLevel1 InnerCombustion ArcaneBombardmentLevel1 ArcaneBarrage",
            ],
            [
              "Mage",
              "Tier11ArtifactMageItem3 Tier11RareMageItem2Bonus Tier10ArtifactMageItem1 Tier9MageSetItem",
              "FireballActiveLevel1 InnerCombustion ArcaneBombardmentLevel1 ArcaneBarrage",
            ],
          ),
          wins: [
            [100, 32, 6],
            [110, 34, 19],
            [120, 35, 20],
          ],
          enchants: {
            SkillbookBulwark: "EnchantmentBlessing",
            SkillbookMightyBlowLevel1: "EnchantmentImpact",
            SkillbookFireballActiveLevel1: "EnchantmentImpact",
            SkillbookFlashHealLevel1: "EnchantmentQuckness",
            SkillbookCalmingShot: "EnchantmentQuckness",
            SkillbookHailOfArrows: "EnchantmentImpact",
            SkillbookAttackAOEPassive: "EnchantmentImpact",
            SkillbookShieldBlockLevel1: "EnchantmentQuckness",
          },
        },
      ],
    },
  },
  BanditCastle2: {
    setup: "shield",
    bosses: {
      raid_miyaow: [
        {
          roster: party(
            [
              "Warrior",
              "Tier8RareWarriorHelmet Tier10ArtifactWarriorItem6 Tier12RareWarriorItem3 Tier9WarriorSetItem1",
              "SavingThrow ChallengingCry WarCryLevel1 Disarm",
            ],
            [
              "Warrior",
              "ForgottenSanctuaryWarriorSword Tier11ArtifactWarriorItem1 Tier11ArtifactWarriorItem1 Tier11RareWarriorItem2",
              "MightyBlowLevel1 MightyBlowLevel1 AttackAOEPassive AttackAOEPassive",
            ],
            [
              "Warrior",
              "Tier11ArtifactWarriorItem3 Tier10ArtifactWarriorItem1 Tier12UncommonWarriorItem1 Tier11RareWarriorItem2",
              "MightyBlowLevel1 MightyBlowLevel1 AttackAOEPassive AttackAOEPassive",
            ],
            [
              "Archer",
              "Tier13UncommonWarriorHelmetEyepatchBlack Tier12ArtifactArcherItem1 Tier11ArtifactArcherItem1 Tier8ArtifactArcherBow",
              "CalmingShot ExplosionArrow CripplingShot Adrenaline",
            ],
            [
              "Archer",
              "Tier13UncommonWarriorHelmetEyepatchBlack Tier11ArtifactArcherItem1 Tier10ArtifactArcherItem1 Tier8ArtifactArcherBow",
              "CalmingShot ExplosionArrow MarkEnemyLevel1 Adrenaline",
            ],
            [
              "Priest",
              "Tier11RarePriestItem1 Tier12RarePriestItem2 Tier13UncommonWarriorHelmetEyepatchBlack Tier10ArtifactPriestItem3",
              "Prayer Prayer FlashHealLevel1 FlashHealLevel1",
            ],
            [
              "Priest",
              "Tier11RarePriestItem1 Tier12RarePriestItem2 Tier11UncommonPriestItem3 Tier13UncommonWarriorHelmetEyepatchBrown",
              "Prayer Prayer FlashHealLevel1 FlashHealLevel1",
            ],
            [
              "Priest",
              "Tier13UncommonPriestItem1 Tier12RarePriestItem2 Tier11UncommonPriestItem3 Tier13UncommonWarriorHelmetEyepatchBrown",
              "Prayer Prayer FlashHealLevel1 FlashHealLevel1",
            ],
            [
              "Mage",
              "Tier11ArtifactMageItem3 Tier11RareMageItem2Bonus Tier10ArtifactMageItem1 Tier9ArtifactMageItem1",
              "FireballActiveLevel1 InnerCombustion ArcaneBombardmentLevel1 ArcaneBarrage",
            ],
            [
              "Mage",
              "Tier11ArtifactMageItem3 Tier11RareMageItem2Bonus Tier10ArtifactMageItem1 Tier9MageSetItem",
              "FireballActiveLevel1 InnerCombustion ArcaneBombardmentLevel1 ArcaneBarrage",
            ],
          ),
          wins: [
            [160, 42, 10],
            [180, 44, 17],
            [200, 48, 17],
          ],
          enchants: {
            SkillbookMightyBlowLevel1: "EnchantmentImpact",
            SkillbookFireballActiveLevel1: "EnchantmentImpact",
            SkillbookFlashHealLevel1: "EnchantmentQuckness",
            SkillbookCalmingShot: "EnchantmentQuckness",
            SkillbookAttackAOEPassive: "EnchantmentImpact",
          },
        },
      ],
    },
  },
  Crypt: {
    setup: "tents",
    bosses: {
      skeletor: [
        {
          roster: party(
            [
              "Warrior",
              "FarmMapGearShield FarmMapGearShield FarmMapGearShield FarmMapGearShield",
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
            [1, 0, 20],
            [5, 0, 20],
            [10, 0, 20],
          ],
        },
      ],
    },
  },
  DawnFortress: {
    setup: "tents",
    bosses: {
      brother1: [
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
            [25, 0, 8],
            [35, 0, 20],
            [45, 0, 20],
          ],
        },
      ],
    },
  },
  BurningCave: {
    setup: "town",
    bosses: {
      minor_devil: [
        {
          roster: party(
            [
              "Warrior",
              "Tier1RareWarriorHelmet FarmMapGearShield FarmMapGearShield FarmMapGearShield",
              "SavingThrow TauntActive",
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
              "FireballActiveLevel1 Ignite Ignite InnerCombustion",
            ],
            [
              "Mage",
              "MagicTwig MagicTwig MagicTwig LeatherArmor",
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
      puppy: [
        {
          roster: party(
            [
              "Warrior",
              "BurningCaveWarriorShield BurningCaveWarriorShield BurningCaveWarriorShield BurningCaveWarriorArmor",
              "SavingThrow TauntActive Bulwark Bulwark",
            ],
            [
              "Warrior",
              "SetOfTheSealerWarrior2hAxe LordSword AncientSword BurningCaveWarriorArmor",
              "PrimalRage PrimalRage PrimalRage",
            ],
            [
              "Warrior",
              "LordSword AncientSword AncientSword BurningCaveWarriorArmor",
              "PrimalRage PrimalRage PrimalRage",
            ],
            [
              "Archer",
              "BurningCaveArcherRing BurningCaveArcherRing BurningCaveArcherTorso BurningCaveArcherTorso",
              "QuickShot FocusedShotLevel1 FocusedShotLevel1",
            ],
            [
              "Archer",
              "BurningCaveArcherRing BurningCaveArcherRing BurningCaveArcherTorso BurningCaveArcherTorso",
              "QuickShot FocusedShotLevel1 FocusedShotLevel1",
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
            [50, 0, 6],
            [55, 0, 18],
            [60, 0, 20],
          ],
        },
      ],
    },
  },
  ForgottenSanctuary: {
    setup: "wisdom",
    bosses: {
      oldWarrior: [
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
            [100, 11, 6],
            [115, 13, 17],
            [130, 15, 20],
          ],
          enchants: {
            SkillbookBulwark: "EnchantmentBlessing",
            SkillbookMightyBlowLevel1: "EnchantmentImpact",
            SkillbookFocusedShotLevel1: "EnchantmentImpact",
            SkillbookFireballActiveLevel1: "EnchantmentImpact",
            SkillbookFlashHealLevel1: "EnchantmentQuckness",
          },
        },
      ],
    },
  },
  HalloweenSpecial: {
    setup: "shield",
    bosses: {
      LordPumpkin: [
        {
          roster: party(
            [
              "Warrior",
              "Tier8RareWarriorHelmet Tier10ArtifactWarriorItem6 Tier9ArtifactWarriorItem5 Tier9WarriorSetItem1",
              "Bulwark SavingThrow ChallengingCry ShieldBlockLevel1",
            ],
            [
              "Warrior",
              "ForgottenSanctuaryWarriorSword Tier11ArtifactWarriorItem1 Tier11ArtifactWarriorItem1 Tier11RareWarriorItem2",
              "MightyBlowLevel1 MightyBlowLevel1 AttackAOEPassive AttackAOEPassive",
            ],
            [
              "Warrior",
              "Tier11ArtifactWarriorItem3 Tier10ArtifactWarriorItem1 Tier12UncommonWarriorItem1 Tier11RareWarriorItem2",
              "MightyBlowLevel1 MightyBlowLevel1 AttackAOEPassive AttackAOEPassive",
            ],
            [
              "Archer",
              "Tier11ArtifactArcherItem3 Tier12ArtifactArcherItem1 Tier11ArtifactArcherItem1 Tier8ArtifactArcherBow",
              "HailOfArrows ExplosionArrow Adrenaline Adrenaline",
            ],
            [
              "Archer",
              "Tier11RareArcherItem3 Tier11ArtifactArcherItem1 Tier10ArtifactArcherItem1 Tier8ArtifactArcherBow",
              "HailOfArrows ExplosionArrow Adrenaline Adrenaline",
            ],
            [
              "Priest",
              "Tier11RarePriestItem1 Tier11RarePriestItem2 Tier11UncommonPriestItem3 Tier10ArtifactPriestItem3",
              "Prayer Prayer HealAOEActiveLevel1 FlashHealLevel1",
            ],
            [
              "Priest",
              "Tier11RarePriestItem1 Tier11RarePriestItem2 Tier11UncommonPriestItem3 Tier11UncommonPriestItem3",
              "Prayer Prayer HealAOEActiveLevel1 FlashHealLevel1",
            ],
            [
              "Priest",
              "Tier11RarePriestItem1 Tier11RarePriestItem2 AntiSporeCollar Tier11UncommonPriestItem3",
              "Prayer Prayer HealAOEActiveLevel1 FlashHealLevel1",
            ],
            [
              "Mage",
              "Tier11ArtifactMageItem3 Tier11RareMageItem2Bonus Tier10ArtifactMageItem1 Tier9ArtifactMageItem1",
              "FireballActiveLevel1 InnerCombustion ArcaneBombardmentLevel1 ArcaneBarrage",
            ],
            [
              "Mage",
              "Tier11ArtifactMageItem3 Tier11RareMageItem2Bonus Tier10ArtifactMageItem1 Tier9MageSetItem",
              "FireballActiveLevel1 InnerCombustion ArcaneBombardmentLevel1 ArcaneBarrage",
            ],
          ),
          wins: [
            [100, 24, 4],
            [115, 27, 17],
            [130, 30, 20],
          ],
          enchants: {
            SkillbookBulwark: "EnchantmentBlessing",
            SkillbookMightyBlowLevel1: "EnchantmentImpact",
            SkillbookFireballActiveLevel1: "EnchantmentImpact",
            SkillbookFlashHealLevel1: "EnchantmentQuckness",
            SkillbookHailOfArrows: "EnchantmentImpact",
            SkillbookAttackAOEPassive: "EnchantmentImpact",
            SkillbookShieldBlockLevel1: "EnchantmentQuckness",
          },
        },
      ],
    },
  },
  Penguin2: {
    setup: "shield",
    bosses: {
      raid_krampus: [
        {
          roster: party(
            [
              "Warrior",
              "Tier14ArtifactWarriorTaintedTriskull Tier13ArtifactWarriorItem4 Tier13ArtifactWarriorItem4 Tier9WarriorSetItem1",
              "ChallengingCry SavingThrow Disarm WarCryLevel1",
            ],
            [
              "Warrior",
              "Tier14ArtifactWarriorCarrotSword Tier14ArtifactWarriorMeatShield Tier13ArtifactWarriorItem2 Tier13ArtifactWarriorItem2",
              "AttackAOEPassive AttackAOEPassive AttackAOEPassive AttackAOEPassive",
            ],
            [
              "Warrior",
              "Tier14ArtifactWarriorKrampusCane Tier14ArtifactWarriorMeatShield Tier13ArtifactWarriorItem2 Tier13ArtifactWarriorItem2",
              "AttackAOEPassive AttackAOEPassive AttackAOEPassive AttackAOEPassive",
            ],
            [
              "Archer",
              "Tier14ArtifactArcherFishHunter Tier14ArtifactArcherSkullplate Tier14ArtifactArcherTriskull Tier8ArtifactArcherBow",
              "HailOfArrows MultishotPassive MarkEnemyLevel1 Adrenaline",
            ],
            [
              "Archer",
              "Tier14ArtifactArcherFishHunter Tier14ArtifactArcherSkullplate Tier14ArtifactArcherTriskull Tier8ArtifactArcherBow",
              "HailOfArrows MultishotPassive Adrenaline Adrenaline",
            ],
            [
              "Priest",
              "Tier14UncommonPriestItem5 Tier8UncommonPriestGem Tier14RarePriestItem1 Tier14ArtifactPriestMonocle",
              "Prayer FlashHealLevel1 FlashHealLevel1 FlashHealLevel1",
            ],
            [
              "Priest",
              "Tier14UncommonPriestItem5 Tier8UncommonPriestGem Tier14RarePriestItem1 Tier13UncommonWarriorHelmetEyepatchBlack",
              "Prayer FlashHealLevel1 FlashHealLevel1 FlashHealLevel1",
            ],
            [
              "Priest",
              "Tier14UncommonPriestItem5 Tier12ItemSetPriest Tier14RarePriestItem1 Tier13UncommonWarriorHelmetEyepatchBlack",
              "Prayer FlashHealLevel1 FlashHealLevel1 FlashHealLevel1",
            ],
            [
              "Mage",
              "Tier13ArtifactMageItem2 Tier14ArtifactMageIceShield Tier13ArtifactMageItem1 Tier9ArtifactMageItem1",
              "FireballActiveLevel1 InnerCombustion ArcaneBombardmentLevel1 ArcaneBarrage",
            ],
            [
              "Mage",
              "Tier9MageSetItem Tier11MageSetItem1 Tier11MageSetItem2 Tier12ItemSetMage",
              "FireballActiveLevel1 InnerCombustion ArcaneBombardmentLevel1 ArcaneBarrage",
            ],
          ),
          wins: [
            [250, 90, 8],
            [300, 100, 15],
            [350, 115, 18],
          ],
          enchants: {
            SkillbookFireballActiveLevel1: "EnchantmentImpact",
            SkillbookFlashHealLevel1: "EnchantmentQuckness",
            SkillbookHailOfArrows: "EnchantmentImpact",
            SkillbookAttackAOEPassive: "EnchantmentImpact",
          },
        },
      ],
    },
  },
};
