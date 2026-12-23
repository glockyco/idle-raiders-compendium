// Reviewed New Adventures guild IDs. Do not remove all Experienced variants.
export const roster = Object.freeze([
  "HolyWarrior",
  "Necromancer",
  "Bandit",
  "Monk",
  "BlackKnight",
  "ExperiencedBandit",
  "Druid",
  "Ranger",
  "Ninja",
]);
export function contractQuote(level, discount = 0) {
  if (!Number.isSafeInteger(level) || level < 1 || !Number.isFinite(discount))
    throw RangeError("Bad expertise or discount");
  const hourly = 1000 + 100 * Math.min(level - 1, 99);
  return {
    hourly,
    fee: Math.round(
      hourly * 0.1 * (1 - Math.max(0, Math.min(100, discount)) / 100),
    ),
  };
}
// Generate hypothetical combat lineups. The caller supplies the unlocked
// slot limit in both modes. Keep price information separate from availability.
export function lineups({ slots, available, unrestricted = false }) {
  if (!Number.isSafeInteger(slots) || slots < 0)
    throw RangeError("Invalid mercenary slot count");
  if (!(available instanceof Map))
    throw TypeError("Expected availability by guild ID");
  const options = roster.filter(
    (id) =>
      unrestricted ||
      ["hire", "hired", "waits"].includes(available.get(id)?.state),
  );
  const results = [];
  function visit(start, ids) {
    const changes = ids.filter((id) => available.get(id)?.state !== "hired");
    const prices = changes.map((id) => {
      const row = available.get(id);
      if (!row || row.state === "out") return null;
      return row.state === "waits" ? row.fee : row.hourly;
    });
    results.push({
      ids,
      changes,
      upfront: prices.every((n) => Number.isFinite(n) && n >= 0)
        ? prices.reduce((a, b) => a + b, 0)
        : null,
    });
    if (ids.length >= slots) return;
    for (let i = start; i < options.length; i++)
      visit(i + 1, [...ids, options[i]]);
  }
  visit(0, []);
  return results;
}
