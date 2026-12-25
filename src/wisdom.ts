import extracted from "./wisdom.json" with { type: "json" };
export type WisdomRule = {
  name: string;
  known: boolean;
  description: string;
  effects?: { prefix: string; values: string[]; suffix: string };
} & ({ prices: number[] } | { base: number; step: number; quadratic: number });
export const wisdom = extracted as Record<string, WisdomRule>;
export type Discoveries = Record<
  string,
  { rank: number; active: boolean; discovered: boolean }
>;
export function parseDiscoveries(rows: unknown): Discoveries {
  if (!Array.isArray(rows)) throw Error("Invalid Wisdom records");
  const output: Discoveries = {};
  for (const { s_id, s_data } of rows) {
    const key = "PermanentUpgradeItem" + s_id;
    const { unlockCount: rank, isActive: active, discovered } = s_data;
    if (
      !Number.isSafeInteger(s_id) ||
      Object.hasOwn(output, key) ||
      !Number.isSafeInteger(rank) ||
      rank < 0 ||
      typeof active !== "boolean" ||
      typeof discovered !== "boolean"
    )
      throw Error("Invalid Wisdom record");
    if (Object.hasOwn(wisdom, key)) output[key] = { rank, active, discovered };
  }
  return output;
}
export function costBetween(rule: WisdomRule, from: number, to: number) {
  if (
    !Number.isSafeInteger(from) ||
    !Number.isSafeInteger(to) ||
    from < 0 ||
    to < from
  )
    return;
  if ("prices" in rule)
    return to <= rule.prices.length
      ? rule.prices.slice(from, to).reduce((a, b) => a + b, 0)
      : undefined;
  // Sum the game's base + step * rank + quadratic * rank² without rounding intermediate totals.
  const total = (n: bigint) =>
    BigInt(rule.base) * n +
    (BigInt(rule.step) * n * (n - 1n)) / 2n +
    (BigInt(rule.quadratic) * n * (n - 1n) * (2n * n - 1n)) / 6n;
  const amount = Number(total(BigInt(to)) - total(BigInt(from)));
  return Number.isSafeInteger(amount) ? amount : undefined;
}

export function rankEffect(rule: WisdomRule, rank: number) {
  const e = rule.effects;
  const text =
    rank === 1
      ? rule.description
      : e && e.values[rank - 1] !== undefined
        ? e.prefix + e.values[rank - 1] + e.suffix
        : undefined;
  // The game groups thousands with a point.
  return text?.replace(/(\d)\.(\d{3})(?=%)/g, "$1,$2");
}

// Class-specific upgrades. General party bonuses belong in the Wisdom directory.
export const classWisdom: Record<string, string[]> = {
  Warrior: [
    "PermanentUpgradeItem14",
    "PermanentUpgradeItem16",
    "PermanentUpgradeItem18",
  ],
  Priest: ["PermanentUpgradeItem22"],
  Archer: ["PermanentUpgradeItem17"],
  Mage: [
    "PermanentUpgradeItem15",
    "PermanentUpgradeItem19",
    "PermanentUpgradeItem21",
  ],
};
export const wisdomClass = new Map(
  Object.entries(classWisdom).flatMap(([role, ids]) =>
    ids.map((id) => [id, role] as const),
  ),
);

export const classUpgradeSummary: Record<string, string> = {
  PermanentUpgradeItem14: "Shield Block also shields the party.",
  PermanentUpgradeItem15: "Orbs fire projectiles at nearby enemies.",
  PermanentUpgradeItem16: "Warriors automatically strike between attacks.",
  PermanentUpgradeItem17: "Active skill hits can boost the Archer’s damage.",
  PermanentUpgradeItem18: "Extra damage against enemies below 30% HP.",
  PermanentUpgradeItem19: "Damaging skills can hit the same enemy again.",
  PermanentUpgradeItem21: "Maximum mana increases with raider level.",
  PermanentUpgradeItem22: "Priests automatically cast Basic Heal.",
};
