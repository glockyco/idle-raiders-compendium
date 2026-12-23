// Inputs are the extracted raid list, initialized boss definitions and
// supplemental port fields from this archive. Keep chain and loot tiers separate.
import { raidTiers } from "../progression/raids.js";
export function lootIndex(raids, defs, ports) {
  const byMap = new Map(defs.map((v) => [v.map, v.bosses]));
  const byPort = new Map(ports.map((v) => [v.id, v]));
  const rows = raids.map((v) => {
    const port = byPort.get(v.id);
    const chainTier = v.tier ?? null,
      lootTier = port?.tier ?? chainTier;
    if (!Number.isSafeInteger(lootTier) || !byMap.has(v.map))
      throw Error("Missing loot definition " + v.id);
    if (port && !["mainLine", "item"].includes(port.mode))
      throw Error("Unreviewed port " + v.id);
    return {
      id: v.id,
      map: v.map,
      chainTier,
      lootTier,
      after: port?.after ?? null,
      bosses: [...new Set(byMap.get(v.map))],
      eligible: v.id !== "HalloweenSpecial",
    };
  });
  return rows;
}
export function raidLoot(rows, finished, killed) {
  const chain = rows
    .filter((v) => v.chainTier !== null)
    .map((v) => ({ id: v.id, tier: v.chainTier }));
  const { tier, needed } = raidTiers(chain, finished);
  const ids = new Set(killed);
  const eligible = rows.filter((v) => v.eligible && v.lootTier === tier);
  const contributing = eligible.filter((v) => v.bosses.some((k) => ids.has(k)));
  return {
    tier,
    needed,
    loot: contributing.length ? tier : Math.max(1, tier - 1),
    contributing: contributing.map((v) => v.id),
    candidates: eligible.map((v) => v.id),
  };
}
