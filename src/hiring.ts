import { check, fmt, mercs, type Stock } from "./rules.ts";

export type Hiring = {
  guild: boolean;
  discount: number;
  active: string[];
  hired: string[];
  waiting: string[];
  away: string[];
};
export function restoreHiring(h?: Hiring): Hiring | undefined {
  if (h === undefined) return;
  check(
    h &&
      typeof h.guild === "boolean" &&
      Number.isInteger(h.discount) &&
      h.discount >= 0 &&
      h.discount <= 5,
    "Invalid Mercenary Guild",
  );
  function ids(values: string[]) {
    check(
      Array.isArray(values) &&
        new Set(values).size === values.length &&
        values.every((v) => mercs.includes(v)),
      "Invalid contract roster",
    );
    return values;
  }
  return {
    guild: h.guild,
    discount: h.discount,
    active: ids(h.active),
    hired: ids(h.hired),
    waiting: ids(h.waiting),
    away: ids(h.away),
  };
}
export function readHiring(d: any) {
  const a = d.meta.mercAdventures,
    c = a?.contracts?.mercs;
  if (!c) return;
  return restoreHiring({
    guild: (d.buildings?.["Mercenary Guild"] ?? 0) > 0,
    discount: a.upgrades?.levels?.guildDiscount ?? 0,
    active: mercs.filter((id) => d.meta.mercenaries.mercs[id]?.currentlyActive),
    hired: mercs.filter((id) => c[id] && !c[id].waits),
    waiting: mercs.filter((id) => c[id]?.waits),
    away: mercs.filter((id) => a.runs?.out?.[id]),
  });
}
export function contractPrice(level: number, discount: number) {
  const hourly = Math.round(
    1000 * (1 + 0.1 * Math.min(99, Math.max(0, level - 1))),
  );
  return { hourly, fee: Math.round(hourly * 0.1 * (1 - discount / 100)) };
}
// This is the manual hire panel at export time. Automatic renewals also
// check a gold reserve. Draft edits never spend gold or free saved slots.
export function hireState(stock: Stock, id: string) {
  const h = stock.progress?.hiring;
  if (!stock.mercs.includes(id)) return { status: "Locked" };
  if (!h) return { status: "Unlocked" };
  const { hourly, fee } = contractPrice(
    stock.kits?.[id]?.level ?? 1,
    h.discount * 10,
  );
  const waiting = h.waiting.includes(id),
    cost = waiting ? fee : hourly;
  if (h.hired.includes(id) || h.active.includes(id))
    return { status: "Hired", cost };
  if (!waiting && h.away.includes(id)) return { status: "On adventure", cost };
  if (!h.guild) return { status: "Guild required", cost };
  if (h.active.length >= stock.mercSlots)
    return { status: "No free slots", cost };
  if (stock.gold < cost) return { status: "Need gold", cost };
  return { status: waiting ? "Can rehire" : "Can hire", cost };
}
export function hireLabel(stock: Stock, id: string) {
  const { status, cost } = hireState(stock, id);
  if (cost === undefined) return status;
  if (status === "Need gold")
    return fmt(Math.ceil(cost - stock.gold)) + " gold short";
  if (status === "Guild required") return "Build the Mercenary Guild";
  if (status === "Can hire" || status === "Can rehire")
    return status + " · " + fmt(cost) + " gold";
  return status;
}
