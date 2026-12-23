import {
  extraction,
  extractionSources,
  extractionStack,
} from "./extraction.ts";
import type { BagEstimate } from "./extractionStock.ts";
import { data, type Stock } from "./rules.ts";
import { construction } from "./buildingRequirements.ts";
import { shopMaterials } from "./traderStock.ts";
import { farmLevels } from "./farms.ts";

type Budget = (key: string) => BagEstimate;

// Compare one plain stack at a time. Never pool fractional rolls or
// suggest destroying extra copies once a smaller stack covers the gap.
export function spareYield(id: string, need: number, budget: Budget) {
  let best: { key: string; copies: number; yieldCount: number } | undefined;
  for (const key of extractionSources.get(id) ?? []) {
    const spare = budget(key).spare;
    if (!spare) continue;
    const guaranteed = extraction(key, spare).find((r) => r.item === id)!.count;
    if (!guaranteed) continue;
    const copies = extractionStack(key, id, Math.min(need, guaranteed))!;
    const yieldCount = extraction(key, copies).find(
      (r) => r.item === id,
    )!.count;

    if (
      !best ||
      Math.min(need, yieldCount) > Math.min(need, best.yieldCount) ||
      (Math.min(need, yieldCount) === Math.min(need, best.yieldCount) &&
        copies < best.copies)
    )
      best = { key, copies, yieldCount };
  }
  return best;
}

export function materialRoutes(
  id: string,
  need: number,
  stock?: Stock,
  budget?: Budget,
) {
  if (!shopMaterials.has(id) || !Number.isSafeInteger(need) || need < 1) return;
  const farms = farmLevels.filter((f) => f.drop === id);
  const built = construction("CraftersShop", stock).built;
  const frontier = stock?.progress?.frontier;
  const price = data.resources[id].price!;
  return {
    farms,
    built,
    frontier,
    price,
    saved: !!stock?.progress?.offers?.Merchant?.includes(id),
    spare: budget && spareYield(id, need, budget),
  };
}
