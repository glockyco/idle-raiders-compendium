import { items } from "./rules.ts";

// One cast, with no mana gain or other spending between payment and launch.
// The game tests each passive separately, in order, even after a failed check.
export function projectMissiles(
  base: string,
  extras: string[],
  barrage: boolean,
  mana: number,
) {
  const { cost, projectiles, cooldown } = items[base].options;
  let left = mana,
    shots = 0;
  if (mana >= cost) {
    left -= cost;
    shots = projectiles;
    for (const id of extras) {
      const extra = items[id].options;
      if (left > extra.cost) {
        left -= extra.cost;
        shots += extra.bonusProjectiles;
      }
    }
  }
  return {
    shots,
    left,
    spent: mana - left,
    cooldown: shots ? (barrage ? 0 : cooldown) : null,
    fullCost: cost + extras.reduce((n, id) => n + items[id].options.cost, 0),
    maximum:
      projectiles +
      extras.reduce((n, id) => n + items[id].options.bonusProjectiles, 0),
  };
}

export function volleyRequirement(base: string, extras: string[]) {
  const { fullCost, maximum } = projectMissiles(base, extras, false, 0);
  return `For ${maximum} missiles, start with ${extras.length ? "more than" : "at least"} ${fullCost} mana.`;
}
