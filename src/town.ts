import { fmt, rankBonus, upgrades, type Upgrade } from "./rules.ts";
export const upgradePages: Record<string, string> = {
  inn: "Inn",
  forge: "WeaponForge",
  armor: "ArmorForge",
  monument: "WarriorMonument",
  obelisk: "Obelisk",
  well: "Well",
  warrior: "WarriorTent",
  archer: "ArcherTent",
  priest: "PriestTent",
  mage: "MageTent",
};

export function upgradeBonus(id: Upgrade, n: number) {
  const amount = (rankBonus(id, n) || 0) * (upgrades[id][2] ? 100 : 1);
  return (amount > 0 ? "+" : "") + fmt(amount) + (upgrades[id][2] ? "%" : "");
}
export function placementGold(placed: number) {
  return Math.floor(800 + 700 * placed ** 1.35);
}
