import { inspect } from "../runtime.js";
import assert from "node:assert/strict";
import {
  baseHeal,
  expertiseXp,
  killExpertise,
  raiderXp,
} from "../../../src/levels.ts";

const result = await inspect((page) =>
  page.evaluate(() => {
    const s = lab.scene,
      expertise = s.mercExpertise(),
      raids = s.raidSystem,
      levels = Array.from({ length: 300 }, (_, k) => k + 1);
    // A hired mercenary earns XP from a kill on the same map.
    const map = {},
      hired = s.mercenaries;
    s.mercenaries = [
      { creature: { type: "Druid", isDead: () => false, currentMap: map } },
      { creature: { type: "Bandit", isDead: () => true, currentMap: map } },
    ];
    const kills = [0, 1, 16].map((tiers) => {
      raids.getTiersBeatenEver = () => tiers;
      const before = [expertise.xp("Druid"), expertise.xp("Bandit")];
      s.grantMercExpertiseXP({ currentMap: map }, 1000);
      return [
        expertise.xp("Druid") - before[0],
        expertise.xp("Bandit") - before[1],
      ];
    });
    delete raids.getTiersBeatenEver;
    s.mercenaries = hired;
    return {
      kills,
      raider: levels.map((l) => s.gameSystem.computeLevelUpCost(l)),
      expertise: levels.map((l) => expertise.levelCost("Druid", l)),
      heals: [0, 10, 100].map((damage) =>
        s.combatSystem.getHealAmount({ damage }),
      ),
    };
  }),
);
result.raider.forEach((xp, k) => assert.equal(raiderXp(k + 1), xp));
result.expertise.forEach((xp, k) => assert.equal(expertiseXp(k + 1), xp));
assert.deepEqual(
  result.kills,
  [0, 1, 16].map((tiers) => [killExpertise(1000, tiers, 0), 0]),
);
assert.deepEqual(result.heals, [0, 10, 100].map(baseHeal));
