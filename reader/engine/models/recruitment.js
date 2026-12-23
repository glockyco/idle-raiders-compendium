export const classes = Object.freeze(["Warrior", "Priest", "Archer", "Mage"]);
export const caps = Object.freeze([3, 3, 2, 2]);
export const gates = Object.freeze([10, 20, 35, 50, 65, 80, 95, 110, 125]);
export function planRecruitment(party, tents, kills) {
  if (
    !Array.isArray(party) ||
    !party.length ||
    party[0] !== "Warrior" ||
    !party.every((k) => classes.includes(k)) ||
    !Array.isArray(tents) ||
    tents.length !== 4 ||
    !Number.isSafeInteger(kills) ||
    kills < 0
  )
    throw RangeError("roster");
  const used = classes.map((k) => party.filter((v) => v === k).length);
  if (
    used.some(
      (n, i) =>
        n > caps[i] ||
        !Number.isInteger(tents[i]) ||
        tents[i] < 0 ||
        tents[i] > caps[i],
    )
  )
    throw RangeError("tent or class cap");
  if (party.length === 10) return null;
  const index = used.findIndex((v, i) => v < tents[i]),
    required = gates[party.length - 1];
  return {
    quest: "HireRaider" + (party.length + 1),
    required,
    remaining: Math.max(0, required - kills),
    next: classes[index] ?? null,
    eligible: index >= 0 && kills >= required,
  };
}
