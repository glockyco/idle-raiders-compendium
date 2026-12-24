// The experience a raider needs to leave this level.
const firstLevels = [10, 20, 24, 28, 34, 40, 45];
export function raiderXp(level: number) {
  if (level <= 7) return firstLevels[level - 1];
  if (level <= 15) return level * 12;
  if (level < 50) return (Math.floor(level ** 1.35) + 21) * 5;
  return 50000 + Math.floor((level - 50) ** 1.35 * 125 ** 1.35) * 10;
}

// The Expertise XP a mercenary needs to leave this level.
export function expertiseXp(level: number) {
  const base =
    51875 *
    1.04237 ** (Math.min(level, 99) - 1) *
    1.01 ** Math.max(0, level - 99);
  const slower = level < 50 ? 1.1 : level < 100 ? 1.15 : 1.75;
  return Math.round(base * slower);
}

export function xpBetween(
  cost: (level: number) => number,
  from: number,
  to: number,
) {
  let total = 0;
  for (let level = from; level < to; level++) total += cost(level);
  return total;
}

// Expertise XP from one kill. Tiers count once every raid up to that tier has
// been cleared, and a reset keeps them.
export const killExpertise = (xp: number, tiers: number, training: number) =>
  xp * (1 + tiers / 10) * (1 + training / 4);

// Healing skills multiply this amount.
export const baseHeal = (damage: number) => 50 + 5 * damage;
