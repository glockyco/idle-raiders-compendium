import { bagRouter } from "./bag-routing.ts";
import { bookKey, check, items, type Party } from "./rules.ts";

export type BookOrder = {
  equipped: string[];
  stacks: string[];
  inBag?: string[];
};
export function equipmentOrder(p: Party) {
  return p.roster.flatMap((a) => [
    ...a.gear.filter(Boolean),
    ...a.skills.map((id, i) => bookKey(id, a.variants[i].enchants)),
  ]);
}
// The Armory returns gear and then books for each actor before matching
// variants. Route only newly created stacks through the saved bag settings.
// Keep only relative book order and the roster it describes in a backup.
export function readBookOrder(
  d: any,
  party: Party,
  keyFor: (v: any) => string,
): BookOrder | undefined {
  const slots = new Map<number, string>(),
    seen = new Set<string>();
  for (const v of d.inventory) {
    if (!Number.isSafeInteger(v.slot) || v.slot < 0 || slots.has(v.slot))
      return;
    const key = items[v.name]?.kind === "Skills" ? keyFor(v) : v.name;
    if (seen.has(key)) return;
    slots.set(v.slot, key);
    seen.add(key);
  }
  const equipped = equipmentOrder(party);
  const route = bagRouter(d.meta.bagSettings, slots);
  if (!route) return;
  const inBag = [...seen].filter((k) => k.includes("/"));
  for (const key of equipped) {
    if (seen.has(key)) continue;
    const free = route(key);
    if (free === undefined) return;
    slots.set(free, key);
    seen.add(key);
  }
  return {
    equipped,
    inBag,
    stacks: [...slots]
      .sort(([a], [b]) => a - b)
      .map(([, k]) => k)
      .filter((k) => k.includes("/")),
  };
}
export function restoreBookOrder(
  value: BookOrder,
  counts: Record<string, number>,
) {
  check(
    value &&
      Array.isArray(value.equipped) &&
      value.equipped.length <= 80 &&
      value.equipped.every(
        (k) =>
          typeof k === "string" &&
          (Object.hasOwn(items, k) || Object.hasOwn(counts, k)),
      ) &&
      Array.isArray(value.stacks) &&
      new Set(value.stacks).size === value.stacks.length &&
      value.stacks.every(
        (k) =>
          typeof k === "string" && k.includes("/") && Object.hasOwn(counts, k),
      ),
    "Invalid book stack order",
  );
  if (value.inBag !== undefined)
    check(
      Array.isArray(value.inBag) &&
        value.inBag.length <= value.stacks.length &&
        value.inBag.every((k) => value.stacks.includes(k)),
      "Invalid inventory book order",
    );
  return { equipped: value.equipped, stacks: value.stacks, inBag: value.inBag };
}

// Edits can change where returned stacks land. Only rely on the relative
// order of books that stayed in inventory and were never equipped.
export function stableOrder(snapshot: BookOrder | undefined, current: Party) {
  if (!snapshot) return;
  const now = equipmentOrder(current);
  if (JSON.stringify(snapshot.equipped) === JSON.stringify(now))
    return snapshot.stacks;
  const touched = new Set([...snapshot.equipped, ...now]);
  return snapshot.stacks.filter(
    (k) => snapshot.inBag?.includes(k) && !touched.has(k),
  );
}
