const extraRequirements: Record<string, string> = {
  PermanentUpgradeItem12: "Reach farm level 100.",
  PermanentUpgradeItem22: "Reach farm level 10 and raid tier 4.",
  PermanentUpgradeItem23: "Build the Town Hall.",
  PermanentUpgradeItem24: "Build the Town Hall.",
  PermanentUpgradeItem25: "Buy Offertory at the Red Church.",
  PermanentUpgradeItem26: "Buy Blessed Offerings at the Red Church.",
  PermanentUpgradeItem28: "Build the Mercenary Guild.",
  PermanentUpgradeItem29: "Build the Mercenary Guild.",
};
export const shopMaterials = new Set([
  "VariousMetals",
  "Obsidian",
  "MagicDust",
  "MysteryStone",
]);
export function merchantRequirement(id: string) {
  if (id.startsWith("PermanentUpgradeItem")) return extraRequirements[id];
  if (id.startsWith("BuildingPlan")) return "Until you unlock the building.";
  if (id === "MercenaryContractPadreOrso")
    return "He offers this after you unlock the Mercenary Guild, until you recruit Padre Orso.";
  if (shopMaterials.has(id)) return "Build the Runesmith’s shop.";
}
export function stockHint(trader: string, id: string) {
  if (trader === "Market")
    return id === "ScrollOfHealing"
      ? "Every 45 minutes, there's a 1 in 9 chance for this item and a 15% chance for an extra scroll."
      : "Every 45 minutes, there's a 1 in 9 chance that the Market gets this item.";
  const condition = merchantRequirement(id);
  if (id.startsWith("PermanentUpgradeItem"))
    return [
      "Clear Gardens of Eternity to unlock resets.",
      condition,
      "The Merchant offers this scroll until you discover the upgrade.",
    ]
      .filter(Boolean)
      .join(" ");
  return condition ?? "Random offer on each visit.";
}
