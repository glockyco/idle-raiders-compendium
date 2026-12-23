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
    return "Unlock the Mercenary Guild first. The contract stops appearing once you recruit Padre Orso.";
  if (shopMaterials.has(id)) return "Build the Runesmith’s shop.";
}
export function stockHint(trader: string, id: string) {
  if (trader === "Market")
    return id === "ScrollOfHealing"
      ? "1 in 9 chance per shipment, plus a separate 15% chance for another scroll."
      : "Each shipment has a 1 in 9 chance to include this item.";
  const condition = merchantRequirement(id);
  if (id.startsWith("PermanentUpgradeItem"))
    return [
      "Clear Gardens of Eternity to unlock resets.",
      condition,
      "The Merchant can then offer this scroll until you discover the upgrade.",
    ]
      .filter(Boolean)
      .join(" ");
  return condition ?? "Random offer on each visit.";
}
