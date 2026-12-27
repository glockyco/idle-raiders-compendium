import type { Page } from "./index.ts";
import { fillerWords, playerWords } from "./playerWords.ts";

// Fold plurals and common endings, so "avoiding" finds "avoid".
export function stem(word: string) {
  if (word.length < 4 || /\d/.test(word)) return word;
  const base = word
    .replace(/ies$/, "y")
    .replace(/([^s])s$/, "$1")
    .replace(/(?:ing|ed)$/, (end, at: number) => (at > 3 ? "" : end));
  // Short words such as "mace" lose their meaning without the ending.
  return base.length < 5
    ? base
    : base.replace(/([^aeiou])\1$/, "$1").replace(/e$/, "");
}
// Count the edits between two words, up to the limit. A swap of neighbors is
// one edit.
function distance(a: string, b: string, limit: number) {
  if (Math.abs(a.length - b.length) > limit) return limit + 1;
  let before: number[] = [],
    row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const next = [i];
    for (let j = 1; j <= b.length; j++) {
      next[j] = Math.min(
        row[j] + 1,
        next[j - 1] + 1,
        row[j - 1] + Number(a[i - 1] !== b[j - 1]),
      );
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1])
        next[j] = Math.min(next[j], before[j - 2] + 1);
    }
    if (Math.min(...next) > limit) return limit + 1;
    [before, row] = [row, next];
  }
  return row[b.length];
}

type Entry = { page: Page; name: string; phrases: string[]; terms: string };
type Doc = { page: Page; fields: Set<string>[]; terms: Set<string> };
const spoken = (text: string) =>
  text.split(" ").filter((w) => w && !fillerWords.has(w));
const stems = (text: string) => spoken(text).map(stem);
// Guides and maps explain more than a single item does.
const guides = new Set(["Mechanics", "Buildings", "Raids", "Classes"]);
const details = new Set(["Mercenary books", "Farms", "Recipes", "Quests"]);

// Rank pages by the share of the question they cover. Rare words count more.
// Only used when nothing matches every word.
export function closestPages(entries: () => Iterable<Entry>) {
  let docs: Doc[] | undefined;
  const pagesWith = new Map<string, number>();
  // Typos are looked up in whole words. Without their endings, short words
  // have too few letters left to compare.
  const spelled = new Map<string, number>();
  function build() {
    docs = [];
    for (const { page, name, phrases, terms } of entries()) {
      const doc = {
        page,
        fields: [name, ...phrases].map((text) => new Set(stems(text))),
        terms: new Set(stems(terms)),
      };
      docs.push(doc);
      for (const text of [name, ...phrases, terms])
        for (const word of new Set(spoken(text)))
          spelled.set(word, (spelled.get(word) ?? 0) + 1);
      for (const word of new Set([
        ...doc.terms,
        ...doc.fields.flatMap((field) => [...field]),
      ]))
        pagesWith.set(word, (pagesWith.get(word) ?? 0) + 1);
    }
    return docs;
  }
  function correct(word: string, typing: boolean): string[] {
    const base = stem(word);
    if (pagesWith.has(base)) return [base];
    const digits = word.replace(/\D/g, "");
    if (word.length < 4 || digits === word) return [];
    // The last word may be unfinished.
    if (typing) {
      const [longer] = [...pagesWith]
        .filter(([known]) => known.startsWith(base))
        .sort((a, b) => b[1] - a[1]);
      if (longer) return [longer[0]];
    }
    // Two words without the space between them.
    for (let i = 3; i <= word.length - 3; i++) {
      const parts = [word.slice(0, i), word.slice(i)];
      if (parts.every((part) => spelled.has(part))) return parts.map(stem);
    }
    const limit = word.length < 9 ? 1 : 2;
    let best: string | undefined,
      least = Infinity,
      most = 0;
    for (const [known, count] of spelled) {
      // Players rarely miss the first letter, and map 3 is not map 4.
      if (known[0] !== word[0] || known.replace(/\D/g, "") !== digits) continue;
      const shorter = known.length <= word.length;
      // One letter turns many short words into another, such as hell and heal.
      if (word.length < 5 && shorter) continue;
      const edits = distance(word, known, limit);
      if (edits > limit) continue;
      // A letter is missing more often than there is one too many.
      const cost = edits + (shorter ? 0.5 : 0);
      if (cost < least || (cost === least && count > most))
        [best, least, most] = [known, cost, count];
    }
    return best ? [stem(best)] : [];
  }
  return (query: string): Page[] => {
    const all = docs ?? build();
    let text = " " + query + " ";
    for (const [said, meant] of Object.entries(playerWords))
      text = text.replace(" " + said + " ", " " + meant + " ");
    // Count a word the site doesn't know as a rare one, so that a question
    // about something else doesn't match on its common words.
    // A price or an amount says little about the subject.
    const asked = spoken(text.trim()).filter(
      (w) => pagesWith.has(w) || !/^\d+k?$/.test(w),
    );
    const found = asked.map((w, i) =>
      correct(w, i > 0 && i === asked.length - 1),
    );
    const words = [...new Set(found.flat())];
    const weight = new Map(
      words.map((w) => [w, Math.log(1 + all.length / pagesWith.get(w)!)]),
    );
    const known = [...weight.values()].reduce((a, b) => a + b, 0);
    const total =
      known + found.filter((w) => !w.length).length * Math.log(1 + all.length);
    if (known < total / 2) return [];
    const scored: { page: Page; score: number }[] = [];
    for (const { page, fields, terms } of all) {
      let named = 0;
      for (const field of fields) {
        let covered = 0,
          hits = 0;
        for (const word of words)
          if (field.has(word)) {
            covered += weight.get(word)!;
            hits++;
          }
        // A short name that matches in full beats a long one that contains it.
        named = Math.max(named, covered * (0.6 + (0.4 * hits) / field.size));
      }
      let described = 0;
      for (const word of words)
        if (terms.has(word)) described += weight.get(word)!;
      const score =
        ((named + 0.35 * described) / total) *
        (guides.has(page.section) ? 1.1 : details.has(page.section) ? 0.85 : 1);
      if (score >= 0.25) scored.push({ page, score });
    }
    scored.sort((a, b) => b.score - a.score);
    const best = scored[0]?.score ?? 0;
    const results: Page[] = [];
    for (const { page, score } of scored) {
      if (score < best / 2 || results.length === 5) break;
      // One link to an enemy is enough, whether to its page or an ability.
      const target = (p: Page) =>
        p.section === "Ability" ? p.path.split("#")[0] : p.path;
      if (!results.some((p) => target(p) === target(page))) results.push(page);
    }
    return results;
  };
}
