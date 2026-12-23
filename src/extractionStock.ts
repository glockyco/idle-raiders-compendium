import { check, worn, type Party, type Stock } from "./rules.ts";
import type { Plan } from "./io.ts";
import type { GoalList } from "./goalList.ts";
import type { PlannedCost } from "./goalPlanning.ts";

export type BagEstimate = { bag: number; spare: number; reason: string };
type Stack = { bag: number; plain: number; worn: number; loadout: number };
export type ExtractionStock = Record<string, Stack>;
type Snapshot = { equipmentItems: string[]; skillItems: string[] };
type InventoryItem = {
  name: string;
  count: number;
  ench?: unknown[];
  enh?: unknown[];
};

// Keep only counts. The Runesmith checks every saved set and individual
// snapshot by item name, including those without a raid assignment.
export function readExtractionStock(
  inventory: InventoryItem[],
  party: Party,
  meta: { snapshots?: Snapshot[]; equipmentSets?: { snapshots: Snapshot[] }[] },
): ExtractionStock | undefined {
  const rows: ExtractionStock = Object.create(null);
  for (const item of inventory) {
    if (!item.count) continue;
    const row = (rows[item.name] ??= { bag: 0, plain: 0, worn: 0, loadout: 0 });
    row.bag += item.count;
    if (!item.ench?.length && !item.enh?.length)
      row.plain = Math.max(row.plain, item.count);
  }
  // Only credit a worn book if it can fill an unenchanted slot.
  for (const a of party.roster) {
    for (const id of a.gear) if (rows[id]) rows[id].worn++;
    a.skills.forEach((id, i) => {
      if (rows[id] && !a.variants[i].enchants.length) rows[id].worn++;
    });
  }
  if (!Array.isArray(meta.snapshots) || !Array.isArray(meta.equipmentSets))
    return;
  for (const set of [
    ...meta.equipmentSets,
    ...meta.snapshots.map((s) => ({ snapshots: [s] })),
  ]) {
    if (!Array.isArray(set?.snapshots)) return;
    const counts = new Map<string, number>();
    for (const s of set.snapshots) {
      if (!Array.isArray(s?.equipmentItems) || !Array.isArray(s.skillItems))
        return;
      for (const id of [...s.equipmentItems, ...s.skillItems])
        if (rows[id]) {
          const n = (counts.get(id) ?? 0) + 1;
          counts.set(id, n);
          rows[id].loadout = Math.max(rows[id].loadout, n);
        }
    }
  }
  return { ...rows };
}

export function validateExtractionStock(stock: Stock) {
  const rows = stock.extractionStock;
  if (rows === undefined) return;
  check(
    rows && typeof rows === "object" && !Array.isArray(rows),
    "Invalid bag",
  );
  for (const [id, r] of Object.entries(rows))
    check(
      r &&
        [r.bag, r.plain, r.worn, r.loadout].every(
          (n) => Number.isSafeInteger(n) && n >= 0,
        ) &&
        r.bag > 0 &&
        r.plain <= r.bag &&
        r.bag + r.worn <= (stock.counts[id] ?? 0),
      "Invalid stack",
    );
}

export function extractionBudget(
  stock: Stock,
  plan: Plan,
  goals: GoalList,
  costs: PlannedCost[],
  keepOne = false,
) {
  const rows = stock.extractionStock;
  if (!rows) return;
  const demand = new Map<string, number>();
  for (const party of [plan.party, ...Object.values(plan.loadouts)]) {
    const counts = new Map<string, number>();
    for (const id of [
      ...worn(party),
      ...Object.values(party.kits).flatMap((k) => k.books),
    ]) {
      const n = (counts.get(id) ?? 0) + 1;
      counts.set(id, n);
      demand.set(id, Math.max(demand.get(id) ?? 0, n));
    }
  }
  return (id: string): BagEstimate => {
    const row = Object.hasOwn(rows, id) ? rows[id] : undefined;
    if (!row) return { bag: 0, spare: 0, reason: "" };
    const goal = goals.active.find(
      (g) =>
        g.id === id &&
        ["Equipment", "Skills", "Items", "Mercenary books"].includes(g.section),
    );
    const target = goal ? (goals.quantities?.[goal.path] ?? 1) : 0;
    const recipe = costs.find((c) => c.item === id)?.total ?? 0;
    const loadout = Math.max(row.loadout, demand.get(id) ?? 0);
    // One stack only. Do not rely on enchanted bag copies to fill a plain slot.
    const reserve = Math.max(0, loadout - row.worn, target - row.worn) + recipe;
    // Both switches set a floor on the same stack. A reserved copy
    // already satisfies Keep 1, even when it is needed for a goal.
    const spare = Math.max(0, row.plain - Math.max(reserve, Number(keepOne)));
    const reason = [
      !row.plain
        ? "No plain copies"
        : row.plain < row.bag
          ? "Largest plain stack · " + row.plain
          : "",
      keepOne && !reserve && row.plain ? "Keeping 1" : "",
      loadout > row.worn
        ? (row.loadout === loadout ? "Saved loadout" : "Planner") +
          " needs " +
          (loadout - row.worn)
        : "",
      target > row.worn ? "Goal needs " + (target - row.worn) : "",
      recipe ? "Crafting needs " + recipe : "",
    ]
      .filter(Boolean)
      .join(" · ");
    return { bag: row.bag, spare, reason };
  };
}
