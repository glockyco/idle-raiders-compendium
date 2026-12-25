import { data } from "./rules.ts";
import { clearRewards } from "./farms.ts";
import { routeTo } from "./progression.ts";

// Boss groups pay once after every soft reset.
export function raidArtifacts(id: string) {
  const { artifacts } = data.chain.find((c) => c.raid === id)!;
  const { groups } = data.raids.find((r) => r.id === id)!;
  return {
    each: artifacts,
    fights: groups.length,
    all: artifacts * groups.length,
  };
}
// This raid and every raid you have to clear to unlock it.
export const routeArtifacts = (id: string) =>
  [...routeTo(id), id].reduce((sum, raid) => sum + raidArtifacts(raid).all, 0);
export function farmArtifacts(level: number) {
  let sum = 0;
  for (let cleared = 9; cleared < level; cleared += 10)
    sum += clearRewards(cleared).pending;
  return sum;
}
