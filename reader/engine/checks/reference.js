import { specialties, eventGold } from "../../../src/adventureTalents.ts";
import { inspect } from "../runtime.js";
import assert from "node:assert/strict";

const result = await inspect((page) =>
  page.evaluate((ids) => {
    const scene = lab.scene;
    const r = new scene.raidSystem.constructor();
    const events = [];
    const tick = () =>
      scene.raid.tickRaidCooldown.call({
        deps: {
          systems: () => ({ raidSystem: r }),
          restartRunningRaidAtCooldownExpiry: () => events.push("restart"),
        },
        reopenAllRaids: () => r.resetCooldownAndReopenAllRaids(),
        refreshRaidSelect: () => events.push("refresh"),
        tickStuckRaid: () => {},
      });
    const state = () => [
      r.getRemainingCooldown(),
      r.isRaidOnCooldown(1),
      r.isRaidOnCooldown(2),
    ];
    r.activateCooldown();
    const timer = [state()];
    r.markCleared(1);
    r.getTimer().changeTime(3300);
    r.activateCooldown();
    r.markCleared(2);
    timer.push(state());
    r.getTimer().changeTime(300);
    tick();
    timer.push(state());
    r.getTimer().changeTime(0.1);
    tick();
    timer.push(state());
    const { Br, Lr, Rr, Fr, Pr, jr, Ur } = lab.mastery;
    const archive = scene.eternalArchive;
    const boss = { key: "Crypt", type: "skeletor", kind: "boss", count: 1 };
    const guard = { ...boss, kind: "guard", count: 4 };
    scene.buildingCounts.set(Ur, 1);
    for (let i = 0; i < 50; i++) archive.recordDefeat(boss.key, boss.type);
    const read = () => [
      archive.defeats(boss.key, boss.type),
      scene.archiveLevelBonus(boss, "damage"),
      scene.archiveLevelBonus(boss, "gold"),
    ];
    const switches = [read()];
    archive.setBonusOn(boss.key, boss.type, "damage", false);
    archive.recordDefeat(boss.key, boss.type);
    switches.push(read());
    archive.setBonusOn(boss.key, boss.type, "damage", true);
    switches.push(read());
    const mastery = {
      switches,
      max: jr().atMax,
      levels: [
        Fr(guard, 3),
        Fr(guard, 4),
        Pr(guard),
        Pr({ ...boss, count: 2 }),
      ],
      steps: [
        Rr(boss, 49),
        Rr(boss, 50),
        Rr({ ...boss, count: 2 }, 99),
        Rr(boss, 2000),
      ],
      speed: [Br(1), Br(150)],
      cap: [Lr("damage", boss, 1000), Lr("damage", guard, 4000)],
    };
    const { uS, AS, kS, HYe, zYe, sXe, SS, JS } = lab.adventure;
    const talents = ids.map((id) => {
      const type = uS(id);
      const bonus = zYe(type);
      return {
        name: AS("own", type),
        bonus,
        rolls: [0, 0.9, 0.99].map(
          (value) => sXe(10, 0, value, SS(), bonus).roll,
        ),
        ranks: [1, 100].map((level) => kS("own", type, level, SS(), id).level),
      };
    });
    const payouts = Array.from({ length: 10 }, (_, i) => {
      const talentGoldPct = HYe(i + 1, SS(), "own");
      return JS(
        { gold: 10 },
        { deepPct: 0, lootX: 1, luckPct: 0, hourPrice: 1000, talentGoldPct },
        SS(),
        () => 0,
      ).gold;
    });
    const { aW, iW, nW, tW, ZU } = lab.tierLoot;
    const artifactRates = Array.from({ length: 16 }, (_, i) => {
      const level = i + 1;
      const chance = ({ tier, chance, boost }) =>
        nW(tier, chance, boost).artifact;
      const current = aW(level);
      const boss = iW(level, level, level);
      return {
        current: chance(current),
        boss: boss.map(chance),
        boosted: chance(aW(level, 1.5)),
        earlier: level === 1 ? [] : iW(level, level - 1, level, 2).map(chance),
        boundary: [0.99999, 1].map(
          (f) =>
            tW(
              (f * current.chance) / 100,
              current.chance,
              current.boost,
              ZU(level),
            ) === "artifact",
        ),
      };
    });
    // Cross the two-piece threshold with one raider and one tower slot.
    const actor = scene.raiders[0].creature;
    const piece = lab.makeItem(lab.item("SetOfTheSealerWarrior2hAxe"));
    piece.modifiers = [];
    scene.loadout.applyItemModifiers(actor, piece);
    const base = actor.damage;
    const tower = [["SetOfTheSealerArcherBowString"], []].map((ids) => {
      scene.clicker.restoreEquipment(ids);
      return actor.damage - base;
    });
    return { timer, events, mastery, talents, payouts, artifactRates, tower };
  }, Object.keys(specialties)),
);
assert.deepEqual(result.tower, [3, 0]);
assert.deepEqual(result.timer, [
  [3600, false, false],
  [300, true, true],
  [0, true, true],
  [-1, false, false],
]);
assert.deepEqual(result.events, ["refresh", "restart"]);
assert.deepEqual(result.mastery, {
  switches: [
    [50, 1.25, 5],
    [51, 0, 5.1],
    [51, 1.275, 5.1],
  ],
  max: {
    boss: { damage: 25, gold: 100, xp: 100, drops: 1 },
    guard: { damage: 250, gold: 500, xp: 1000 },
  },
  levels: [0, 1, 1000, 2000],
  steps: [0, 5, 0, 100],
  speed: [1, 100],
  cap: [25, 250],
});
assert.deepEqual(
  result.talents,
  Object.values(specialties).map((name) => {
    const bonus = ["Heist", "Infiltration"].includes(name) ? 1 : 0;
    return { name, bonus, rolls: [1 + bonus, 19 + bonus, 20], ranks: [1, 10] };
  }),
);
assert.deepEqual(
  result.payouts,
  Array.from({ length: 10 }, (_, i) => 100 + eventGold(i + 1)),
);
for (const [i, rate] of result.artifactRates.entries()) {
  assert.deepEqual(rate.boundary, [true, false]);
  assert.deepEqual(rate.boss, [rate.current]);
  assert.ok(Math.abs(rate.current - 1 / 500000) < 1e-14);
  assert.ok(Math.abs(rate.boosted - rate.current * 1.5) < 1e-14);
  assert.deepEqual(rate.earlier, i ? [rate.current, rate.current * 2] : []);
}
