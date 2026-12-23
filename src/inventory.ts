import verified from "./dropRequirements.json" with { type: "json" };
// The save includes ten raiders and sixteen mercenary records.
const maxWearers = 10 + 16;
const limits: Record<string, string | number> = verified;
import type { Stock } from "./rules.ts";

// The game serializes God's Finger separately. These copies still belong to
// the player, but aren't available to equip on raiders or spend on crafting.
export function reservedCopies(stock: Stock, id: string) {
  return stock.reserved.filter((key) => key === id).length;
}

export function ownedCopies(stock: Stock, id: string) {
  return (stock.counts[id] ?? 0) + reservedCopies(stock, id);
}

// A transmog counts once per wearer, even when it fills several body slots.
// The combat check excludes God's Finger and counts uncollected map loot
// separately. The latter is not serialized by the manual export.
export function readDropCopies(
  bag: { name: string; count: number }[],
  worn: string[],
  raiders: unknown[],
  mercenaries: { transmogs?: unknown }[],
) {
  const result: NonNullable<Stock["dropCopies"]> = {};
  const add = (id: string, n: number, appearance = false) => {
    if (!Object.hasOwn(limits, id) || typeof limits[id] !== "number") return;
    const row = (result[id] ??= { physical: 0, looks: 0 });
    if (appearance) row.looks++;
    else row.physical += n;
  };
  for (const { name, count } of bag) add(name, count);
  for (const id of worn) add(id, 1);
  for (const slots of [...raiders, ...mercenaries.map((m) => m.transmogs)]) {
    if (slots == null) continue;
    if (!Array.isArray(slots)) throw Error("Invalid appearance slots");
    for (const id of new Set(slots))
      if (typeof id === "string" && limits[id] === 20) add(id, 1, true);
  }
  return result;
}

export function validateDropCopies(stock: Stock) {
  const rows = stock.dropCopies;
  if (rows === undefined) return;
  if (!rows || typeof rows !== "object" || Array.isArray(rows))
    throw Error("Invalid drop counts");
  for (const [id, row] of Object.entries(rows)) {
    if (
      typeof limits[id] !== "number" ||
      !row ||
      !Number.isSafeInteger(row.physical) ||
      row.physical < 0 ||
      row.physical > (stock.counts[id] ?? 0) ||
      !Number.isSafeInteger(row.looks) ||
      row.looks < 0 ||
      row.looks > (limits[id] === 20 ? maxWearers : 0)
    )
      throw Error("Invalid drop counts");
  }
}
