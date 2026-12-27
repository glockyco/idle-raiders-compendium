export const firstRaidGuide = "Unlock your first raid (Crypt)";
export const groups: Record<string, string> = {
  Raids: "raid",
  Enemies: "shield",
  Farms: "farm",
  Loot: "coin",
  Traders: "coin",
  Equipment: "sword",
  Sets: "gear",
  Skills: "skills",
  Items: "ring",
  Recipes: "smith",
  Quests: "book",
  Classes: "party",
  Mercenaries: "merc",
  "Mercenary books": "book",
  Buildings: "inn",
  Guild: "tent",
  "Raider Upgrades": "research",
  Mechanics: "wair",
};
export function directory(s: string) {
  return s === "Raider Upgrades"
    ? "/automation/"
    : "/" + s.toLowerCase().replaceAll(" ", "-") + "/";
}

export const directoryAliases: Record<string, string[]> = {
  Enemies: [
    "boss",
    "bosses",
    "raid bosses",
    "mobs",
    "boss abilities",
    "enemy abilities",
  ],
  Farms: [
    "compare farms",
    "farm comparison",
    "farming gold",
    "gold farming",
    "xp farming",
    "farm maps",
  ],
  Raids: [
    "raids by tier",
    "raid order",
    "boss order",
    "next boss",
    "which raid next",
  ],
  Equipment: [
    "gear",
    "compare gear",
    "compare equipment",
    "gear comparison",
    "equipment comparison",
    "compare armor",
  ],
  Recipes: ["crafting", "craft", "crafting materials", "crafting ingredients"],
  Mercenaries: [
    "mercenary",
    "mercs",
    "unlock mercenaries",
    "hire mercenaries",
    "recruit mercenaries",
    "mercenary unlocks",
  ],
  Mechanics: ["guide", "guides", "quick reference", "progression guides"],
  Loot: ["loot tables", "drops by tier"],
  Sets: ["gear sets", "equipment sets", "set bonuses"],
  Skills: [
    "skill",
    "skillbook",
    "skillbooks",
    "raider skills",
    "raider skillbooks",
    "skillbook levels",
    "skill levels",
    "skill book levels",
  ],
  "Mercenary books": ["merc skills", "mercenary skills", "merc books"],
  Guild: ["guild research", "mercenary guild research"],
};
