import { items } from "./rules.ts";
export function directHeal(
  id: string,
  damage: number,
  outgoing: number,
  incoming: number,
) {
  const item = items[id];
  if (
    !item ||
    !["FlashHeal", "GreatHeal", "HealAOEActive"].includes(item.skill ?? "")
  )
    return null;
  const base = (50 + 5 * damage) * item.options.healModifier;
  return { base, total: base * outgoing * incoming };
}
export function multiHitDamage(
  amount: number,
  ticks: number,
  defense: number,
  hits = ticks,
) {
  const hit = (amount / ticks) * defense;
  return { hit, total: hit * hits };
}

// Each drain is independent of defense. Current energy can change between
// hits, so a hit count only gives an upper bound on the loss.
export function energyDrain(fullDrain: number, ticks: number, hits = ticks) {
  return (fullDrain / ticks) * hits;
}
