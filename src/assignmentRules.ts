import type { Plan } from "./io.ts";
import { stableOrder } from "./book-order.ts";
import {
  actor,
  check,
  project,
  bookPool,
  bookKey,
  items,
  raiderLabel,
  enchantLabel,
  conflicts,
  type Party,
  type Stock,
} from "./rules.ts";
export function armoryTier(key: string) {
  return key === "Generic" ? 1 : key.includes("/") ? 3 : 2;
}
// Equipment sets apply by roster position. The game clears every slot first.
export function applyAssignment(current: Party, saved: Party) {
  check(
    saved.roster.length <= current.roster.length,
    "This assignment needs more raiders.",
  );
  return project({
    ...current,
    roster: current.roster.map(({ role }, i) =>
      saved.roster[i] ? { ...saved.roster[i], role } : actor(role),
    ),
  });
}
// Armory sets draw from a fresh inventory on every application. Reserve exact
// matches for the whole party before considering an alternative copy.
function resolveBooks(party: Party, stock: Stock, current: Party) {
  const order = stableOrder(stock.bookOrder, current);
  const pool = bookPool(stock, party);
  const pending: { i: number; slot: number; id: string }[] = [];
  const substitutions: string[] = [];
  const warnings = new Set<string>();
  for (const [i, a] of party.roster.entries()) {
    for (const [slot, id] of a.skills.entries()) {
      const key = bookKey(id, a.variants[slot].enchants);
      const available = pool.get(key) ?? 0;
      if (available) pool.set(key, available - 1);
      else pending.push({ i, slot, id });
    }
  }
  for (const { i, slot, id } of pending) {
    const choices = [...pool].filter(
      ([key, n]) => n > 0 && key.split("/")[0] === id,
    );
    // Every supported enchant attribute has one canonical value. An
    // attribute match has therefore already been handled by the exact pass.
    const enchanted = choices.filter(([k]) => k.includes("/"));
    const preferred = enchanted.length ? enchanted : choices;
    const book = party.roster[i].variants[slot];
    if (!preferred.length) continue;
    const location = raiderLabel(party, i) + " · Skill " + (slot + 1) + " · ";
    if (Object.keys(book.options).length) {
      warnings.add(
        location +
          items[id].name +
          " has custom settings. Choose a replacement manually.",
      );
      continue;
    }
    if (preferred.length > 1) {
      if (!order || preferred.some(([key]) => !order.includes(key))) {
        warnings.add(
          location +
            "Several enchanted copies of " +
            items[id].name +
            " are available. Check their bag order in game.",
        );
        continue;
      }
      preferred.sort(([a], [b]) => order.indexOf(a) - order.indexOf(b));
    }
    const [[key, n]] = preferred;
    const enchants = key.split("/").slice(1);
    substitutions.push(
      location +
        items[id].name +
        " · " +
        enchantLabel(book.enchants) +
        " → " +
        enchantLabel(enchants),
    );
    book.enchants = enchants;
    pool.set(key, n - 1);
  }
  return { substitutions, warnings: [...warnings] };
}
export function previewAssignment(current: Party, saved: Party, stock?: Stock) {
  try {
    const party = applyAssignment(current, saved);
    const { substitutions, warnings } = stock
      ? resolveBooks(party, stock, current)
      : { substitutions: [], warnings: [] };
    return {
      party,
      substitutions,
      issues: [...warnings, ...conflicts(party, stock)],
    };
  } catch (error) {
    return {
      party: undefined,
      substitutions: [],
      issues: [
        error instanceof Error ? error.message : "Incompatible assignment",
      ],
    };
  }
}
export function inventoryReport(plan: Plan, stock: Stock) {
  return [["", plan.party] as const, ...Object.entries(plan.loadouts)].map(
    ([key, party]) => {
      const preview = key
        ? previewAssignment(plan.party, party, stock)
        : undefined;
      const messages = preview?.issues ?? conflicts(party, stock);
      if (key && armoryTier(key) > Math.min(stock.armory, plan.party.armory))
        messages.unshift("Requires Armory tier " + armoryTier(key) + ".");
      const counts = new Map<string, number>();
      for (const message of messages)
        counts.set(message, (counts.get(message) ?? 0) + 1);
      return {
        key,
        substitutions: preview?.substitutions ?? [],
        issues: [...counts].map(([m, n]) => (n === 1 ? m : m + " ×" + n)),
      };
    },
  );
}
