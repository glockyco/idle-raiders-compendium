import { data } from "../src/rules.ts";

export function fixture() {
  return {
    s_version: data.format,
    s_ruleset: "adventures",
    s_gameVersion: data.version,
    s_gold: 10,
    s_unlockedEquipmentSlots: 2,
    s_raiderLevel: 50,
    s_subsystems: {
      party: ["Warrior"],
      equipment: [["AncientSword"]],
      learnedSkills: [],
      clickerEquipment: ["LeatherArmor"],
      inventory: [{ name: "LordSword", count: 1 }],
      buildings: {},
      permUpgrades: JSON.stringify({ s_points: 1, s_unlockedUpgrades: [] }),
      aiUpgrades: { s_maxActiveUpgrades: 3, s_upgrades: {} },
      meta: {
        crafting: { unlockedEquipmentStatImprovements: 3 },
        mercenaries: { maximumAllowedMercenaries: 1, mercs: {} },
      },
    },
  };
}
