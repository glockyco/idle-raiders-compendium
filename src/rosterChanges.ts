import { stats, type Party } from "./rules.ts";
import { activeGrants } from "./setSkills.ts";

// Slot edits keep roster positions. A set can affect a raider whose own
// equipment didn't change, including one with no equipped items.
export function partyImpact(old: Party, next: Party, town = false) {
  return old.roster.map((actor, i) => {
    const target = next.roster[i];
    const before = stats(old, actor, town),
      after = stats(next, target, town);
    const from = activeGrants(old, actor.role),
      to = activeGrants(next, target.role);
    return {
      i,
      before,
      after,
      gained: to.filter((g) => !from.includes(g)),
      lost: from.filter((g) => !to.includes(g)),
    };
  });
}
