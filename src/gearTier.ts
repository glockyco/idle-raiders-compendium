// Use the game's item card label, independent of where the item can drop.
export function cardTier(row: { part: string; text: string }) {
  if (row.part !== "head") return;
  const match = /^Raid Tier (\d+) Item$/.exec(row.text);
  return match ? Number(match[1]) : undefined;
}

export function inTierRange(
  tier: number | undefined,
  min: string,
  max: string,
) {
  if (!min && !max) return true;
  return (
    tier !== undefined &&
    (!min || tier >= Number(min)) &&
    (!max || tier <= Number(max))
  );
}
