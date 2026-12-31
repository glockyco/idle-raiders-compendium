import {
  centuryParties,
  type RaidParty,
  type Roster,
} from "./centuryParties.ts";
import { partyResults } from "./partyResults.ts";
import { testSetups, type TestSetup, upgradesFor } from "./testSetups.ts";

// Every fight test behind the raid pages. The test plays each one often enough
// for its win rate and writes partyResults.ts.
export type PartyTest = {
  key: string;
  raid: string;
  // The test ends when everyone in this boss's fight is dead.
  boss: string;
  level: number;
  wair: number;
  roster: Roster;
  enchants: Record<string, string>;
  setup: TestSetup;
  upgrades: string[];
  mercenaries: string[];
  expertise: number;
};

const partyKey = (
  raid: string,
  boss: string,
  name: string | undefined,
  level: number,
  wair: number,
  helped = false,
) =>
  [
    raid,
    boss,
    ...(name ? [name] : []),
    `L${level} W${wair}${helped ? " with mercenaries" : ""}`,
  ].join("/");

function raidParty(raid: string, boss: string, index = 0) {
  const { setup, bosses } = centuryParties[raid];
  const party = bosses[boss][index];
  return { raid, boss, setup, ...party };
}
type Tested = Omit<ReturnType<typeof raidParty>, "levels" | "helped">;
function partyTest(
  key: string,
  { raid, boss, setup, roster, enchants = {}, without }: Tested,
  level: number,
  wair: number,
  mercenaries: string[] = [],
  expertise = 0,
): PartyTest {
  return {
    key,
    raid,
    boss,
    level,
    wair,
    roster,
    enchants,
    setup: testSetups[setup],
    upgrades: upgradesFor(setup, roster, without),
    mercenaries,
    expertise,
  };
}

// Other gear or skills for some raiders, counted from the top.
type Change = { gear?: string; skills?: string };
const change = <T extends { roster: Roster }>(
  party: T,
  changes: Record<number, Change>,
): T => ({
  ...party,
  roster: party.roster.map(([role, gear, skills], i) => [
    role,
    changes[i]?.gear?.split(" ") ?? gear,
    changes[i]?.skills?.split(" ").map((id) => "Skillbook" + id) ?? skills,
  ]),
});
const dragonling = raidParty("GardensOfEternity", "dragonling");
const orcs = raidParty("BanishedWarriors", "banishedOrc1");
const cow = raidParty("BanishedWarriors", "banishedCow");
const pharao = raidParty("TombOfThePharao", "pharao");
const smallPenguins = raidParty("Penguin1", "raid_penguinBaby");
const penguinM = raidParty("Penguin1", "raid_penguinM");
const vikings = raidParty("TheManlyRaid", "raid_viking_boss");
const golem = raidParty("MountainRefuge", "metalElemental");
const devils = raidParty("BurningCave", "minor_devil");
const lavarock = raidParty("BurningCave", "lavarock");
const icyWitch = raidParty("icy_caverns_r1", "blue_witch_copy1");
const coastPriests = centuryParties.FrozenCoast.bosses.ox3[0].roster;
const sameBooks = (i: number) => ({
  skills: coastPriests[i][2].map((id) => id.replace("Skillbook", "")).join(" "),
});
const fourMeatShields = Array(4).fill("Tier9ArtifactWarriorItem5").join(" ");
const cleaves =
  "AttackAOEPassive AttackAOEPassive AttackAOEPassive AttackAOEPassive";
const noSeal = {
  5: {
    gear: "HumblePriestStaff BurningCavePriestStaff BurningCavePriestTorso BurningCavePriestTorso",
  },
  8: {
    gear: "MagicTwig BurningCaveMageStaff BurningCaveMageCloak1 BurningCaveMageCloak1",
  },
};
const hood =
  "BurningCaveArcherRing BurningCaveArcherRing FarmMapGearArcherHood StylishHat";
const golemPriest = (staff: string) => ({
  gear: `${staff} BurningCavePriestStaff Tier5UncommonPriestTorso MountainRefugePriestTorso`,
});

/** Tests behind the tips on the raid pages that name a number of wins. */
const trials = {
  oneQuickShot: partyTest(
    "tips/one Quick Shot",
    change(dragonling, {
      3: { skills: "QuickShot" },
      4: { skills: "QuickShot" },
    }),
    55,
    0,
  ),
  threeQuickShots: partyTest(
    "tips/three Quick Shots",
    change(dragonling, {
      3: { skills: "QuickShot QuickShot QuickShot" },
      4: { skills: "QuickShot QuickShot QuickShot" },
    }),
    55,
    0,
  ),
  secondTank: partyTest(
    "tips/second tank against the Banished Orcs",
    change(orcs, {
      2: {
        gear: fourMeatShields,
        skills: "Bulwark ChallengingCry ShieldBlockLevel3 ShieldBlockLevel3",
      },
    }),
    55,
    11,
  ),
  noGuardianShield: partyTest(
    "tips/no Guardian Shield against the Banished Cow",
    { ...cow, setup: "wisdom" },
    100,
    18,
  ),
  inTheBeam: partyTest(
    "tips/Pharao without Avoid Area of Effect Damage",
    { ...pharao, without: [...(pharao.without ?? []), "AvoidAOEUpgrade"] },
    60,
    7,
  ),
  stunCry: partyTest(
    "tips/Stun Cry at Manly Beards",
    change(vikings, {
      1: { skills: cleaves.replace(/\w+$/, "StunCry") },
      2: { skills: cleaves.replace(/\w+$/, "StunCry") },
    }),
    350,
    175,
  ),
  oneSamuelsAxe: partyTest(
    "tips/one Samuels Axe against the small penguins",
    change(smallPenguins, {
      0: {
        gear: "Tier13ItemSetWarriorBlade Tier13ItemSetWarriorHelmet Tier13ArtifactWarriorItem4 Tier12RareWarriorItem3",
      },
    }),
    230,
    80,
  ),
  noShieldCore: partyTest(
    "tips/no Arcane Shield Core against Penguin M",
    change(penguinM, {
      0: {
        gear: "Tier14ArtifactWarriorTaintedTriskull Tier13ArtifactWarriorItem4 Tier13ArtifactWarriorItem4 Tier13ArtifactWarriorItem4",
      },
    }),
    280,
    100,
  ),
  firstGolems: partyTest(
    "tips/first three golems",
    change(
      { ...golem, boss: "lavaElemental" },
      {
        0: {
          gear: "BurningSeal FrozenCoastWarriorFrozenShield FrozenCoastWarriorFrozenShield MountainRefugeWarriorTorso",
        },
        5: golemPriest("SetOfTheSealerPriestStaff"),
        6: golemPriest("SetOfTheFrozenPriestTalisman"),
        7: golemPriest("Tier5RarePriestStaff"),
      },
    ),
    70,
    0,
  ),
  gotz: partyTest(
    "tips/Götz against the Devils",
    devils,
    50,
    0,
    ["BlackKnight"],
    1,
  ),
  lavrador: partyTest(
    "tips/Lavrador",
    change(
      { ...lavarock, boss: "lavrador" },
      {
        ...noSeal,
        0: {
          gear: "BurningCaveWarriorShield BurningCaveWarriorShield BurningCaveWarriorShield FarmMapGearShield",
        },
        1: { gear: "AncientSword LordSword AncientSword AncientSword" },
        2: { gear: "LordSword AncientSword AncientSword AncientSword" },
        3: { gear: hood },
        4: { gear: hood },
      },
    ),
    55,
    0,
  ),
  fireal: partyTest(
    "tips/Fireal",
    change(
      { ...lavarock, boss: "fireal" },
      {
        ...noSeal,
        1: {
          gear: "AncientSword LordSword AncientSword BurningCaveWarriorArmor",
        },
      },
    ),
    55,
    0,
  ),
  coastPriests: partyTest(
    "tips/Frozen Coast Priests against the Blue Witch",
    change(icyWitch, {
      5: sameBooks(5),
      6: sameBooks(6),
      7: sameBooks(7),
    }),
    65,
    0,
  ),
};

export const partyTests: PartyTest[] = [
  ...Object.entries(centuryParties).flatMap(([raid, { bosses }]) =>
    Object.entries(bosses).flatMap(([boss, parties]) =>
      parties.flatMap(({ name, levels, helped }, index) => {
        const tested = raidParty(raid, boss, index);
        return [
          ...levels.map(([level, wair]) =>
            partyTest(
              partyKey(raid, boss, name, level, wair),
              tested,
              level,
              wair,
            ),
          ),
          ...(helped
            ? [
                partyTest(
                  partyKey(raid, boss, name, helped.level, helped.wair, true),
                  tested,
                  helped.level,
                  helped.wair,
                  helped.mercenaries,
                  helped.expertise,
                ),
              ]
            : []),
        ];
      }),
    ),
  ),
  ...Object.values(trials),
];

function result(key: string) {
  const found = partyResults[key];
  if (!found) throw Error("No test results for " + key);
  return found;
}
/** Wins of a raid page's party at one level. */
export const partyWins = (
  raid: string,
  boss: string,
  { name }: Pick<RaidParty, "name">,
  { level, wair, helped }: { level: number; wair: number; helped?: boolean },
) => result(partyKey(raid, boss, name, level, wair, helped));
export const trialWins = (id: keyof typeof trials) => result(trials[id].key);
