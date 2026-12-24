import { inspect } from "./runtime.js";
import { party, prepare } from "./staging.js";

// Records the boss fights behind the numbers in src/BossGuide.tsx. Run it
// again when a new game version changes a boss or one of these skills.
//
// A steady stream of damage hits the boss while ten raiders without gear use
// their skills. Nobody dies, so every recording shows the same fight. Pass a
// part of a name to record only those fights.
const taunt = "SkillbookTauntActive",
  cry = "SkillbookChallengingCry",
  save = "SkillbookSavingThrow",
  shots = { Archer: ["SkillbookCalmingShot"] },
  blow = ["SkillbookMightyBlowLevel1"],
  one = { 0: [taunt], 1: blow, 2: blow },
  all = { Warrior: [taunt] },
  shared = ["GroupTauntUpgrade"];
const trio = (kind) => [1, 2, 3].map((n) => kind + n);
// Finds out whether the boss dies before 5:00 with this damage per second.
const needs = (name, raid, bosses, damages, setup) =>
  damages.map((damage) => ({ name, raid, bosses, damage, ...setup }));
// Records who gets hurt, before damage reduction.
const hurts = (name, raid, bosses, books, upgrades = []) => ({
  name,
  raid,
  bosses,
  books,
  upgrades,
  seconds: 200,
});
const tomb = "tombofthepharao",
  castle = "castleOfTheUndying",
  coast = "winterRaid";
const recordings = [
  ...needs("anubis", tomb, ["anubis"], [20000, 21000, 22000]),
  ...needs("anubis, Brian", tomb, ["anubis"], [22000, 23000], {
    mercenaries: ["HolyWarrior"],
  }),
  ...needs("anubis, Vikar", tomb, ["anubis"], [27000, 28000], {
    mercenaries: ["Necromancer"],
  }),
  ...needs("zombie", castle, ["zombieboss"], [1800, 1900]),
  hurts("zombie, taunt", castle, ["zombieboss"], { 0: [taunt] }),
  hurts("zombie, cry", castle, ["zombieboss"], { 0: [taunt, cry] }),
  hurts("zombie, group taunt", castle, ["zombieboss"], all, shared),
  ...needs("vampire", castle, ["vampireboss"], [4000, 4250]),
  ...needs("vampire, shots", castle, ["vampireboss"], [3500, 4250], {
    books: shots,
  }),
  ...needs(
    "vampire, saved shots",
    castle,
    ["vampireboss"],
    [3250, 3500, 3600, 3750],
    {
      books: shots,
      upgrades: ["RemoveBuffsActive"],
    },
  ),
  ...needs("werewolf", castle, ["werewolfboss"], [2300, 2400]),
  hurts("werewolf, taunt", castle, ["werewolfboss"], { 0: [taunt] }),
  hurts("werewolf, 2 taunts", castle, ["werewolfboss"], {
    0: [taunt],
    1: [taunt],
  }),
  hurts(
    "werewolf, 2 taunts, group taunt",
    castle,
    ["werewolfboss"],
    { 0: [taunt], 1: [taunt] },
    shared,
  ),
  hurts("werewolf, saving throw", castle, ["werewolfboss"], {
    0: [taunt],
    1: [save],
  }),
  ...["ox", "wolfman", "lizard"].flatMap((kind) => [
    hurts(kind + ", taunt", coast, trio(kind), one),
    hurts(kind + ", group taunt", coast, trio(kind), all, shared),
  ]),
];

async function record([party, recording]) {
  const {
    raid,
    bosses,
    damage,
    seconds = 300,
    books = {},
    upgrades = [],
    mercenaries = [],
  } = recording;
  recruit(
    party.map(([type, , own], i) => [type, [], books[i] ?? books[type] ?? own]),
  );
  const s = lab.scene;
  for (const name of upgrades) {
    s.permanentUpgradeSystem.setPoints(1e5);
    if (
      !s.aiUpgradeSystem.unlockUpgrade(name) ||
      !s.aiUpgradeSystem.activateUpgrade(name)
    )
      throw Error("Could not activate " + name);
  }
  const hired = mercenaries.map((id) => {
    const { x, y } = s.raiders[0].creature.getPosition();
    const { def } = s.mercenarySystem.getMercenary(id);
    return s.spawnMercenary(def, Math.floor(x / 24), Math.floor(y / 24))
      .creature;
  });
  const mine = [...s.raiders.map((r) => r.creature), ...hired];
  if (!s.deployRaidFromActivity(lab.raidIndex(raid))) throw Error(raid);
  for (let n = 0; n < 360 && !s.activeInstance.raidPopulated; n++)
    await new Promise(requestAnimationFrame);

  const c = s.combatSystem,
    taken = new Map(mine.map((creature) => [creature, 0]));
  let time = 0,
    start;
  // The hits land as usual, so Rage and other effects work, but nobody loses
  // HP to them. That includes summons.
  for (const [method, from, to, amount] of [
    ["applyDamage", 0, 1, 2],
    ["applyDamageInternalWithoutSkill", 0, 1, 2],
  ]) {
    const real = c[method].bind(c);
    c[method] = (...args) => {
      const target = args[to],
        boss = bosses.includes(target?.type);
      const enemy = s.activeInstance.monsters.some(
        (m) => m.creature === target,
      );
      if (!(args[amount] > 0) || !target || (enemy && !boss))
        return real(...args);
      if (boss || bosses.includes(args[from]?.type)) start ??= time;
      if (taken.has(target) && start !== undefined)
        taken.set(target, taken.get(target) + args[amount]);
      const { hp } = target;
      target.hp = 1e12;
      const result = real(...args);
      target.hp = hp;
      return result;
    };
  }
  const living = () =>
    s.activeInstance.monsters
      .map((m) => m.creature)
      .filter((m) => !m.isDead() && bosses.includes(m.type));
  while (time < 900 && !(time - start > seconds)) {
    // Guards on the way die at once. In the fight, only the boss counts when
    // it is about the damage a party needs.
    for (const { creature } of s.activeInstance.monsters)
      if (!bosses.includes(creature.type) && (damage || start === undefined))
        creature.hp = Math.min(creature.hp, 1);
    const [boss] = living();
    if (start !== undefined && damage) {
      boss.hp -= damage / 20;
      if (boss.hp <= 0) return { killed: Math.round(time - start) };
    }
    run(1 / 20);
    time += 1 / 20;
    if (Math.round(time * 20) % 200 === 0)
      await new Promise(requestAnimationFrame);
  }
  if (start === undefined) throw Error("Nobody reached " + bosses);
  if (damage) return { killed: null };
  const rate = (warrior) =>
    [...taken]
      .filter(([creature]) => (creature.type === "Warrior") === warrior)
      .map(([, sum]) => Math.round(sum / (time - start)))
      .sort((a, b) => b - a);
  return { warriors: rate(true), others: rate(false) };
}

for (const recording of recordings) {
  const { name, damage } = recording;
  if (!name.includes(process.argv[2] ?? "")) continue;
  const result = await inspect(async (page) => {
    await page.evaluate(prepare);
    return page.evaluate(record, [party, recording]);
  });
  console.log(
    name + ":",
    damage
      ? damage +
          " damage per second " +
          (result.killed ? "kills after " + result.killed + " s" : "is too low")
      : "damage per second on Warriors " +
          result.warriors.join(", ") +
          ", on others " +
          result.others.join(", "),
  );
}
