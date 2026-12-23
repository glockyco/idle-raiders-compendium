import { check, data, type Stock } from "./rules.ts";
type Upgrade = (typeof data.guild)[number];
export type GuildRanks = Record<string, number>;
export function guildRanks(rows: GuildRanks): GuildRanks {
  check(
    !!rows && typeof rows === "object" && !Array.isArray(rows),
    "Invalid guild levels",
  );
  return Object.fromEntries(
    data.guild.map(({ key, levels }) => {
      const rank = Object.hasOwn(rows, key) ? rows[key] : 0;
      check(
        Number.isSafeInteger(rank) && rank >= 0 && rank <= levels,
        "Invalid guild level",
      );
      return [key, rank];
    }),
  );
}
export function guildCost(
  upgrade: Upgrade,
  from: number,
  to: number,
  stock?: Stock,
) {
  check(
    Number.isInteger(from) &&
      Number.isInteger(to) &&
      from >= 0 &&
      from <= to &&
      to <= upgrade.levels,
    "Invalid guild target",
  );
  const totals = new Map<string, number>();
  for (const price of upgrade.prices.slice(from, to))
    for (const part of price) {
      const id = part.item ?? part.kind;
      totals.set(id, (totals.get(id) ?? 0) + part.amount);
    }
  return Array.from(totals, ([id, amount]) => {
    const have = stock
      ? id === "gold"
        ? stock.gold
        : (stock.counts[id] ?? 0)
      : undefined;
    return {
      id,
      amount,
      have,
      missing:
        have === undefined ? undefined : Math.max(0, Math.ceil(amount - have)),
    };
  });
}
