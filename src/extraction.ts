import profiles from "./extraction.json" with { type: "json" };

const byId = new Map(
  profiles.flatMap((profile) =>
    profile.ids.map((id) => [id, profile] as const),
  ),
);
export const extractionSources = new Map<string, string[]>();
for (const [id, profile] of byId) {
  for (const { item } of profile.guaranteed) {
    const sources = extractionSources.get(item) ?? [];
    sources.push(id);
    extractionSources.set(item, sources);
  }
}

// One roll per inventory stack. Preserve the game's multiplication order.
export function extraction(id: string, quantity = 1) {
  const profile = byId.get(id);
  if (
    !profile ||
    !Number.isSafeInteger(quantity) ||
    quantity < 1 ||
    quantity > Number.MAX_SAFE_INTEGER / 25
  )
    return [];
  return profile.guaranteed.map(({ item, count }) => {
    const roll = profile.chance.find((r) => r.item === item);
    const bonus = roll
      ? roll.probability === 0.1
        ? 0.1 * quantity
        : 0.2 * quantity * 3
      : 0;
    return {
      item,
      count: count * quantity + Math.floor(bonus),
      probability: bonus % 1,
    };
  });
}

// A stack can round a fractional bonus down. Find the first size that
// reaches the target even when that last chance fails.
export function extractionStack(id: string, material: string, target: number) {
  if (!Number.isSafeInteger(target) || target < 1) return;
  const guaranteed = (size: number) =>
    extraction(id, size).find((row) => row.item === material)?.count;
  let high = 1,
    low = 0;
  let count = guaranteed(high);
  while (count !== undefined && count < target) {
    low = high;
    high *= 2;
    count = guaranteed(high);
  }
  if (count === undefined) return;
  while (high - low > 1) {
    const mid = Math.floor((high + low) / 2);
    if (guaranteed(mid)! >= target) high = mid;
    else low = mid;
  }
  return high;
}
