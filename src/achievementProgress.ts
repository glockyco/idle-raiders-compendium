import type { Saved } from "./achievementSave.ts";
import { ownedCopies } from "./inventory.ts";
import { shares } from "./achievementShare.ts";
import { orderedRaids } from "./fightOrder.ts";
import { achievements as list } from "./progression.ts";
import { items, sets, type Stock } from "./rules.ts";

export type Achievement = (typeof list)[number];
// From the ones most Steam players have to the ones almost nobody has.
export const achievements = [...list].sort(
  (a, b) => (shares[b.id] ?? 0) - (shares[a.id] ?? 0),
);
export const achievement = (id: string) =>
  achievements.find((a) => a.id === id)!;

// The game hands out a reached goal the next time it loads the save.
export const earned = ({ unlocked, values }: Saved) =>
  new Set(
    achievements
      .filter(
        (a) => unlocked.includes(a.id) || (a.stat && values[a.stat] >= a.max!),
      )
      .map((a) => a.id),
  );
export type Near = { id: string; now?: number; note?: string };

const most = 4;
// What to go for next: things that only take a moment, then the counters that
// are nearly full, and the next raid.
export function almostThere(stock: Stock): Near[] {
  const saved = stock.progress?.achievements;
  if (!saved) return [];
  const got = earned(saved);
  const open = achievements.filter((a) => !got.has(a.id));
  const missing = new Set(open.map((a) => a.id));
  const quick: Near[] = [];
  const artifact = Object.keys(items).find(
    (id) => items[id].rarity === "ARTIFACT" && ownedCopies(stock, id) > 0,
  );
  if (missing.has("ARTIFACT_ITEM_EQUIPPED_1") && artifact)
    quick.push({
      id: "ARTIFACT_ITEM_EQUIPPED_1",
      note: "You already own one: " + items[artifact].name + ".",
    });
  const set = Object.values(sets).find((s) =>
    s.ids.every((id) => ownedCopies(stock, id) > 0),
  );
  if (missing.has("ITEM_SET_COMPLETE") && set)
    quick.push({
      id: "ITEM_SET_COMPLETE",
      note: "You own every piece of " + set.name + ". Equip them all.",
    });
  for (const id of ["TOWN_NAMED", "RAIDS_LOST_1"])
    if (missing.has(id)) quick.push({ id });

  const next = new Map<string, Near & { share: number }>();
  for (const { id, stat, max } of open) {
    if (!stat || !max) continue;
    const now = saved.values[stat] ?? 0,
      share = now / max;
    if (now > 0 && share > (next.get(stat)?.share ?? 0))
      next.set(stat, { id, now, share });
  }
  const counters = [...next.values()].sort((a, b) => b.share - a.share);
  const near = (enough: boolean) =>
    counters
      .filter((c) => c.share >= 0.5 === enough)
      .map(({ id, now }) => ({ id, now }));
  const raid = orderedRaids
    .filter((r) => stock.progress!.unlocked.includes(r.id))
    .map((r) => open.find((a) => a.raid === r.id))
    .find((a) => a);
  return [
    ...quick.slice(0, 2),
    ...near(true).slice(0, raid ? 3 : 4),
    ...(raid ? [{ id: raid.id }] : []),
    ...near(false),
    ...quick.slice(2),
  ].slice(0, most);
}
