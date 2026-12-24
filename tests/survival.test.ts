import test from "node:test";
import assert from "node:assert/strict";
import { fillRoster, fresh, stats } from "../src/rules.ts";
import { survives } from "../src/survival.ts";

test("A boss hit costs as much HP as in the game", () => {
  const gear = [
    [
      "Warrior",
      [
        "BurningCaveWarriorShield",
        "BurningCaveWarriorShield",
        "BurningCaveWarriorArmor",
        "BurningCaveWarriorArmor",
      ],
    ],
    [
      "Warrior",
      [
        "SetOfTheSealerWarrior2hAxe",
        "BurningCaveWarriorHatchet",
        "Tier2WarriorCloak",
        "BurningCaveWarriorShield",
      ],
    ],
    [
      "Warrior",
      [
        "BurningCaveWarriorHatchet",
        "BurningCaveWarriorHatchet",
        "BurningCaveWarriorHatchet",
        "BurningCaveWarriorHatchet",
      ],
    ],
    [
      "Archer",
      [
        "SetOfTheSealerArcherBow",
        "SetOfTheSealerArcherBowString",
        "BurningCaveArcherBow",
        "BurningCaveArcherRing",
      ],
    ],
    [
      "Archer",
      [
        "BurningCaveArcherBow",
        "BurningCaveArcherBow",
        "BurningCaveArcherHelmet",
        "BurningCaveArcherTorso",
      ],
    ],
    [
      "Priest",
      [
        "BurningCavePriestStaff",
        "BurningCavePriestStaff",
        "BurningCavePriestTorso",
        "BurningCavePriestTorso",
      ],
    ],
    [
      "Priest",
      [
        "BurningCavePriestStaff",
        "BurningCavePriestStaff",
        "BurningCavePriestTorso",
        "SetOfTheSealerPriestStaff",
      ],
    ],
    [
      "Priest",
      [
        "BurningCavePriestStaff",
        "BurningCavePriestStaff",
        "BurningCavePriestCloak",
        "RingOfTheDevout",
      ],
    ],
    [
      "Mage",
      [
        "Tier2MageHelmet",
        "BurningCaveMageStaff",
        "Tier3RareMageTorso",
        "SetOfTheSealerMageRing",
      ],
    ],
    [
      "Mage",
      [
        "BurningCaveMageStaff",
        "BurningCaveMageStaff",
        "BurningCaveMageRing",
        "BurningCaveMageCloak1",
      ],
    ],
  ] as [string, string[]][];
  const party = { ...fresh(), level: 52, armor: 10 };
  const [blank] = fillRoster([]);
  party.roster = gear.map(([role, gear]) => ({ ...blank, role, gear }));
  const lost = (raider: number, hit: number) => {
    const s = stats(party, party.roster[raider]);
    return Number((s.MAX_HP - survives(s, hit)).toFixed(1));
  };
  // Hits of the Werewolf Boss and Ox 3, recorded in the game with this party.
  assert.equal(lost(0, 11000), 8488);
  assert.equal(lost(9, 11000), 9405);
  assert.equal(lost(0, 1000), 771.6);
  assert.equal(lost(2, 1000), 696.4);
});
