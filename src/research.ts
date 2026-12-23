import { templeBudget } from "./buildingRequirements.ts";
import { cost, type Stock } from "./rules.ts";
import { resetCost } from "./progression.ts";

export function researchBudget(
  rank: number,
  steps: number,
  stock?: Pick<
    Stock,
    "gold" | "wisdom" | "counts" | "pendingArtifacts" | "progress"
  >,
) {
  if (
    !Number.isSafeInteger(rank) ||
    rank < 0 ||
    rank > 1000000 ||
    !Number.isInteger(steps) ||
    steps < 1 ||
    steps > 1000
  )
    throw Error("Invalid research range");
  const total = cost(rank);
  const keys = Object.keys(total) as (keyof typeof total)[];
  for (let i = 1; i < steps; i++) {
    const c = cost(rank + i);
    for (const key of keys) total[key] += c[key];
  }
  const balances = stock
    ? {
        Gold: stock.gold,
        Wisdom: stock.wisdom,
        "Various Metals": stock.counts.VariousMetals ?? 0,
        Obsidian: stock.counts.Obsidian ?? 0,
      }
    : undefined;
  const claim = stock?.pendingArtifacts;
  const outlay = resetCost(claim ?? 0) + templeBudget(stock).buildCost;
  const reset =
    stock && claim
      ? {
          claim,
          fee: resetCost(claim),
          after:
            stock.gold >= outlay
              ? {
                  ...balances!,
                  Gold: stock.gold - outlay,
                  Wisdom: stock.wisdom + claim,
                }
              : undefined,
          missingGold: Math.max(0, total.Gold + outlay - stock.gold),
          missingWisdom: Math.max(0, total.Wisdom - stock.wisdom - claim),
        }
      : undefined;
  return { keys, total, balances, reset };
}
