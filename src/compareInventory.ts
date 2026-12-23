import { ownedCopies } from "./inventory.ts";
import { product } from "./index.ts";
import type { Stock } from "./rules.ts";

export function inventoryChanges(a: Stock, b: Stock, tracked: Set<string>) {
  const totals: { name: string; before: number; after: number }[] = [];
  function add(name: string, before?: number, after?: number) {
    if (before !== undefined && after !== undefined && before !== after)
      totals.push({ name, before, after });
  }
  add("Save level", a.progress?.raiderLevel, b.progress?.raiderLevel);
  add("Gold", a.gold, b.gold);
  add("Wisdom", a.wisdom, b.wisdom);
  add("Unclaimed Artifacts", a.pendingArtifacts, b.pendingArtifacts);
  add("Highest farm", a.progress?.highest, b.progress?.highest);
  add("Equipment slots", a.slots, b.slots);
  const ids = new Set([
    ...Object.keys(a.counts),
    ...Object.keys(b.counts),
    ...a.reserved,
    ...b.reserved,
  ]);
  const items = [];
  for (const id of ids) {
    const page = product(id),
      before = ownedCopies(a, id),
      after = ownedCopies(b, id);
    if (!page || before === after) continue;
    items.push({
      name: page.name,
      before,
      after,
      goal: tracked.has(page.path),
    });
  }
  items.sort(
    (x, y) => Number(y.goal) - Number(x.goal) || x.name.localeCompare(y.name),
  );
  return { totals, items };
}
