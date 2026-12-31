import type { PlayerParty } from "./playerParties.ts";

// Raid parties, most of them based on Century's raid guide of 2017. Early raids
// up to the Sealer use gear and books that are easy to get and nothing in town
// but tents. Add a party only if it wins most fights in New Adventures and every
// item drops before the fight. Test it from the raid's entrance, with the book
// levels the Scholar's Tower sells at that tier, learned long before, because a
// new book starts on cooldown. The key is the boss the party was tested
// against. It also beat every boss before that.
type Roster = PlayerParty["roster"];
export type RaidParty = {
  name?: string;
  roster: Roster;
  // Level, WAIR, fights won and fights played, 20 unless given.
  wins: [level: number, wair: number, won: number, fights?: number][];
  // Test runs with mercenaries, who had no books.
  helped?: {
    by: string;
    expertise: number;
    level: number;
    wair: number;
    won: number;
    fights: number;
  };
  // Enchantments the party won with, for the planner.
  enchants?: Record<string, string>;
  // Only if it had something else than the other parties of the raid.
  setup?: Setup;
};
// What the test party had besides its level and WAIR.
export type Setup = "tents" | "smiths" | "refuge" | "wisdom" | "shield";
const party = (...raiders: [Roster[number][0], string, string][]): Roster =>
  raiders.map(([role, gear, skills]) => [
    role,
    gear.split(" "),
    skills
      .split(" ")
      .filter(Boolean)
      .map((skill) => "Skillbook" + skill),
  ]);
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
              "QuickShot",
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
            [30, 0, 0, 40],
            [35, 0, 31, 40],
            [40, 0, 38, 40],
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
              "FarmMapGearShield FarmMapGearShield FarmMapGearShield FarmMapGearShield",
              "TauntActive",
            ],
            [
              "Warrior",
              "AncientSword AncientSword AncientSword AncientSword",
              "",
            ],
            [
              "Warrior",
              "AncientSword AncientSword AncientSword AncientSword",
              "",
            ],
            [
              "Archer",
              "AmuletofConcentration FarmMapGearArcherHood FarmMapGearArcherHood StylishHat",
              "QuickShot QuickShot",
            ],
            [
              "Archer",
              "AmuletofConcentration FarmMapGearArcherHood FarmMapGearArcherHood StylishHat",
              "QuickShot QuickShot",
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
            [55, 0, 48, 60],
            [60, 0, 20],
          ],
        },
      ],
    },
  },
  ChamberOfTheSeal: {
    setup: "tents",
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
            [45, 0, 11],
            [50, 0, 17],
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
            [60, 0, 1],
            [65, 0, 23, 60],
            [70, 0, 18],
          ],
          helped: {
            by: "Padre Orso",
            expertise: 25,
            level: 65,
            wair: 0,
            won: 35,
            fights: 40,
          },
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
            [70, 0, 2],
            [75, 0, 16],
            [80, 0, 20],
          ],
          helped: {
            by: "Padre Orso",
            expertise: 35,
            level: 70,
            wair: 0,
            won: 20,
            fights: 20,
          },
        },
      ],
    },
  },
  MountainRefuge: {
    setup: "refuge",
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
              "PrimalRage UnrelentingAssault WarCryLevel2 MightyBlowLevel2",
            ],
            [
              "Warrior",
              "SetOfTheFrozenWarriorAxe Tier5UncommonWarriorSpear Tier5UncommonWarriorSpear BurningCaveWarriorArmor",
              "PrimalRage UnrelentingAssault SavingThrow MightyBlowLevel2",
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
              "SacredRite HealAOEActiveLevel2 FlashHealLevel2 Prayer",
            ],
            [
              "Priest",
              "SetOfTheFrozenPriestTalisman Tier5UncommonPriestPotion Tier5UncommonPriestTorso MountainRefugePriestTorso",
              "HealAOEPassive HealAOEActiveLevel2 FlashHealLevel2 Prayer",
            ],
            [
              "Priest",
              "Tier5RarePriestStaff Tier5UncommonPriestPotion Tier5UncommonPriestTorso MountainRefugePriestTorso",
              "HealAOEPassive HealAOEActiveLevel2 FlashHealLevel2 Prayer",
            ],
            [
              "Mage",
              "SetOfTheFrozenMageStaff SetOfTheSealerMageTalisman Tier5UncommonMageTorso Tier5UncommonMageTorso",
              "FireballActiveLevel2 Ignite Ignite Ignite",
            ],
            [
              "Mage",
              "SetOfTheSealerMageRing Tier5UncommonMageTorso Tier5UncommonMageTorso Tier5UncommonMageTorso",
              "FireballActiveLevel2 Ignite Ignite Ignite",
            ],
          ),
          wins: [
            [60, 0, 1, 40],
            [65, 0, 30, 40],
            [70, 0, 40, 40],
          ],
          helped: {
            by: "Padre Orso",
            expertise: 30,
            level: 65,
            wair: 0,
            won: 38,
            fights: 40,
          },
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
              "Bulwark WarCryLevel2 MightyBlowLevel2 MightyBlowLevel2",
            ],
            [
              "Warrior",
              "Tier5UncommonWarriorSpear Tier5UncommonWarriorSpear Tier5UncommonWarriorHelmet FrozenCoastWarriorFrozenShield",
              "Bulwark SavingThrow MightyBlowLevel2 MightyBlowLevel2",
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
              "Prayer FlashHealLevel2 FlashHealLevel2 FlashHealLevel2",
            ],
            [
              "Priest",
              "SetOfTheFrozenPriestTalisman Tier5UncommonPriestPotion FrozenCoastPriestNecklace MountainRefugePriestTorso",
              "FlashHealLevel2 FlashHealLevel2 HealAOEActiveLevel2 RejuvenationLevel2",
            ],
            [
              "Priest",
              "Tier3RarePriestTorso Tier5UncommonPriestPotion FrozenCoastPriestNecklace MountainRefugePriestTorso",
              "Cleanse FlashHealLevel2 FlashHealLevel2 FlashHealLevel2",
            ],
            [
              "Mage",
              "Tier3RareMageTorso Tier4UncommonMageGem Tier4UncommonMageGem Tier4UncommonMageGem",
              "FireballActiveLevel2 Ignite Ignite InnerCombustion",
            ],
            [
              "Mage",
              "Tier3RareMageTorso Tier4UncommonMageGem Tier4UncommonMageGem Tier4UncommonMageGem",
              "FireballActiveLevel2 Ignite Ignite InnerCombustion",
            ],
          ),
          wins: [
            [65, 5, 3],
            [70, 6, 19],
            [75, 7, 20],
          ],
          enchants: {
            SkillbookBulwark: "EnchantmentBlessing",
            SkillbookFocusedShotLevel1: "EnchantmentImpact",
            SkillbookCalmingShot: "EnchantmentQuckness",
            SkillbookMightyBlowLevel2: "EnchantmentImpact",
            SkillbookFlashHealLevel2: "EnchantmentQuckness",
            SkillbookFireballActiveLevel2: "EnchantmentImpact",
          },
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
              "Bulwark MightyBlowLevel2 MightyBlowLevel2 MightyBlowLevel2",
            ],
            [
              "Warrior",
              "Tier5ArtifactWarriorSword Tier6UncommonWarriorSword Tier6UncommonWarriorSword Tier5UncommonWarriorHelmet",
              "Bulwark RallyingCryLevel1 MightyBlowLevel2 MightyBlowLevel2",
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
              "Prayer FlashHealLevel2 FlashHealLevel2 FlashHealLevel2",
            ],
            [
              "Priest",
              "Tier6UncommonPriestRing Tier5UncommonPriestPotion Tier6RarePriestRing MountainRefugePriestTorso",
              "Prayer FlashHealLevel2 FlashHealLevel2 FlashHealLevel2",
            ],
            [
              "Priest",
              "Tier6UncommonPriestRing Tier5UncommonPriestPotion Tier6RarePriestRing MountainRefugePriestTorso",
              "Cleanse Prayer FlashHealLevel2 FlashHealLevel2",
            ],
            [
              "Mage",
              "Tier6RareMageHelmet Tier6RareMageHelmet Tier6UncommonMagePotion Tier6UncommonMagePotion",
              "FireballActiveLevel2 Ignite Ignite InnerCombustion",
            ],
            [
              "Mage",
              "Tier6RareMageHelmet Tier6RareMageHelmet Tier6UncommonMagePotion Tier6UncommonMagePotion",
              "FireballActiveLevel2 Ignite Ignite InnerCombustion",
            ],
          ),
          wins: [
            [60, 4, 0],
            [65, 5, 48, 80],
            [70, 6, 19],
          ],
          helped: {
            by: "Padre Orso",
            expertise: 25,
            level: 65,
            wair: 5,
            won: 52,
            fights: 60,
          },
          enchants: {
            SkillbookBulwark: "EnchantmentBlessing",
            SkillbookFocusedShotLevel1: "EnchantmentImpact",
            SkillbookCalmingShot: "EnchantmentQuckness",
            SkillbookMightyBlowLevel2: "EnchantmentImpact",
            SkillbookFlashHealLevel2: "EnchantmentQuckness",
            SkillbookFireballActiveLevel2: "EnchantmentImpact",
          },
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
              "Bulwark MightyBlowLevel2 MightyBlowLevel2 MightyBlowLevel2",
            ],
            [
              "Warrior",
              "Tier5ArtifactWarriorSword Tier6UncommonWarriorSword Tier6UncommonWarriorSword Tier5UncommonWarriorHelmet",
              "Bulwark RallyingCryLevel1 MightyBlowLevel2 MightyBlowLevel2",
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
              "Prayer HealAOEActiveLevel2 FlashHealLevel2 FlashHealLevel2",
            ],
            [
              "Priest",
              "Tier6UncommonPriestRing Tier6UncommonPriestCloak Tier6RarePriestRing MountainRefugePriestTorso",
              "Prayer HealAOEActiveLevel2 FlashHealLevel2 FlashHealLevel2",
            ],
            [
              "Priest",
              "Tier6UncommonPriestRing Tier6UncommonPriestCloak Tier6RarePriestRing MountainRefugePriestTorso",
              "Prayer HealAOEActiveLevel2 FlashHealLevel2 RejuvenationLevel2",
            ],
            [
              "Mage",
              "Tier6RareMageHelmet Tier6RareMageHelmet Tier6UncommonMagePotion Tier6UncommonMagePotion",
              "FireballActiveLevel2 Ignite Ignite InnerCombustion",
            ],
            [
              "Mage",
              "Tier6RareMageHelmet Tier6RareMageHelmet Tier6UncommonMagePotion Tier6UncommonMagePotion",
              "FireballActiveLevel2 Ignite Ignite InnerCombustion",
            ],
          ),
          wins: [
            [65, 5, 0],
            [70, 6, 8],
            [75, 7, 37, 40],
          ],
          enchants: {
            SkillbookBulwark: "EnchantmentBlessing",
            SkillbookFocusedShotLevel1: "EnchantmentImpact",
            SkillbookMightyBlowLevel2: "EnchantmentImpact",
            SkillbookFlashHealLevel2: "EnchantmentQuckness",
            SkillbookFireballActiveLevel2: "EnchantmentImpact",
          },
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
              "Bulwark MightyBlowLevel2 MightyBlowLevel2 MightyBlowLevel2",
            ],
            [
              "Warrior",
              "Tier5ArtifactWarriorSword Tier6UncommonWarriorSword Tier6UncommonWarriorSword Tier5UncommonWarriorHelmet",
              "Bulwark RallyingCryLevel1 MightyBlowLevel2 MightyBlowLevel2",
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
              "Prayer Prayer FlashHealLevel2 FlashHealLevel2",
            ],
            [
              "Priest",
              "Tier6UncommonPriestRing Tier6UncommonPriestCloak Tier6RarePriestRing MountainRefugePriestTorso",
              "Prayer Prayer FlashHealLevel2 FlashHealLevel2",
            ],
            [
              "Priest",
              "Tier6UncommonPriestRing Tier6UncommonPriestCloak Tier6RarePriestRing MountainRefugePriestTorso",
              "Prayer Prayer FlashHealLevel2 FlashHealLevel2",
            ],
            [
              "Mage",
              "Tier6RareMageHelmet Tier6RareMageHelmet Tier6RareMageHelmet Tier6RareMageHelmet",
              "FireballActiveLevel2 Ignite Ignite InnerCombustion",
            ],
            [
              "Mage",
              "Tier6RareMageHelmet Tier6RareMageHelmet Tier6RareMageHelmet Tier6RareMageHelmet",
              "FireballActiveLevel2 Ignite Ignite InnerCombustion",
            ],
          ),
          wins: [
            [55, 6, 14],
            [60, 7, 20],
            [65, 7, 20],
          ],
          enchants: {
            SkillbookBulwark: "EnchantmentBlessing",
            SkillbookFocusedShotLevel1: "EnchantmentImpact",
            SkillbookCalmingShot: "EnchantmentQuckness",
            SkillbookMightyBlowLevel2: "EnchantmentImpact",
            SkillbookFlashHealLevel2: "EnchantmentQuckness",
            SkillbookFireballActiveLevel2: "EnchantmentImpact",
          },
        },
        {
          name: "Easier to get",
          roster: party(
            [
              "Warrior",
              "SetOfUndyingWarriorTorso Tier6UncommonWarriorShield Tier6UncommonWarriorShield Tier6UncommonWarriorShield",
              "Bulwark Bulwark ShieldBlockLevel2 TauntActive",
            ],
            [
              "Warrior",
              "Tier6UncommonWarriorSword Tier6UncommonWarriorSword Tier6UncommonWarriorHelmet Tier6UncommonWarriorHelmet",
              "Bulwark MightyBlowLevel2 MightyBlowLevel2 MightyBlowLevel2",
            ],
            [
              "Warrior",
              "Tier6UncommonWarriorSword Tier6UncommonWarriorSword Tier6UncommonWarriorHelmet Tier6UncommonWarriorHelmet",
              "Bulwark RallyingCryLevel1 MightyBlowLevel2 MightyBlowLevel2",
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
              "Prayer Prayer FlashHealLevel2 FlashHealLevel2",
            ],
            [
              "Priest",
              "Tier6UncommonPriestRing Tier6UncommonPriestCloak MountainRefugePriestTorso Tier6UncommonPriestCloak",
              "Prayer Prayer FlashHealLevel2 FlashHealLevel2",
            ],
            [
              "Priest",
              "Tier6UncommonPriestRing Tier6UncommonPriestCloak MountainRefugePriestTorso Tier6UncommonPriestCloak",
              "Prayer Prayer FlashHealLevel2 FlashHealLevel2",
            ],
            [
              "Mage",
              "Tier5UncommonMageCloak Tier5UncommonMageCloak Tier6UncommonMagePotion Tier6UncommonMagePotion",
              "FireballActiveLevel2 Ignite Ignite InnerCombustion",
            ],
            [
              "Mage",
              "Tier5UncommonMageCloak Tier5UncommonMageCloak Tier6UncommonMagePotion Tier6UncommonMagePotion",
              "FireballActiveLevel2 Ignite Ignite InnerCombustion",
            ],
          ),
          wins: [
            [55, 6, 1],
            [60, 7, 12],
            [65, 7, 16],
          ],
          enchants: {
            SkillbookBulwark: "EnchantmentBlessing",
            SkillbookFocusedShotLevel1: "EnchantmentImpact",
            SkillbookCalmingShot: "EnchantmentQuckness",
            SkillbookMightyBlowLevel2: "EnchantmentImpact",
            SkillbookFlashHealLevel2: "EnchantmentQuckness",
            SkillbookFireballActiveLevel2: "EnchantmentImpact",
          },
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
              "Prayer Prayer FlashHealLevel2 FlashHealLevel2",
            ],
            [
              "Priest",
              "Tier7UncommonPriestStar Tier6UncommonPriestCloak Tier7RarePriestCloak Tier7RarePriestCloak",
              "Prayer Prayer FlashHealLevel2 FlashHealLevel2",
            ],
            [
              "Priest",
              "Tier7UncommonPriestStar Tier6UncommonPriestCloak Tier7RarePriestCloak Tier7RarePriestCloak",
              "Prayer Prayer FlashHealLevel2 FlashHealLevel2",
            ],
            [
              "Mage",
              "Tier7RareMageBook Tier7RareMageBook Tier7UncommonMageHelmet Tier7UncommonMageHelmet",
              "FireballActiveLevel2 Ignite Ignite InnerCombustion",
            ],
            [
              "Mage",
              "Tier7RareMageBook Tier7RareMageBook Tier7UncommonMageHelmet Tier7UncommonMageHelmet",
              "FireballActiveLevel2 Ignite Ignite InnerCombustion",
            ],
          ),
          wins: [
            [50, 5, 6],
            [55, 6, 13],
            [60, 7, 19],
          ],
          enchants: {
            SkillbookBulwark: "EnchantmentBlessing",
            SkillbookFocusedShotLevel1: "EnchantmentImpact",
            SkillbookFlashHealLevel2: "EnchantmentQuckness",
            SkillbookFireballActiveLevel2: "EnchantmentImpact",
          },
        },
      ],
      anubis: [
        {
          name: "With WAIR",
          roster: party(
            [
              "Warrior",
              "SetOfUndyingWarriorTorso ForgottenSanctuaryWarriorShield Tier6RareWarriorHelmet Tier6RareWarriorHelmet",
              "Bulwark SavingThrow TauntActive ShieldBlockLevel2",
            ],
            [
              "Warrior",
              "ForgottenSanctuaryWarriorSword Tier7UncommonWarriorTorso Tier7UncommonWarriorTorso Tier7UncommonWarriorTorso",
              "MightyBlowLevel2 MightyBlowLevel2 AttackAOEPassive AttackAOEPassive",
            ],
            [
              "Warrior",
              "Tier5ArtifactWarriorSword Tier7UncommonWarriorTorso Tier7UncommonWarriorTorso Tier7UncommonWarriorTorso",
              "MightyBlowLevel2 MightyBlowLevel2 AttackAOEPassive AttackAOEPassive",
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
              "Prayer HealAOEActiveLevel2 HealAOEActiveLevel2 HealAOEActiveLevel2",
            ],
            [
              "Priest",
              "Tier7UncommonPriestStar Tier6RarePriestRing Tier6RarePriestRing Tier7RarePriestCloak",
              "Prayer HealAOEActiveLevel2 HealAOEActiveLevel2 HealAOEActiveLevel2",
            ],
            [
              "Priest",
              "Tier7UncommonPriestStar Tier6RarePriestRing Tier7UncommonPriestHelmet Tier7UncommonPriestHelmet",
              "Prayer HealAOEActiveLevel2 HealAOEActiveLevel2 HealAOEActiveLevel2",
            ],
            [
              "Mage",
              "Tier7UncommonMageRing Tier7UncommonMageRing Tier7RareMageBook Tier7RareMageBook",
              "FireballActiveLevel2 Ignite Ignite InnerCombustion",
            ],
            [
              "Mage",
              "Tier7UncommonMageRing Tier7UncommonMageRing Tier7RareMageBook Tier7RareMageBook",
              "FireballActiveLevel2 Ignite Ignite InnerCombustion",
            ],
          ),
          wins: [
            [60, 6, 0],
            [65, 7, 36, 60],
            [70, 8, 20],
          ],
          enchants: {
            SkillbookBulwark: "EnchantmentBlessing",
            SkillbookFocusedShotLevel1: "EnchantmentImpact",
            SkillbookMightyBlowLevel2: "EnchantmentImpact",
            SkillbookAttackAOEPassive: "EnchantmentImpact",
            SkillbookFireballActiveLevel2: "EnchantmentImpact",
            SkillbookPrayer: "EnchantmentQuckness",
            SkillbookShieldBlockLevel2: "EnchantmentQuckness",
            SkillbookAdrenaline: "EnchantmentLuck",
          },
        },
        {
          name: "WAIR 0",
          roster: party(
            [
              "Warrior",
              "ForgottenSanctuaryWarriorSword Tier7RareWarriorHelmet Tier7RareWarriorHelmet ForgottenSanctuaryWarriorShield",
              "Bulwark TauntActive Disarm ShieldBlockLevel2",
            ],
            [
              "Warrior",
              "Tier5ArtifactWarriorSword Tier7RareWarriorHelmet Tier7RareWarriorHelmet Tier7UncommonWarriorTorso",
              "AttackAOEPassive AttackAOEPassive MightyBlowLevel2 MightyBlowLevel2",
            ],
            [
              "Warrior",
              "SetOfUndyingWarriorTorso Tier7RareWarriorHelmet Tier7RareWarriorHelmet Tier7UncommonWarriorTorso",
              "AttackAOEPassive AttackAOEPassive MightyBlowLevel2 MightyBlowLevel2",
            ],
            [
              "Archer",
              "Tier6ArtifactArcherBow Tier6ArtifactArcherBow Tier7UncommonArcherTorso Tier7UncommonArcherTorso",
              "QuickShot QuickShot QuickShot Adrenaline",
            ],
            [
              "Archer",
              "Tier6ArtifactArcherBow ForgottenSanctuaryArtifactArcherCloak Tier7UncommonArcherTorso Tier7UncommonArcherTorso",
              "QuickShot QuickShot QuickShot MarkEnemyLevel1",
            ],
            [
              "Priest",
              "ForgottenSanctuaryArtifactPriestStaff Tier7ArtifactPriestRobe Tier7ArtifactPriestRobe Tier7RarePriestCloak",
              "RejuvenationLevel2 FlashHealLevel2 FlashHealLevel2 Prayer",
            ],
            [
              "Priest",
              "SetOfUndyingPriestAmulet Tier7ArtifactPriestRobe Tier7ArtifactPriestRobe Tier7RarePriestCloak",
              "RejuvenationLevel2 FlashHealLevel2 FlashHealLevel2 Prayer",
            ],
            [
              "Priest",
              "Tier7ArtifactPriestRobe Tier7ArtifactPriestRobe Tier7ArtifactPriestRobe Tier7RarePriestCloak",
              "RejuvenationLevel2 FlashHealLevel2 FlashHealLevel2 Prayer",
            ],
            [
              "Mage",
              "Tier6ArtifactMageStaff Tier6ArtifactMageStaff Tier6ArtifactMageStaff Tier6ArtifactMageStaff",
              "FireballActiveLevel2 Ignite FireballActiveLevel2 InnerCombustion",
            ],
            [
              "Mage",
              "Tier6ArtifactMageStaff Tier6ArtifactMageStaff Tier6ArtifactMageStaff SetOfUndyingMageRobe",
              "FireballActiveLevel2 Ignite FireballActiveLevel2 InnerCombustion",
            ],
          ),
          wins: [
            [160, 0, 3],
            [180, 0, 7],
            [200, 0, 18],
          ],
          helped: {
            by: "Brian and Götz",
            expertise: 100,
            level: 160,
            wair: 0,
            won: 20,
            fights: 20,
          },
          enchants: {
            SkillbookBulwark: "EnchantmentBlessing",
            SkillbookRejuvenationLevel2: "EnchantmentBlessing",
            SkillbookMarkEnemyLevel1: "EnchantmentBlessing",
            SkillbookQuickShot: "EnchantmentImpact",
            SkillbookMightyBlowLevel2: "EnchantmentImpact",
            SkillbookAttackAOEPassive: "EnchantmentImpact",
            SkillbookFireballActiveLevel2: "EnchantmentImpact",
            SkillbookFlashHealLevel2: "EnchantmentQuckness",
            SkillbookPrayer: "EnchantmentQuckness",
            SkillbookShieldBlockLevel2: "EnchantmentQuckness",
            SkillbookAdrenaline: "EnchantmentLuck",
          },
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
              "Bulwark SavingThrow TauntActive ShieldBlockLevel3",
            ],
            [
              "Warrior",
              "ForgottenSanctuaryWarriorSword Tier7UncommonWarriorTorso Tier7UncommonWarriorTorso Tier7UncommonWarriorTorso",
              "MightyBlowLevel3 MightyBlowLevel3 AttackAOEPassive AttackAOEPassive",
            ],
            [
              "Warrior",
              "Tier5ArtifactWarriorSword Tier7UncommonWarriorTorso Tier7UncommonWarriorTorso Tier7UncommonWarriorTorso",
              "MightyBlowLevel3 MightyBlowLevel3 AttackAOEPassive AttackAOEPassive",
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
              "Prayer HealAOEActiveLevel3 FlashHealLevel3 FlashHealLevel3",
            ],
            [
              "Priest",
              "Tier7UncommonPriestStar Tier6RarePriestRing Tier6RarePriestRing Tier7RarePriestCloak",
              "Prayer HealAOEActiveLevel3 FlashHealLevel3 FlashHealLevel3",
            ],
            [
              "Priest",
              "Tier7UncommonPriestStar Tier6RarePriestRing Tier7UncommonPriestHelmet Tier7UncommonPriestHelmet",
              "Prayer HealAOEActiveLevel3 FlashHealLevel3 FlashHealLevel3",
            ],
            [
              "Mage",
              "Tier7UncommonMageRing Tier7UncommonMageRing Tier7RareMageBook Tier7RareMageBook",
              "FireballActiveLevel2 Ignite Ignite InnerCombustion",
            ],
            [
              "Mage",
              "Tier7UncommonMageRing Tier7UncommonMageRing Tier7RareMageBook Tier7RareMageBook",
              "FireballActiveLevel2 Ignite Ignite InnerCombustion",
            ],
          ),
          wins: [
            [70, 9, 9],
            [75, 10, 9],
            [80, 11, 19],
          ],
          enchants: {
            SkillbookBulwark: "EnchantmentBlessing",
            SkillbookFocusedShotLevel1: "EnchantmentImpact",
            SkillbookMightyBlowLevel3: "EnchantmentImpact",
            SkillbookFlashHealLevel3: "EnchantmentQuckness",
            SkillbookFireballActiveLevel2: "EnchantmentImpact",
          },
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
              "Bulwark TauntActive ShieldBlockLevel3 Disarm",
            ],
            [
              "Warrior",
              "ForgottenSanctuaryWarriorSword Tier8UncommonWarriorTorso Tier8UncommonWarriorTorso Tier8UncommonWarriorTorso",
              "Bulwark MightyBlowLevel3 MightyBlowLevel3 AttackAOEPassive",
            ],
            [
              "Warrior",
              "Tier5ArtifactWarriorSword Tier8UncommonWarriorTorso Tier8UncommonWarriorTorso Tier8UncommonWarriorTorso",
              "Bulwark MightyBlowLevel3 MightyBlowLevel3 AttackAOEPassive",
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
              "HealAOEActiveLevel3 HealAOEActiveLevel3 SacredRite DivineIntervention",
            ],
            [
              "Priest",
              "Tier8UncommonPriestGem Tier8UncommonPriestStaff ForgottenSanctuaryArtifactPriestStaff Tier7RarePriestCloak",
              "Prayer Prayer HealAOEActiveLevel3 HealAOEActiveLevel3",
            ],
            [
              "Priest",
              "Tier8UncommonPriestGem Tier8UncommonPriestGem Tier4ArtifactPriestStaff Tier7UncommonPriestHelmet",
              "Prayer HealAOEActiveLevel3 Cleanse FlashHealLevel3",
            ],
            [
              "Mage",
              "Tier8ArtifactMageStaff Tier8ArtifactMageStaff Tier8ArtifactMageStaff Tier8RareMageMote",
              "FireballActiveLevel2 Ignite Ignite InnerCombustion",
            ],
            [
              "Mage",
              "Tier6UncommonMageCloak Tier8RareMageMote Tier8RareMageMote Tier8RareMageMote",
              "FrostShardActiveLevel3 ChillLevel3 ChillLevel3 ChillLevel3",
            ],
          ),
          wins: [
            [70, 10, 0],
            [75, 10, 21, 40],
            [80, 10, 17],
          ],
          enchants: {
            SkillbookBulwark: "EnchantmentBlessing",
            SkillbookQuickShot: "EnchantmentImpact",
            SkillbookMightyBlowLevel3: "EnchantmentImpact",
            SkillbookFlashHealLevel3: "EnchantmentQuckness",
            SkillbookFireballActiveLevel2: "EnchantmentImpact",
          },
        },
      ],
      sawMonster: [
        {
          name: "With WAIR",
          roster: party(
            [
              "Warrior",
              "SetOfUndyingWarriorTorso Tier9UncommonWarriorItem5 ForgottenSanctuaryWarriorShield Tier8UncommonWarriorShield",
              "Bulwark Bulwark Disarm TauntActive",
            ],
            [
              "Warrior",
              "ForgottenSanctuaryWarriorSword Tier8UncommonWarriorTorso Tier8UncommonWarriorTorso Tier8UncommonWarriorTorso",
              "Bulwark MightyBlowLevel3 MightyBlowLevel3 MightyBlowLevel3",
            ],
            [
              "Warrior",
              "Tier5ArtifactWarriorSword Tier8UncommonWarriorTorso Tier8UncommonWarriorTorso Tier8UncommonWarriorTorso",
              "Bulwark MightyBlowLevel3 MightyBlowLevel3 MightyBlowLevel3",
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
              "Prayer HealAOEActiveLevel3 HealAOEActiveLevel3 HealAOEPassive",
            ],
            [
              "Priest",
              "Tier9RarePriestItem5 Tier9UncommonPriestItem3 Tier9UncommonPriestItem3 Tier9UncommonPriestItem3",
              "Prayer HealAOEActiveLevel3 HealAOEActiveLevel3 HealAOEPassive",
            ],
            [
              "Priest",
              "Tier9RarePriestItem5 Tier8UncommonPriestGem Tier9UncommonPriestItem3 Tier9UncommonPriestItem3",
              "Prayer HealAOEActiveLevel3 HealAOEActiveLevel3 HealAOEPassive",
            ],
            [
              "Mage",
              "Tier8ArtifactMageStaff Tier8ArtifactMageStaff Tier8RareMageMote Tier9UncommonMageItem2",
              "FireballActiveLevel2 Ignite Ignite InnerCombustion",
            ],
            [
              "Mage",
              "Tier8ArtifactMageStaff Tier8RareMageMote Tier8RareMageMote Tier9UncommonMageItem2",
              "FireballActiveLevel2 Ignite Ignite InnerCombustion",
            ],
          ),
          wins: [
            [70, 10, 41, 64],
            [75, 10, 17],
            [85, 11, 19],
          ],
          enchants: {
            SkillbookBulwark: "EnchantmentBlessing",
            SkillbookCalmingShot: "EnchantmentQuckness",
            SkillbookQuickShot: "EnchantmentImpact",
            SkillbookMightyBlowLevel3: "EnchantmentImpact",
            SkillbookFireballActiveLevel2: "EnchantmentImpact",
          },
        },
        {
          name: "WAIR 0",
          roster: party(
            [
              "Warrior",
              "Tier9ArtifactWarriorItem3 Tier9ArtifactWarriorItem5 Tier8RareWarriorHelmet Tier8RareWarriorHelmet",
              "TauntActive Bulwark Disarm ShieldBlockLevel3",
            ],
            [
              "Warrior",
              "ForgottenSanctuaryWarriorSword Tier9ArtifactWarriorItem5 Tier8RareWarriorHelmet Tier9ArtifactWarriorItem1",
              "AttackAOEPassive AttackAOEPassive MightyBlowLevel3 ShieldBlockLevel3",
            ],
            [
              "Warrior",
              "Tier9ArtifactWarriorItem3 Tier9ArtifactWarriorItem5 Tier8RareWarriorHelmet Tier8RareWarriorHelmet",
              "AttackAOEPassive AttackAOEPassive MightyBlowLevel3 ShieldBlockLevel3",
            ],
            [
              "Archer",
              "Tier8ArtifactArcherBow Tier8UncommonArcherHelmet Tier9ArtifactArcherItem3 Tier9ArtifactArcherItem3",
              "QuickShot QuickShot CalmingShot MarkEnemyLevel1",
            ],
            [
              "Archer",
              "Tier8ArtifactArcherBow Tier8UncommonArcherHelmet Tier9ArtifactArcherItem3 Tier9ArtifactArcherItem3",
              "QuickShot QuickShot CalmingShot Adrenaline",
            ],
            [
              "Priest",
              "ForgottenSanctuaryArtifactPriestStaff Tier7ArtifactPriestRobe Tier7ArtifactPriestRobe Tier7RarePriestCloak",
              "RejuvenationLevel2 FlashHealLevel3 FlashHealLevel3 Prayer",
            ],
            [
              "Priest",
              "Tier9ArtifactPriestItem4 Tier7ArtifactPriestRobe Tier7ArtifactPriestRobe Tier7RarePriestCloak",
              "RejuvenationLevel2 FlashHealLevel3 FlashHealLevel3 Prayer",
            ],
            [
              "Priest",
              "Tier7ArtifactPriestRobe Tier7ArtifactPriestRobe Tier7ArtifactPriestRobe Tier7RarePriestCloak",
              "RejuvenationLevel2 FlashHealLevel3 FlashHealLevel3 Prayer",
            ],
            [
              "Mage",
              "Tier8ArtifactMageStaff Tier8ArtifactMageStaff Tier8ArtifactMageStaff Tier9ArtifactMageItem1",
              "FireballActiveLevel2 Ignite Ignite InnerCombustion",
            ],
            [
              "Mage",
              "Tier8ArtifactMageStaff Tier8ArtifactMageStaff Tier8ArtifactMageStaff Tier9ArtifactMageItem1",
              "FireballActiveLevel2 Ignite Ignite InnerCombustion",
            ],
          ),
          wins: [
            [350, 0, 0],
            [450, 0, 7],
            [500, 0, 19],
          ],
          helped: {
            by: "Brian and Mad Dog's Brother",
            expertise: 100,
            level: 350,
            wair: 0,
            won: 17,
            fights: 20,
          },
          enchants: {
            SkillbookBulwark: "EnchantmentBlessing",
            SkillbookRejuvenationLevel2: "EnchantmentBlessing",
            SkillbookMarkEnemyLevel1: "EnchantmentBlessing",
            SkillbookQuickShot: "EnchantmentImpact",
            SkillbookIgnite: "EnchantmentImpact",
            SkillbookMightyBlowLevel3: "EnchantmentImpact",
            SkillbookAttackAOEPassive: "EnchantmentImpact",
            SkillbookFireballActiveLevel2: "EnchantmentImpact",
            SkillbookCalmingShot: "EnchantmentQuckness",
            SkillbookPrayer: "EnchantmentQuckness",
            SkillbookShieldBlockLevel3: "EnchantmentQuckness",
            SkillbookAdrenaline: "EnchantmentLuck",
            SkillbookFlashHealLevel3: "EnchantmentGrace",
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
              "Bulwark ChallengingCry ShieldBlockLevel3 ShieldBlockLevel3",
            ],
            [
              "Warrior",
              "ForgottenSanctuaryWarriorSword Tier9ArtifactWarriorItem1 Tier9RareWarriorItem2 Tier8UncommonWarriorTorso",
              "MightyBlowLevel3 MightyBlowLevel3 AttackAOEPassive AttackAOEPassive",
            ],
            [
              "Warrior",
              "Tier9ArtifactWarriorItem3 Tier9RareWarriorItem6 Tier9RareWarriorItem6 Tier9RareWarriorItem7",
              "Bulwark Disarm ShieldBlockLevel3 ShieldBlockLevel3",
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
              "Prayer Prayer HealAOEActiveLevel3 FlashHealLevel3",
            ],
            [
              "Priest",
              "Tier9UncommonPriestItem2 Tier9UncommonPriestItem3 Tier9UncommonPriestItem3 Tier9UncommonPriestItem3",
              "Prayer Prayer HealAOEActiveLevel3 FlashHealLevel3",
            ],
            [
              "Priest",
              "Tier9UncommonPriestItem2 Tier9UncommonPriestItem3 Tier9UncommonPriestItem3 Tier9UncommonPriestItem3",
              "Prayer Prayer HealAOEActiveLevel3 FlashHealLevel3",
            ],
            [
              "Mage",
              "Tier9ArtifactMageItem3 Tier8ArtifactMageStaff Tier8ArtifactMageStaff Tier9ArtifactMageItem1",
              "FireballActiveLevel2 InnerCombustion ArcaneBombardmentLevel2 ArcaneBarrage",
            ],
            [
              "Mage",
              "Tier9RareMageItem1Bonus Tier9MageSetItem Tier8RareMageMote Tier8ArtifactMageStaff",
              "FireballActiveLevel2 InnerCombustion ArcaneBombardmentLevel2 ArcaneBarrage",
            ],
          ),
          wins: [
            [55, 11, 29, 40],
            [60, 12, 17],
            [70, 13, 19],
          ],
          enchants: {
            SkillbookBulwark: "EnchantmentBlessing",
            SkillbookCalmingShot: "EnchantmentQuckness",
            SkillbookMightyBlowLevel3: "EnchantmentImpact",
            SkillbookFlashHealLevel3: "EnchantmentQuckness",
            SkillbookFireballActiveLevel2: "EnchantmentImpact",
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
              "MightyBlowLevel3 MightyBlowLevel3 AttackAOEPassive AttackAOEPassive",
            ],
            [
              "Warrior",
              "Tier9ArtifactWarriorItem3 Tier8RareWarriorHelmet Tier9RareWarriorItem7 Tier10UncommonWarriorItem5",
              "ShieldBlockLevel3 ShieldBlockLevel3 ShieldBlockLevel3 AttackAOEPassive",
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
              "Prayer Prayer FlashHealLevel3 FlashHealLevel3",
            ],
            [
              "Priest",
              "Tier10RarePriestItem3Bonus Tier9UncommonPriestItem3 Tier9UncommonPriestItem3 Tier9UncommonPriestItem3",
              "Prayer Prayer FlashHealLevel3 FlashHealLevel3",
            ],
            [
              "Priest",
              "Tier10RarePriestItem5 Tier9UncommonPriestItem3 Tier9UncommonPriestItem3 Tier9UncommonPriestItem3",
              "Prayer Prayer FlashHealLevel3 FlashHealLevel3",
            ],
            [
              "Mage",
              "Tier9ArtifactMageItem3 Tier8ArtifactMageStaff Tier8ArtifactMageStaff Tier9ArtifactMageItem1",
              "FireballActiveLevel2 InnerCombustion ArcaneBombardmentLevel2 ArcaneBarrage",
            ],
            [
              "Mage",
              "Tier10RareMageItem7Bonus Tier8ArtifactMageStaff Tier9MageSetItem Tier10ArtifactMageItem1",
              "FrostShardActiveLevel3 ChillLevel3 ChillLevel3 ChillLevel3",
            ],
          ),
          wins: [
            [90, 16, 18],
            [100, 18, 16],
            [110, 20, 20],
          ],
          enchants: {
            SkillbookBulwark: "EnchantmentBlessing",
            SkillbookCalmingShot: "EnchantmentQuckness",
            SkillbookMightyBlowLevel3: "EnchantmentImpact",
            SkillbookFlashHealLevel3: "EnchantmentQuckness",
            SkillbookFireballActiveLevel2: "EnchantmentImpact",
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
              "Bulwark SavingThrow ChallengingCry TauntActive",
            ],
            [
              "Warrior",
              "ForgottenSanctuaryWarriorSword Tier10ArtifactWarriorItem1 Tier9ArtifactWarriorItem1 Tier10RareWarriorItem2",
              "MightyBlowLevel3 MightyBlowLevel3 AttackAOEPassive AttackAOEPassive",
            ],
            [
              "Warrior",
              "Tier9ArtifactWarriorItem3 Tier8RareWarriorHelmet Tier10UncommonWarriorItem5 Tier10ArtifactWarriorItem6",
              "ShieldBlockLevel3 ShieldBlockLevel3 ShieldBlockLevel3 AttackAOEPassive",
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
              "Prayer Prayer FlashHealLevel3 HealAOEActiveLevel3",
            ],
            [
              "Priest",
              "Tier10RarePriestItem1 Tier10RarePriestItem3Bonus Tier10UncommonPriestItem1 Tier10PriestSetItem",
              "Prayer Prayer FlashHealLevel3 HealAOEActiveLevel3",
            ],
            [
              "Priest",
              "Tier10RarePriestItem1 Tier10RarePriestItem3Bonus Tier10UncommonPriestItem1 Tier9RarePriestItem3",
              "Prayer Prayer FlashHealLevel3 HealAOEActiveLevel3",
            ],
            [
              "Mage",
              "Tier9ArtifactMageItem3 Tier8ArtifactMageStaff Tier10ArtifactMageItem1 Tier9ArtifactMageItem1",
              "FireballActiveLevel2 InnerCombustion ArcaneBombardmentLevel2 ArcaneBarrage",
            ],
            [
              "Mage",
              "Tier10RareMageItem7Bonus Tier10UncommonMageItem2 Tier10UncommonMageItem3 Tier9MageSetItem",
              "FrostShardActiveLevel3 ChillLevel3 ArcaneBombardmentLevel2 ArcaneBarrage",
            ],
          ),
          wins: [
            [130, 26, 9],
            [145, 28, 10],
            [160, 31, 19],
          ],
          enchants: {
            SkillbookBulwark: "EnchantmentBlessing",
            SkillbookSavingThrow: "EnchantmentQuckness",
            SkillbookExplosionArrow: "EnchantmentImpact",
            SkillbookAttackAOEPassive: "EnchantmentImpact",
            SkillbookMightyBlowLevel3: "EnchantmentImpact",
            SkillbookShieldBlockLevel3: "EnchantmentQuckness",
            SkillbookFlashHealLevel3: "EnchantmentQuckness",
            SkillbookFireballActiveLevel2: "EnchantmentImpact",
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
              "Bulwark SavingThrow ChallengingCry ShieldBlockLevel3",
            ],
            [
              "Warrior",
              "ForgottenSanctuaryWarriorSword Tier11ArtifactWarriorItem1 Tier11ArtifactWarriorItem1 Tier11RareWarriorItem2",
              "MightyBlowLevel3 MightyBlowLevel3 AttackAOEPassive AttackAOEPassive",
            ],
            [
              "Warrior",
              "Tier11ArtifactWarriorItem3 Tier10ArtifactWarriorItem1 Tier11RareWarriorItem1 Tier11RareWarriorItem2",
              "MightyBlowLevel3 MightyBlowLevel3 AttackAOEPassive AttackAOEPassive",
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
              "Prayer Prayer HealAOEActiveLevel3 FlashHealLevel3",
            ],
            [
              "Priest",
              "Tier11RarePriestItem1 Tier11RarePriestItem2 Tier11UncommonPriestItem3 Tier11UncommonPriestItem3",
              "Prayer Prayer HealAOEActiveLevel3 FlashHealLevel3",
            ],
            [
              "Priest",
              "Tier11RarePriestItem1 Tier11RarePriestItem2 AntiSporeCollar Tier11UncommonPriestItem3",
              "Prayer Prayer HealAOEActiveLevel3 FlashHealLevel3",
            ],
            [
              "Mage",
              "Tier11ArtifactMageItem3 Tier11RareMageItem2Bonus Tier10ArtifactMageItem1 Tier9ArtifactMageItem1",
              "FireballActiveLevel2 InnerCombustion ArcaneBombardmentLevel2 ArcaneBarrage",
            ],
            [
              "Mage",
              "Tier11ArtifactMageItem3 Tier11RareMageItem2Bonus Tier10ArtifactMageItem1 Tier9MageSetItem",
              "FireballActiveLevel2 InnerCombustion ArcaneBombardmentLevel2 ArcaneBarrage",
            ],
          ),
          wins: [
            [80, 24, 2],
            [90, 26, 14],
            [100, 28, 18],
          ],
          enchants: {
            SkillbookBulwark: "EnchantmentBlessing",
            SkillbookHailOfArrows: "EnchantmentImpact",
            SkillbookAttackAOEPassive: "EnchantmentImpact",
            SkillbookShieldBlockLevel3: "EnchantmentQuckness",
            SkillbookMightyBlowLevel3: "EnchantmentImpact",
            SkillbookFlashHealLevel3: "EnchantmentQuckness",
            SkillbookFireballActiveLevel2: "EnchantmentImpact",
          },
        },
      ],
      shroom1Raid: [
        {
          roster: party(
            [
              "Warrior",
              "Tier8RareWarriorHelmet Tier10ArtifactWarriorItem6 Tier9ArtifactWarriorItem5 Tier9WarriorSetItem1",
              "Bulwark SavingThrow ChallengingCry ShieldBlockLevel3",
            ],
            [
              "Warrior",
              "ForgottenSanctuaryWarriorSword Tier11ArtifactWarriorItem1 Tier11ArtifactWarriorItem1 Tier11RareWarriorItem2",
              "MightyBlowLevel3 MightyBlowLevel3 AttackAOEPassive AttackAOEPassive",
            ],
            [
              "Warrior",
              "Tier11ArtifactWarriorItem3 Tier10ArtifactWarriorItem1 Tier12UncommonWarriorItem1 Tier11RareWarriorItem2",
              "MightyBlowLevel3 MightyBlowLevel3 AttackAOEPassive AttackAOEPassive",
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
              "Prayer Prayer HealAOEActiveLevel3 FlashHealLevel3",
            ],
            [
              "Priest",
              "Tier11RarePriestItem1 Tier11RarePriestItem2 Tier11UncommonPriestItem3 Tier11UncommonPriestItem3",
              "Prayer Prayer HealAOEActiveLevel3 FlashHealLevel3",
            ],
            [
              "Priest",
              "Tier11RarePriestItem1 Tier11RarePriestItem2 AntiSporeCollar Tier11UncommonPriestItem3",
              "Prayer Prayer HealAOEActiveLevel3 FlashHealLevel3",
            ],
            [
              "Mage",
              "Tier11ArtifactMageItem3 Tier11RareMageItem2Bonus Tier10ArtifactMageItem1 Tier9ArtifactMageItem1",
              "FireballActiveLevel2 InnerCombustion ArcaneBombardmentLevel2 ArcaneBarrage",
            ],
            [
              "Mage",
              "Tier11ArtifactMageItem3 Tier11RareMageItem2Bonus Tier10ArtifactMageItem1 Tier9MageSetItem",
              "FireballActiveLevel2 InnerCombustion ArcaneBombardmentLevel2 ArcaneBarrage",
            ],
          ),
          wins: [
            [145, 36, 4],
            [160, 38, 13],
            [180, 43, 18],
          ],
          enchants: {
            SkillbookBulwark: "EnchantmentBlessing",
            SkillbookHailOfArrows: "EnchantmentImpact",
            SkillbookAttackAOEPassive: "EnchantmentImpact",
            SkillbookShieldBlockLevel3: "EnchantmentQuckness",
            SkillbookMightyBlowLevel3: "EnchantmentImpact",
            SkillbookFlashHealLevel3: "EnchantmentQuckness",
            SkillbookFireballActiveLevel2: "EnchantmentImpact",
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
              "Bulwark SavingThrow ChallengingCry ShieldBlockLevel3",
            ],
            [
              "Warrior",
              "ForgottenSanctuaryWarriorSword Tier11ArtifactWarriorItem1 Tier11ArtifactWarriorItem1 Tier12UncommonWarriorItem5",
              "MightyBlowLevel3 MightyBlowLevel3 AttackAOEPassive AttackAOEPassive",
            ],
            [
              "Warrior",
              "Tier11ArtifactWarriorItem3 Tier10ArtifactWarriorItem1 Tier12UncommonWarriorItem1 Tier12UncommonWarriorItem5",
              "MightyBlowLevel3 MightyBlowLevel3 AttackAOEPassive AttackAOEPassive",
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
              "Prayer Prayer HealAOEActiveLevel3 FlashHealLevel3",
            ],
            [
              "Priest",
              "Tier11RarePriestItem1 Tier11RarePriestItem2 Tier11UncommonPriestItem3 Tier11UncommonPriestItem3",
              "Prayer Prayer HealAOEActiveLevel3 FlashHealLevel3",
            ],
            [
              "Priest",
              "Tier11RarePriestItem1 Tier11RarePriestItem2 AntiSporeCollar Tier11UncommonPriestItem3",
              "Prayer Prayer HealAOEActiveLevel3 FlashHealLevel3",
            ],
            [
              "Mage",
              "Tier11ArtifactMageItem3 Tier11RareMageItem2Bonus Tier10ArtifactMageItem1 Tier9ArtifactMageItem1",
              "FireballActiveLevel2 InnerCombustion ArcaneBombardmentLevel2 ArcaneBarrage",
            ],
            [
              "Mage",
              "Tier11ArtifactMageItem3 Tier11RareMageItem2Bonus Tier10ArtifactMageItem1 Tier9MageSetItem",
              "FireballActiveLevel2 InnerCombustion ArcaneBombardmentLevel2 ArcaneBarrage",
            ],
          ),
          wins: [
            [130, 35, 1],
            [145, 38, 14],
            [160, 40, 18],
          ],
          enchants: {
            SkillbookBulwark: "EnchantmentBlessing",
            SkillbookHailOfArrows: "EnchantmentImpact",
            SkillbookAttackAOEPassive: "EnchantmentImpact",
            SkillbookShieldBlockLevel3: "EnchantmentQuckness",
            SkillbookMightyBlowLevel3: "EnchantmentImpact",
            SkillbookFlashHealLevel3: "EnchantmentQuckness",
            SkillbookFireballActiveLevel2: "EnchantmentImpact",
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
              "Bulwark SavingThrow ChallengingCry ShieldBlockLevel3",
            ],
            [
              "Warrior",
              "ForgottenSanctuaryWarriorSword Tier11ArtifactWarriorItem1 Tier11ArtifactWarriorItem1 Tier11RareWarriorItem2",
              "MightyBlowLevel3 MightyBlowLevel3 AttackAOEPassive AttackAOEPassive",
            ],
            [
              "Warrior",
              "Tier12ArtifactWarriorItem2 Tier10ArtifactWarriorItem1 Tier12UncommonWarriorItem1 Tier11RareWarriorItem2",
              "MightyBlowLevel3 MightyBlowLevel3 AttackAOEPassive AttackAOEPassive",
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
              "Prayer FlashHealLevel3 HealAOEActiveLevel3 HealAOEActiveLevel3",
            ],
            [
              "Priest",
              "Tier11RarePriestItem1 Tier11RarePriestItem2 Tier11UncommonPriestItem3 Tier11UncommonPriestItem3",
              "Prayer FlashHealLevel3 HealAOEActiveLevel3 HealAOEActiveLevel3",
            ],
            [
              "Priest",
              "Tier11RarePriestItem1 Tier11RarePriestItem2 Tier11UncommonPriestItem3 Tier11UncommonPriestItem3",
              "Prayer FlashHealLevel3 HealAOEActiveLevel3 HealAOEActiveLevel3",
            ],
            [
              "Mage",
              "Tier11ArtifactMageItem3 Tier11RareMageItem2Bonus Tier10ArtifactMageItem1 Tier9ArtifactMageItem1",
              "FireballActiveLevel2 InnerCombustion ArcaneBombardmentLevel2 ArcaneBarrage",
            ],
            [
              "Mage",
              "Tier11ArtifactMageItem3 Tier11RareMageItem2Bonus Tier10ArtifactMageItem1 Tier9MageSetItem",
              "FireballActiveLevel2 InnerCombustion ArcaneBombardmentLevel2 ArcaneBarrage",
            ],
          ),
          wins: [
            [90, 31, 9],
            [100, 32, 12],
            [110, 34, 18],
          ],
          enchants: {
            SkillbookBulwark: "EnchantmentBlessing",
            SkillbookCalmingShot: "EnchantmentQuckness",
            SkillbookHailOfArrows: "EnchantmentImpact",
            SkillbookAttackAOEPassive: "EnchantmentImpact",
            SkillbookShieldBlockLevel3: "EnchantmentQuckness",
            SkillbookMightyBlowLevel3: "EnchantmentImpact",
            SkillbookFlashHealLevel3: "EnchantmentQuckness",
            SkillbookFireballActiveLevel2: "EnchantmentImpact",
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
              "Tier13UncommonWarriorItem3 Tier10ArtifactWarriorItem6 Tier12RareWarriorItem3 Tier9WarriorSetItem1",
              "SavingThrow ChallengingCry WarCryLevel3 Disarm",
            ],
            [
              "Warrior",
              "ForgottenSanctuaryWarriorSword Tier11ArtifactWarriorItem1 Tier11ArtifactWarriorItem1 Tier11RareWarriorItem2",
              "MightyBlowLevel3 MightyBlowLevel3 AttackAOEPassive AttackAOEPassive",
            ],
            [
              "Warrior",
              "Tier11ArtifactWarriorItem3 Tier10ArtifactWarriorItem1 Tier12UncommonWarriorItem1 Tier11RareWarriorItem2",
              "MightyBlowLevel3 MightyBlowLevel3 AttackAOEPassive AttackAOEPassive",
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
              "Prayer Prayer FlashHealLevel3 FlashHealLevel3",
            ],
            [
              "Priest",
              "Tier11RarePriestItem1 Tier12RarePriestItem2 Tier11UncommonPriestItem3 Tier13UncommonWarriorHelmetEyepatchBrown",
              "Prayer Prayer FlashHealLevel3 FlashHealLevel3",
            ],
            [
              "Priest",
              "Tier13UncommonPriestItem1 Tier12RarePriestItem2 Tier11UncommonPriestItem3 Tier13UncommonWarriorHelmetEyepatchBrown",
              "Prayer Prayer FlashHealLevel3 FlashHealLevel3",
            ],
            [
              "Mage",
              "Tier11ArtifactMageItem3 Tier11RareMageItem2Bonus Tier10ArtifactMageItem1 Tier9ArtifactMageItem1",
              "FireballActiveLevel2 InnerCombustion ArcaneBombardmentLevel2 ArcaneBarrage",
            ],
            [
              "Mage",
              "Tier11ArtifactMageItem3 Tier11RareMageItem2Bonus Tier10ArtifactMageItem1 Tier9MageSetItem",
              "FireballActiveLevel2 InnerCombustion ArcaneBombardmentLevel2 ArcaneBarrage",
            ],
          ),
          wins: [
            [120, 38, 12],
            [130, 39, 12],
            [145, 41, 16],
          ],
          enchants: {
            SkillbookCalmingShot: "EnchantmentQuckness",
            SkillbookAttackAOEPassive: "EnchantmentImpact",
            SkillbookMightyBlowLevel3: "EnchantmentImpact",
            SkillbookFlashHealLevel3: "EnchantmentQuckness",
            SkillbookFireballActiveLevel2: "EnchantmentImpact",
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
              "FarmMapGearShield FarmMapGearShield FarmMapGearShield FarmMapGearShield",
              "TauntActive",
            ],
            [
              "Warrior",
              "AncientSword AncientSword AncientSword AncientSword",
              "",
            ],
            [
              "Warrior",
              "AncientSword AncientSword AncientSword AncientSword",
              "",
            ],
            [
              "Archer",
              "AmuletofConcentration FarmMapGearArcherHood FarmMapGearArcherHood StylishHat",
              "QuickShot",
            ],
            [
              "Archer",
              "AmuletofConcentration FarmMapGearArcherHood FarmMapGearArcherHood StylishHat",
              "QuickShot",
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
            [25, 0, 16, 40],
            [30, 0, 29, 40],
            [35, 0, 35, 40],
          ],
        },
      ],
    },
  },
  BurningCave: {
    setup: "tents",
    bosses: {
      minor_devil: [
        {
          roster: party(
            [
              "Warrior",
              "FarmMapGearShield FarmMapGearShield FarmMapGearShield FarmMapGearShield",
              "SavingThrow TauntActive",
            ],
            [
              "Warrior",
              "AncientSword AncientSword AncientSword AncientSword",
              "",
            ],
            [
              "Warrior",
              "AncientSword AncientSword AncientSword AncientSword",
              "",
            ],
            [
              "Archer",
              "AmuletofConcentration FarmMapGearArcherHood FarmMapGearArcherHood StylishHat",
              "QuickShot QuickShot",
            ],
            [
              "Archer",
              "AmuletofConcentration FarmMapGearArcherHood FarmMapGearArcherHood StylishHat",
              "QuickShot QuickShot",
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
            [50, 0, 37, 60],
            [55, 0, 20],
            [60, 0, 20],
          ],
          helped: {
            by: "Mad Dog or Götz",
            expertise: 1,
            level: 50,
            wair: 0,
            won: 37,
            fights: 40,
          },
        },
      ],
      lavarock: [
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
            [55, 0, 6],
            [60, 0, 18],
            [65, 0, 20],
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
              "Bulwark Bulwark SavingThrow ChallengingCry",
            ],
            [
              "Warrior",
              "Tier6UncommonWarriorSword Tier6UncommonWarriorSword Tier6UncommonWarriorSword Tier5UncommonWarriorHelmet",
              "Bulwark AttackAOEPassive MightyBlowLevel2 MightyBlowLevel2",
            ],
            [
              "Warrior",
              "Tier5ArtifactWarriorSword Tier6UncommonWarriorSword Tier6UncommonWarriorSword Tier5UncommonWarriorHelmet",
              "Bulwark RallyingCryLevel1 AttackAOEPassive MightyBlowLevel2",
            ],
            [
              "Archer",
              "Tier6ArtifactArcherBow MountainRefugeArcherShoes MountainRefugeArcherShoes Tier6RareArcherArrow",
              "MarkEnemyLevel1 HailOfArrows FocusedShotLevel1 FocusedShotLevel1",
            ],
            [
              "Archer",
              "Tier6ArtifactArcherBow MountainRefugeArcherShoes MountainRefugeArcherShoes Tier6RareArcherArrow",
              "MarkEnemyLevel1 HailOfArrows FocusedShotLevel1 FocusedShotLevel1",
            ],
            [
              "Priest",
              "SetOfTheFrozenPriestTalisman Tier6UncommonPriestCloak Tier6RarePriestRing MountainRefugePriestTorso",
              "Prayer FlashHealLevel2 FlashHealLevel2 FlashHealLevel2",
            ],
            [
              "Priest",
              "Tier6UncommonPriestRing Tier6UncommonPriestCloak Tier6RarePriestRing MountainRefugePriestTorso",
              "Prayer FlashHealLevel2 FlashHealLevel2 FlashHealLevel2",
            ],
            [
              "Priest",
              "Tier6UncommonPriestRing Tier6UncommonPriestCloak Tier6RarePriestRing MountainRefugePriestTorso",
              "Prayer FlashHealLevel2 FlashHealLevel2 RejuvenationLevel2",
            ],
            [
              "Mage",
              "Tier6RareMageHelmet Tier6RareMageHelmet Tier6UncommonMagePotion Tier6UncommonMagePotion",
              "FireballActiveLevel2 Ignite Ignite InnerCombustion",
            ],
            [
              "Mage",
              "Tier6RareMageHelmet Tier6RareMageHelmet Tier6UncommonMagePotion Tier6UncommonMagePotion",
              "FireballActiveLevel2 Ignite Ignite InnerCombustion",
            ],
          ),
          wins: [
            [95, 11, 10],
            [100, 12, 14],
            [110, 13, 19],
          ],
          enchants: {
            SkillbookBulwark: "EnchantmentBlessing",
            SkillbookFocusedShotLevel1: "EnchantmentImpact",
            SkillbookHailOfArrows: "EnchantmentImpact",
            SkillbookMightyBlowLevel2: "EnchantmentImpact",
            SkillbookFlashHealLevel2: "EnchantmentQuckness",
            SkillbookFireballActiveLevel2: "EnchantmentImpact",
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
              "Bulwark SavingThrow ChallengingCry ShieldBlockLevel3",
            ],
            [
              "Warrior",
              "ForgottenSanctuaryWarriorSword Tier11ArtifactWarriorItem1 Tier11ArtifactWarriorItem1 Tier11RareWarriorItem2",
              "MightyBlowLevel3 MightyBlowLevel3 AttackAOEPassive AttackAOEPassive",
            ],
            [
              "Warrior",
              "Tier11ArtifactWarriorItem3 Tier10ArtifactWarriorItem1 Tier12UncommonWarriorItem1 Tier11RareWarriorItem2",
              "MightyBlowLevel3 MightyBlowLevel3 AttackAOEPassive AttackAOEPassive",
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
              "Prayer Prayer HealAOEActiveLevel3 FlashHealLevel3",
            ],
            [
              "Priest",
              "Tier11RarePriestItem1 Tier11RarePriestItem2 Tier11UncommonPriestItem3 Tier11UncommonPriestItem3",
              "Prayer Prayer HealAOEActiveLevel3 FlashHealLevel3",
            ],
            [
              "Priest",
              "Tier11RarePriestItem1 Tier11RarePriestItem2 AntiSporeCollar Tier11UncommonPriestItem3",
              "Prayer Prayer HealAOEActiveLevel3 FlashHealLevel3",
            ],
            [
              "Mage",
              "Tier11ArtifactMageItem3 Tier11RareMageItem2Bonus Tier10ArtifactMageItem1 Tier9ArtifactMageItem1",
              "FireballActiveLevel2 InnerCombustion ArcaneBombardmentLevel2 ArcaneBarrage",
            ],
            [
              "Mage",
              "Tier11ArtifactMageItem3 Tier11RareMageItem2Bonus Tier10ArtifactMageItem1 Tier9MageSetItem",
              "FireballActiveLevel2 InnerCombustion ArcaneBombardmentLevel2 ArcaneBarrage",
            ],
          ),
          wins: [
            [90, 22, 0],
            [100, 24, 6],
            [110, 26, 16],
          ],
          enchants: {
            SkillbookBulwark: "EnchantmentBlessing",
            SkillbookHailOfArrows: "EnchantmentImpact",
            SkillbookAttackAOEPassive: "EnchantmentImpact",
            SkillbookShieldBlockLevel3: "EnchantmentQuckness",
            SkillbookMightyBlowLevel3: "EnchantmentImpact",
            SkillbookFlashHealLevel3: "EnchantmentQuckness",
            SkillbookFireballActiveLevel2: "EnchantmentImpact",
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
              "ChallengingCry SavingThrow Disarm WarCryLevel3",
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
              "Prayer FlashHealLevel3 FlashHealLevel3 FlashHealLevel3",
            ],
            [
              "Priest",
              "Tier14UncommonPriestItem5 Tier8UncommonPriestGem Tier14RarePriestItem1 Tier13UncommonWarriorHelmetEyepatchBlack",
              "Prayer FlashHealLevel3 FlashHealLevel3 FlashHealLevel3",
            ],
            [
              "Priest",
              "Tier14UncommonPriestItem5 Tier12ItemSetPriest Tier14RarePriestItem1 Tier13UncommonWarriorHelmetEyepatchBlack",
              "Prayer FlashHealLevel3 FlashHealLevel3 FlashHealLevel3",
            ],
            [
              "Mage",
              "Tier13ArtifactMageItem2 Tier14ArtifactMageIceShield Tier13ArtifactMageItem1 Tier9ArtifactMageItem1",
              "FireballActiveLevel2 InnerCombustion ArcaneBombardmentLevel2 ArcaneBarrage",
            ],
            [
              "Mage",
              "Tier9MageSetItem Tier11MageSetItem1 Tier11MageSetItem2 Tier12ItemSetMage",
              "FireballActiveLevel2 InnerCombustion ArcaneBombardmentLevel2 ArcaneBarrage",
            ],
          ),
          wins: [
            [230, 85, 0],
            [250, 90, 12],
            [280, 100, 20],
          ],
          enchants: {
            SkillbookHailOfArrows: "EnchantmentImpact",
            SkillbookAttackAOEPassive: "EnchantmentImpact",
            SkillbookFlashHealLevel3: "EnchantmentQuckness",
            SkillbookFireballActiveLevel2: "EnchantmentImpact",
          },
        },
      ],
    },
  },
  BanditCastle3: {
    setup: "shield",
    bosses: {
      raid_banditCrown: [
        {
          roster: party(
            [
              "Warrior",
              "Tier13UncommonWarriorItem3 Tier13UncommonWarriorItem3 Tier12ArtifactWarriorItem3 Tier11ArtifactWarriorItem5",
              "Bulwark Bulwark ChallengingCry SavingThrow",
            ],
            [
              "Warrior",
              "ForgottenSanctuaryWarriorSword Tier11ArtifactWarriorItem1 Tier11ArtifactWarriorItem1 Tier11RareWarriorItem2",
              "MightyBlowLevel3 MightyBlowLevel3 AttackAOEPassive AttackAOEPassive",
            ],
            [
              "Warrior",
              "Tier11ArtifactWarriorItem3 Tier10ArtifactWarriorItem1 Tier12UncommonWarriorItem1 Tier11RareWarriorItem2",
              "MightyBlowLevel3 MightyBlowLevel3 AttackAOEPassive AttackAOEPassive",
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
              "Prayer Prayer HealAOEActiveLevel3 FlashHealLevel3",
            ],
            [
              "Priest",
              "Tier11RarePriestItem1 Tier12RarePriestItem2 Tier11UncommonPriestItem3 Tier13UncommonWarriorHelmetEyepatchBrown",
              "Prayer Prayer HealAOEActiveLevel3 FlashHealLevel3",
            ],
            [
              "Priest",
              "Tier13UncommonPriestItem1 Tier12RarePriestItem2 Tier11UncommonPriestItem3 Tier13UncommonWarriorHelmetEyepatchBrown",
              "Prayer Prayer HealAOEActiveLevel3 FlashHealLevel3",
            ],
            [
              "Mage",
              "Tier11ArtifactMageItem3 Tier11RareMageItem2Bonus Tier10ArtifactMageItem1 Tier9ArtifactMageItem1",
              "FireballActiveLevel2 InnerCombustion ArcaneBombardmentLevel2 ArcaneBarrage",
            ],
            [
              "Mage",
              "Tier11ArtifactMageItem3 Tier11RareMageItem2Bonus Tier10ArtifactMageItem1 Tier9MageSetItem",
              "FireballActiveLevel2 InnerCombustion ArcaneBombardmentLevel2 ArcaneBarrage",
            ],
          ),
          wins: [
            [200, 70, 7],
            [230, 80, 11],
            [250, 90, 36, 40],
          ],
          enchants: {
            SkillbookBulwark: "EnchantmentBlessing",
            SkillbookCalmingShot: "EnchantmentQuckness",
            SkillbookAttackAOEPassive: "EnchantmentImpact",
            SkillbookMightyBlowLevel3: "EnchantmentImpact",
            SkillbookFlashHealLevel3: "EnchantmentQuckness",
            SkillbookFireballActiveLevel2: "EnchantmentImpact",
          },
        },
      ],
    },
  },
  TheManlyRaid: {
    setup: "shield",
    bosses: {
      raid_viking_boss: [
        {
          roster: party(
            [
              "Warrior",
              "Tier14ArtifactWarriorTaintedTriskull Tier13ArtifactWarriorItem4 Tier13ArtifactWarriorItem4 Tier9WarriorSetItem1",
              "ChallengingCry Disarm WarCryLevel3",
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
              "Tier14ArtifactArcherFishHunter Tier14ArtifactArcherFishHunter Tier14ArtifactArcherSkullplate Tier14ArtifactArcherTriskull",
              "HailOfArrows MarkEnemyLevel1 MultishotPassive Adrenaline",
            ],
            [
              "Archer",
              "Tier14ArtifactArcherFishHunter Tier14ArtifactArcherFishHunter Tier14ArtifactArcherSkullplate Tier14ArtifactArcherTriskull",
              "HailOfArrows MultishotPassive Adrenaline Adrenaline",
            ],
            [
              "Priest",
              "Tier14UncommonPriestItem5 Tier14UncommonPriestItem5 Tier8UncommonPriestGem Tier14ArtifactPriestMonocle",
              "HealAOEActiveLevel3 FlashHealLevel3 FlashHealLevel3 HealAOEActiveLevel3",
            ],
            [
              "Priest",
              "Tier14UncommonPriestItem5 Tier14UncommonPriestItem5 Tier8UncommonPriestGem Tier14ArtifactPriestMonocle",
              "HealAOEActiveLevel3 FlashHealLevel3 FlashHealLevel3 HealAOEActiveLevel3",
            ],
            [
              "Priest",
              "Tier12ItemSetPriest Tier14UncommonPriestItem5 Tier8UncommonPriestGem Tier14ArtifactPriestMonocle",
              "HealAOEActiveLevel3 FlashHealLevel3 FlashHealLevel3 HealAOEActiveLevel3",
            ],
            [
              "Mage",
              "Tier13ArtifactMageItem2 Tier14ArtifactMageIceShield Tier13ArtifactMageItem1 Tier9ArtifactMageItem1",
              "FireballActiveLevel2 InnerCombustion ArcaneBombardmentLevel2 ArcaneBarrage",
            ],
            [
              "Mage",
              "Tier12ItemSetMage Tier11MageSetItem2 Tier11MageSetItem1 Tier9MageSetItem",
              "FireballActiveLevel2 InnerCombustion ArcaneBombardmentLevel2 ArcaneBarrage",
            ],
          ),
          wins: [
            [350, 175, 1],
            [375, 190, 13],
            [400, 200, 35, 40],
          ],
          enchants: {
            SkillbookHailOfArrows: "EnchantmentImpact",
            SkillbookAttackAOEPassive: "EnchantmentImpact",
            SkillbookFlashHealLevel3: "EnchantmentQuckness",
            SkillbookFireballActiveLevel2: "EnchantmentImpact",
          },
        },
      ],
    },
  },
  TheManlyRaid2: {
    setup: "shield",
    bosses: {
      raid_woodLog: [
        {
          roster: party(
            [
              "Warrior",
              "Tier14ArtifactWarriorTaintedTriskull Tier13ArtifactWarriorItem4 Tier13ArtifactWarriorItem4 Tier9WarriorSetItem1",
              "ChallengingCry Disarm WarCryLevel3",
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
              "Tier14ArtifactArcherFishHunter Tier14ArtifactArcherFishHunter Tier14ArtifactArcherSkullplate Tier14ArtifactArcherTriskull",
              "HailOfArrows MarkEnemyLevel1 MultishotPassive Adrenaline",
            ],
            [
              "Archer",
              "Tier14ArtifactArcherFishHunter Tier14ArtifactArcherFishHunter Tier14ArtifactArcherSkullplate Tier14ArtifactArcherTriskull",
              "HailOfArrows MultishotPassive Adrenaline Adrenaline",
            ],
            [
              "Priest",
              "Tier14UncommonPriestItem5 Tier14UncommonPriestItem5 Tier8UncommonPriestGem Tier14ArtifactPriestMonocle",
              "HealAOEActiveLevel3 FlashHealLevel3 FlashHealLevel3 HealAOEActiveLevel3",
            ],
            [
              "Priest",
              "Tier14UncommonPriestItem5 Tier14UncommonPriestItem5 Tier8UncommonPriestGem Tier14ArtifactPriestMonocle",
              "HealAOEActiveLevel3 FlashHealLevel3 FlashHealLevel3 HealAOEActiveLevel3",
            ],
            [
              "Priest",
              "Tier12ItemSetPriest Tier14UncommonPriestItem5 Tier8UncommonPriestGem Tier14ArtifactPriestMonocle",
              "HealAOEActiveLevel3 FlashHealLevel3 FlashHealLevel3 HealAOEActiveLevel3",
            ],
            [
              "Mage",
              "Tier13ArtifactMageItem2 Tier14ArtifactMageIceShield Tier13ArtifactMageItem1 Tier9ArtifactMageItem1",
              "FireballActiveLevel2 InnerCombustion ArcaneBombardmentLevel2 ArcaneBarrage",
            ],
            [
              "Mage",
              "Tier12ItemSetMage Tier11MageSetItem2 Tier11MageSetItem1 Tier9MageSetItem",
              "FireballActiveLevel2 InnerCombustion ArcaneBombardmentLevel2 ArcaneBarrage",
            ],
          ),
          wins: [
            [500, 250, 29, 40],
            [550, 275, 38, 40],
            [600, 300, 40, 40],
          ],
          enchants: {
            SkillbookHailOfArrows: "EnchantmentImpact",
            SkillbookAttackAOEPassive: "EnchantmentImpact",
            SkillbookFlashHealLevel3: "EnchantmentQuckness",
            SkillbookFireballActiveLevel2: "EnchantmentImpact",
          },
        },
      ],
    },
  },
};
