import { get, product, type Page } from "./index.ts";
import { ownedCopies } from "./inventory.ts";
import { productSources } from "./productSources.ts";
import { bonus, bonusReaders } from "./progression.ts";
import { raidSources } from "./raidSources.ts";
import { raidOpen } from "./save-progress.ts";
import { shopMaterials } from "./traderStock.ts";
import { construction } from "./buildingRequirements.ts";
import { rewardBlock, dropRequirement } from "./rewardOdds.ts";
import { orderedRaids } from "./fightOrder.ts";

import { craftBudget } from "./crafting.ts";
import type { GoalList } from "./goalList.ts";
import { data, type Stock } from "./rules.ts";

export type PlannedCost = {
  item: string;
  total: number;
  available?: number;
  missing?: number;
  uses: { recipe: Page; quantity: number; missing?: number }[];
  target?: number;
};

// Allocate only within this calculation. A recipe reserves its ingredients
// even while its schematics are missing. Finding a material doesn't spend it.
export function recipePlan({ active, quantities }: GoalList, stock?: Stock) {
  const totals = new Map<string, PlannedCost>();
  const targets = new Map(
    active
      .filter((page) => page.section === "Items")
      .map((page) => [page.id, quantities?.[page.path] ?? 1]),
  );
  const before = new Map<string, Stock>();
  let remaining = stock;
  let count = 0;
  for (const page of active) {
    if (page.section !== "Recipes") continue;
    const recipe = data.recipes.find((r) => r.id === page.id)!;
    count++;
    if (remaining) before.set(page.path, remaining);
    const { rows } = craftBudget(
      recipe,
      quantities?.[page.path] ?? 1,
      remaining,
    );
    const after = remaining && {
      ...remaining,
      counts: { ...remaining.counts },
    };
    for (const { item, total, available, missing } of rows) {
      const sum: PlannedCost = totals.get(item) ?? {
        item,
        total: 0,
        available,
        uses: [],
        target: targets.get(item),
      };
      sum.uses.push({ recipe: page, quantity: total, missing });
      sum.total += total;
      if (sum.available !== undefined)
        sum.missing = Math.max(0, sum.total - sum.available);
      totals.set(item, sum);
      if (after && available !== undefined) {
        const left = Math.max(0, available - total);
        if (item === "Gold") after.gold = left;
        else if (item === "Wisdom") after.wisdom = left;
        else after.counts[item] = left;
      }
    }
    remaining = after;
  }
  return { count, rows: Array.from(totals.values()), before };
}

// A place can serve several goals even when their first suggested steps differ.
// Never infer odds from the number of matching enemies or reward pools.
function neededByPlace(
  goals: GoalList,
  stock?: Stock,
  plan = recipePlan(goals, stock),
) {
  const needed = new Set(
    plan.rows
      .filter(
        (r) => r.item !== "Gold" && r.item !== "Wisdom" && r.missing !== 0,
      )
      .map((r) => r.item),
  );
  for (const page of goals.active) {
    if (
      !["Equipment", "Skills", "Items", "Mercenary books"].includes(
        page.section,
      )
    )
      continue;
    if (
      stock &&
      ownedCopies(stock, page.id) >= (goals.quantities?.[page.path] ?? 1)
    )
      continue;
    needed.add(page.id);
  }
  if (!needed.size) return new Map<Page, Set<Page>>();
  const p = stock?.progress;
  const matches = new Map<Page, Set<Page>>();
  for (const id of needed) {
    const reader = bonusReaders.get(id);
    if (reader && stock && !stock.mercs.includes(reader)) continue;
    if (
      rewardBlock(id, stock) ||
      stock?.discoveries?.[id]?.discovered ||
      (dropRequirement(id) && !shopMaterials.has(id))
    )
      continue;
    if (
      shopMaterials.has(id) &&
      p &&
      !construction("CraftersShop", stock).built
    )
      continue;
    const add = (place: Page) => {
      const entries = matches.get(place) ?? new Set<Page>();
      entries.add(product(id));
      matches.set(place, entries);
    };
    for (const { area, seasonal, open } of raidSources(id, stock))
      if (!seasonal && open !== false) add(area);
    for (const b of bonus)
      if (
        b.id === id &&
        b.raid !== "HalloweenSpecial" &&
        raidOpen(p, b.raid) !== false
      )
        add(get("Raids", b.raid));
    for (const f of productSources(id, stock).farms)
      if (!f.first && (!p || f.level <= p.frontier))
        add(get("Farms", f.farm.mapKey));
  }
  return matches;
}

export function neededHere(place: Page, goals: GoalList, stock?: Stock) {
  return Array.from(neededByPlace(goals, stock).get(place) ?? []);
}

export function sharedPlaces(
  goals: GoalList,
  stock?: Stock,
  plan = recipePlan(goals, stock),
) {
  const matches = neededByPlace(goals, stock, plan);
  if (!matches.size) return [];
  return [
    ...orderedRaids.map((r) => get("Raids", r.id)),
    ...data.farms.map((f) => get("Farms", f.mapKey)),
  ].flatMap((place) => {
    const entries = matches.get(place);
    return entries && entries.size > 1 ? [{ place, items: [...entries] }] : [];
  });
}
