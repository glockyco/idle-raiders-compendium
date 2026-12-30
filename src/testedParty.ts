import { centuryParties } from "./centuryParties.ts";
import { bossTypes, fightGroups } from "./fightOrder.ts";
import { raids } from "./rules.ts";

export const sameFight = (raidId: string, a: string, b: string) =>
  fightGroups(raids.find((r) => r.id === raidId)!).some(
    (group) => group.includes(a) && group.includes(b),
  );

// The boss whose tested party also beats this enemy. That is the one from the
// same fight, or the next tested boss on the way through the raid.
export function testedBoss(raidId: string, type: string) {
  const raid = raids.find((r) => r.id === raidId);
  const tested = Object.keys(centuryParties[raidId]?.bosses ?? {});
  if (!raid || !tested.length) return;
  const order = bossTypes(raid);
  return (
    tested.find((each) => sameFight(raidId, type, each)) ??
    order
      .slice(Math.max(0, order.indexOf(type)))
      .find((each) => tested.includes(each))
  );
}
export const partyUrl = (raidId: string, type: string) =>
  "/raids/" + raidId + "/?enemy=" + encodeURIComponent(type) + "#century";
