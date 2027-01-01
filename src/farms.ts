import { data } from "./rules.ts";
export const farmLevels = data.farms.map((farm, index) => ({
  ...farm,
  level: index + 1,
}));
export function baseRates(farm: (typeof data.farms)[number], input: string) {
  const rate = Number(input);
  if (
    !input.trim() ||
    rate < 0 ||
    !Number.isFinite(rate * 60 * Math.max(farm.xpBounty, farm.goldBounty))
  )
    return;
  return { xp: rate * 60 * farm.xpBounty, gold: rate * 60 * farm.goldBounty };
}

/** After the last map, the maps start over with stronger enemies. */
export const farmAt = (level: number) =>
  data.farms[(level - 1) % data.farms.length];
// Only the first round of maps has item rewards.
export function clearRewards(level: number) {
  const item = data.farms[level - 1]?.rewardItem;
  const immediate = !item && level >= 46 && level % 2 === 0;
  return {
    item,
    gold: item || immediate ? 0 : 150 + 50 * level,
    spendable: immediate ? (level - 1) * 10 : 0,
    pending: level % 10 === 9 ? (level + 1) * 10 : 0,
  };
}
