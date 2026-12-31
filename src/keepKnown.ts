import { restoreBookOrder } from "./book-order.ts";
import { validateExtractionStock } from "./extractionStock.ts";
import { validateDropCopies } from "./inventory.ts";
import {
  ai,
  blank,
  data,
  guildKit,
  items,
  mercs,
  pretty,
  variant,
  type Party,
  type Stock,
} from "./rules.ts";
import { wisdom } from "./wisdom.ts";

type Removed = Set<string>;
const has = (table: object, id: string) => Object.hasOwn(table, id);
const label = (id: string) =>
  pretty(
    String(id)
      .replace(/^Skillbook|Upgrade$/g, "")
      .slice(0, 80),
  );

function known(ids: string[] | undefined, list: string[], removed: Removed) {
  return (ids ?? []).filter((id) => {
    if (list.includes(id)) return true;
    removed.add(label(id));
    return false;
  });
}
function attempt(run: () => void) {
  try {
    run();
    return true;
  } catch {
    return false;
  }
}
const isKind = (id: string, kind: string) =>
  has(items, id) && items[id].kind === kind;

// A stored party can name things that a later game version removed or changed.
// Leave those out, so that the rest of the party still opens.
export function keepKnownParty(party: Party, removed: Removed): Party {
  const gear = new Set(party.roster.flatMap((actor) => actor.gear));
  return {
    ...party,
    roster: party.roster.map((actor) => {
      const books = actor.skills.flatMap((id, i) => {
        if (!isKind(id, "Skills")) {
          removed.add(label(id));
          return [];
        }
        const v = actor.variants?.[i] ?? blank();
        if (attempt(() => variant(id, v))) return [{ id, v }];
        removed.add("Enchantment on " + items[id].name);
        return [{ id, v: blank() }];
      });
      return {
        ...actor,
        gear: actor.gear.map((id) => {
          if (!id || isKind(id, "Equipment")) return id;
          removed.add(label(id));
          return "";
        }),
        skills: books.map((b) => b.id),
        variants: books.map((b) => b.v),
      };
    }),
    mercs: known(party.mercs, mercs, removed),
    ai: known(party.ai, ai, removed),
    kits: keepKits(party.kits, removed),
    // Older drafts can have the same unique piece on a raider and on God's
    // Finger. It only counts once for the set, so nothing is lost.
    ...(party.towerPieces && {
      towerPieces: party.towerPieces.filter(
        (id) => isKind(id, "Equipment") && !(items[id].unique && gear.has(id)),
      ),
    }),
  };
}
function keepKits(kits: Party["kits"] | undefined, removed: Removed) {
  return Object.fromEntries(
    known(Object.keys(kits ?? {}), mercs, removed).map((id) => {
      const kit = kits![id];
      if (attempt(() => guildKit(id, kit))) return [id, kit];
      const books = (kit.books ?? []).filter((book) =>
        attempt(() => guildKit(id, { level: 1, books: [book] })),
      );
      for (const book of kit.books ?? [])
        if (!books.includes(book)) removed.add(label(book));
      return [id, { ...kit, books }];
    }),
  );
}

export function keepKnownStock(stock: Stock, removed: Removed): Stock {
  const counts: Stock["counts"] = {},
    enchanted: Stock["enchanted"] = {};
  for (const [id, n] of Object.entries(stock.counts))
    if (!has(items, id) && !has(data.resources, id)) removed.add(label(id));
    else counts[id] = n;
  for (const [key, n] of Object.entries(stock.enchanted)) {
    const [id, ...enchants] = key.split("/");
    if (!isKind(id, "Skills")) continue;
    const valid = attempt(() => variant(id, { enchants, options: {} }));
    if (!valid) removed.add("Enchantment on " + items[id].name);
    const kept = valid ? key : id;
    enchanted[kept] = (enchanted[kept] ?? 0) + n;
  }
  const next: Stock = {
    ...stock,
    counts,
    enchanted,
    reserved: stock.reserved.filter((id) => isKind(id, "Equipment")),
    ai: known(stock.ai, ai, removed),
    mercs: known(stock.mercs, mercs, removed),
  };
  if (stock.kits) next.kits = keepKits(stock.kits, removed);
  if (stock.discoveries)
    next.discoveries = Object.fromEntries(
      Object.entries(stock.discoveries).filter(([id]) => has(wisdom, id)),
    );
  if (stock.dropCopies)
    next.dropCopies = Object.fromEntries(
      Object.entries(stock.dropCopies).filter(([id]) => has(counts, id)),
    );
  if (stock.extractionStock)
    next.extractionStock = Object.fromEntries(
      Object.entries(stock.extractionStock).filter(([id]) => has(counts, id)),
    );
  // Without the removed items, these can contradict the counts. They only refine
  // estimates, so the planner works without them.
  if (removed.size) {
    if (!attempt(() => validateDropCopies(next))) delete next.dropCopies;
    if (!attempt(() => validateExtractionStock(next)))
      delete next.extractionStock;
    const order = next.bookOrder;
    if (order && !attempt(() => restoreBookOrder(order, enchanted)))
      delete next.bookOrder;
  }
  return next;
}

export function leftOut(removed: Iterable<string>) {
  const names = [...removed];
  if (!names.length) return "";
  const shown = names.slice(0, 5).join(", ");
  return (
    "Left out because this version doesn’t have it: " +
    shown +
    (names.length > 5 ? " and " + (names.length - 5) + " more" : "") +
    ". "
  );
}
