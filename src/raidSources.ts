import { orderedRaids } from "./fightOrder.ts";
import { get, product, sources, type Page, type RaidDrop } from "./index.ts";
import { routeTo } from "./progression.ts";
import { raidKeys } from "./raidKeys.ts";
import { raidOpen } from "./save-progress.ts";
import type { Stock } from "./rules.ts";

export type RaidStep = { label: string; page: Page };
export const goalStep = (action: string, page: Page): RaidStep => ({
  label: action + " " + page.name,
  page,
});
const order = new Map(orderedRaids.map((r, i) => [r.id, i]));

// A saved clear is evidence for this reset only. Missing progress must
// never send the player all the way back to the Crypt.
export function accessStep(id: string, stock?: Stock) {
  const progress = stock?.progress;
  if (raidOpen(progress, id)) return;
  const previous = routeTo(id);
  if (!progress) {
    const parent = previous.at(-1),
      key = raidKeys[id];
    if (parent) return goalStep("Requires a clear of", get("Raids", parent));
    if (key) return goalStep("Unlock item ·", product(key));
    return;
  }
  const next = previous.find((k) => !progress.cleared.includes(k)) ?? id;
  const key = raidKeys[next];
  if (key && !raidOpen(progress, next))
    return goalStep(stock?.counts[key] ? "Use" : "Find", product(key));
  if (next !== id) return goalStep("Clear", get("Raids", next));
}

export function raidSources(id: string, stock?: Stock) {
  const groups = new Map<string, RaidDrop[]>();
  for (const drop of sources.get(id) ?? []) {
    const key = drop.area.id;
    const rows = groups.get(key) ?? [];
    rows.push(drop);
    groups.set(key, rows);
  }
  const progress = stock?.progress;
  return Array.from(groups, ([raid, drops]) => {
    const seasonal = raid === "HalloweenSpecial";
    const open = seasonal ? undefined : raidOpen(progress, raid);
    const remaining =
      progress && open === false
        ? routeTo(raid).filter((k) => !progress.cleared.includes(k)).length
        : 0;
    return {
      area: drops[0].area,
      drops,
      open,
      seasonal,
      remaining,
      step: accessStep(raid, stock),
    };
  }).sort(
    (a, b) =>
      Number(b.open === true) - Number(a.open === true) ||
      a.remaining - b.remaining ||
      order.get(a.area.id)! - order.get(b.area.id)!,
  );
}
