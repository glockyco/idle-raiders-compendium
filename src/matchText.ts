// Write a word the way the site writes it, however the player spells it. The
// game itself uses both "Pharao" and "Pharaoh".
const spellings: [RegExp, string][] = [
  [/\bphar(?:aoh|oah|oh)\b/g, "pharao"],
  [/\blifesteal\b/g, "life steal"],
];
export function normalize(text: string) {
  let plain = text
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/['’]/g, "")
    .replace(/(\d),(?=\d{3})/g, "$1")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
  for (const [said, meant] of spellings) plain = plain.replace(said, meant);
  return plain;
}

const roman = ["", "i", "ii", "iii"];
const known = new Map<string, string>();
/** Finds every word of the query in a text, in any order. */
export function matcher(query: string) {
  const words = normalize(query).split(" ").filter(Boolean);
  return (text: string) => {
    if (!words.length) return !query.trim();
    let plain = known.get(text);
    if (plain === undefined)
      known.set(text, (plain = " " + normalize(text) + " "));
    return words.every((word, i) => {
      // A number belongs to the word before it, and tier 1 is not tier 10.
      // Book ranks are written as Roman numerals.
      if (/^\d+$/.test(word)) {
        const before = i ? words[i - 1] + " " : " ";
        return [word, roman[+word]].some(
          (n) => n && plain.includes(before + n + " "),
        );
      }
      if (word.length < 3) return plain.includes(" " + word);
      return (
        plain.includes(word) ||
        (word.length > 4 &&
          word.endsWith("s") &&
          plain.includes(word.slice(0, -1)))
      );
    });
  };
}
