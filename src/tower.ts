import tower from "./tower.json" with { type: "json" };
import { config } from "./progression.ts";

export const requiredRaids = Object.entries(tower.required);
export const tiers = tower.levels.map((_, i) => i + 1);
// Each row records the native picker’s zero-based level for each random interval.
// The game clamps that level separately for skills with one or two books.
const chances = [1, 9, 20, 70];
export function levelOdds(tier: number) {
  const result = [0, 0, 0];
  tower.levels[tier - 1].forEach((level, i) => (result[level] += chances[i]));
  return result;
}
function ranges(values: number[]) {
  const runs: number[][] = [];
  for (const n of values) {
    const last = runs.at(-1);
    if (last && last[1] + 1 === n) last[1] = n;
    else runs.push([n, n]);
  }
  return runs
    .map(([a, b]) => (a === b ? String(a) : a + "–" + b))
    .join(" and ");
}
export const offers = new Map<string, { tiers: number[]; condition: string }>();
for (const levels of tower.normal) {
  levels.forEach((id, index) => {
    const eligible = tiers.filter((tier) =>
      tower.levels[tier - 1].some(
        (i) => Math.min(i, levels.length - 1) === index,
      ),
    );
    offers.set(id, {
      tiers: eligible,
      condition:
        eligible.length === tiers.length
          ? "All tiers"
          : "Tiers " + ranges(eligible),
    });
  });
}
export const bonusBooks = new Set<string>(tower.extra);
export const bonusBookChance = 0.15 / bonusBooks.size;
for (const id of bonusBooks)
  offers.set(id, { tiers, condition: "Bonus offer · all tiers" });

export function rankOdds(knowledge: number) {
  const factor = 1 + (config.tierPerLevelPct * knowledge) / 100;
  const weights = [
    config.tierCommon,
    config.tierUncommon * factor,
    config.tierRare * factor,
  ];
  const total = weights.reduce((a, b) => a + b, 0);
  return weights.map((w) => +((100 * w) / total).toFixed(1));
}
