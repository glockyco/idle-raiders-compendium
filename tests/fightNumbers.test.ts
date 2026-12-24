import test from "node:test";
import assert from "node:assert/strict";
import { encounterAbilities } from "../src/enemyGuide.ts";
import { fightGroups } from "../src/fightOrder.ts";
import { fightNumbers } from "../src/fightNumbers.ts";
import { raids } from "../src/rules.ts";

// A recorded fight can miss an attack the boss rarely has the mana for.
test("No ability hits harder than the hardest hit shown for its fight", () => {
  for (const raid of raids)
    for (const group of fightGroups(raid)) {
      const types = [...new Set(group)];
      const key = raid.name + "/" + [...types].sort().join("+");
      const { hit } = fightNumbers[key as keyof typeof fightNumbers];
      for (const s of raid.spawns.filter((s) => types.includes(s.type)))
        for (const a of encounterAbilities(s)) {
          if (!a.damage || !a.amount) continue;
          const one = a.amount / (a.title === "Blow" ? 5 : a.ticks || 1);
          assert(
            one <= hit * 1.01,
            [key, a.title, one, "is more than", hit].join(" "),
          );
        }
    }
});
