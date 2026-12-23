import extracted from "./fightOrder.json" with { type: "json" };
import { raids, type Raid } from "./rules.ts";

// Display order comes from the raid picker. Save assignments use original group indices.
const order: Record<string, number[]> = extracted.groups;
// Preserve the game's picker order within a tier. Never reorder save data.
const byId = new Map(raids.map((raid) => [raid.id, raid]));
export const orderedRaids: readonly Raid[] = extracted.raidOrder
  .map((id) => byId.get(id)!)
  .sort((a, b) => a.tier - b.tier);

export function fightGroups(raid: Raid) {
  return order[raid.id].map((i) => raid.groups[i]);
}
export function bossTypes(raid: Raid) {
  const bosses = new Set(
    raid.spawns.filter((s) => s.kind === "boss").map((s) => s.type),
  );
  return [...new Set(fightGroups(raid).flat())].filter((t) => bosses.has(t));
}
export function encounterTypes(raid: Raid) {
  return [
    ...new Set([
      ...raid.spawns.filter((s) => s.kind !== "boss").map((s) => s.type),
      ...bossTypes(raid),
    ]),
  ];
}
