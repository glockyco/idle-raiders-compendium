import { bonusBooks } from "./tower.ts";
import { acquisition, finding } from "./acquisition.ts";
import { bookFamilies, bookLevel, data, items } from "./rules.ts";
function levels(id: string) {
  return bookFamilies.get(items[id].skill!)!;
}
export function highestSourcedLevel(id: string) {
  return levels(id).findLast((k) => acquisition.has(k));
}
// Include the warning on lower levels too, where players decide whether to
// wait for an upgrade. Only make claims about the levels we have reviewed.
export function rankLimit(id: string) {
  const family = levels(id);
  const last = family.at(-1)!;
  if (finding(last) !== "higherRank") return;
  const confirmed = highestSourcedLevel(id);
  if (!confirmed) return;
  return {
    confirmed,
    unconfirmed: bookLevel(last),
    bonusOnly: bonusBooks.has(confirmed),
  };
}
export function matchesRank(id: string, filter: string) {
  if (!filter) return true;
  if (!items[id]?.skill) return data.cards[id][0].plate === filter;
  if (filter === "sourced") return highestSourcedLevel(id) === id;
  return filter === "highest"
    ? levels(id).at(-1) === id
    : String(bookLevel(id)) === filter;
}
export function levelLabel(id: string) {
  const family = levels(id);
  return family.length === 1
    ? "Single level"
    : "Level " + bookLevel(id) + " of " + bookLevel(family.at(-1)!);
}
