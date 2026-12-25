import lz from "lz-string";
import { data } from "../../src/rules.ts";

// What the invented game would export.
export const save = () => ({
  s_version: data.format,
  s_ruleset: "adventures",
  s_gameVersion: data.version,
  s_gold: 1234,
  s_unlockedEquipmentSlots: 2,
  s_raiderLevel: 12,
  s_subsystems: {
    party: ["Warrior", "Priest"],
    equipment: [
      ["MossBlade", "MillersCharm"],
      ["LanternStaff", null],
    ],
    learnedSkills: [
      [{ book: "SkillbookThornGuard" }],
      [{ book: "SkillbookSootheRain" }],
    ],
    clickerEquipment: [],
    inventory: [
      { name: "ReedBow", count: 2 },
      { name: "ReedBundle", count: 40 },
    ],
    buildings: {},
    permUpgrades: JSON.stringify({
      s_points: 7,
      s_earnedPoints: 90,
      s_unlockedUpgrades: [],
    }),
    aiUpgrades: { s_maxActiveUpgrades: 1, s_upgrades: {} as object },
    meta: {
      crafting: { unlockedEquipmentStatImprovements: 1 },
      mercenaries: {
        maximumAllowedMercenaries: 1,
        mercs: { Tinker: { locked: false, currentlyActive: true } } as object,
      },
      equipmentSets: [] as object[],
      loadouts: undefined as object | undefined,
    },
  },
});
export const exported = (s: object) =>
  Buffer.from(lz.compressToUint8Array(JSON.stringify(s))).toString("base64");
