import { writeFileSync } from "node:fs";
import { inspect } from "./runtime.js";
import { party, prepare } from "./staging.js";

// Records the numbers players compare with their own party, for every boss
// fight, and writes them to src/fightNumbers.ts. Run it again when a new game
// version changes a boss.
//
// Ten raiders without gear fight for five minutes while nobody can die. Each
// fight runs with normal HP and with very little HP. Hits that take a share of
// a raider's HP only show up in the first, so the two can be told apart.
const rounds = 3;
// Dies once and comes back stronger. Boss Enrage counts from zero for the
// second form, so that one decides how much damage a party needs.
const secondForms = { raid_woodLog: 12e12 };

async function record([party, raid, bosses, health, leastHp]) {
  const isBoss = (c) => bosses.includes(c?.type) && c.maxHp >= leastHp;
  recruit(
    party.map(([type, , own], i) => [
      type,
      [],
      i === 0 ? ["SkillbookTauntActive", "SkillbookSavingThrow"] : own,
    ]),
  );
  const s = lab.scene;
  if (!s.deployRaidFromActivity(raid)) throw Error("Could not start " + raid);
  for (let n = 0; n < 360 && !s.activeInstance.raidPopulated; n++)
    await new Promise(requestAnimationFrame);
  let time = 0,
    start,
    healed = 0,
    stranger = false;
  const hits = [];
  // Every loss of HP counts and is given back at once.
  const watch = (creature, level, change) =>
    Object.defineProperty(creature, "hp", {
      configurable: true,
      enumerable: true,
      get: level,
      set: (value) => start !== undefined && change(value - level()),
    });
  for (const { creature } of s.raiders) {
    const maxHp = creature.maxHp * health;
    Object.defineProperty(creature, "maxHp", {
      configurable: true,
      enumerable: true,
      get: () => maxHp,
      set() {},
    });
    watch(
      creature,
      () => maxHp,
      (change) => {
        if (change < 0 && !stranger) {
          const amount = -change / creature.defenseModifier;
          hits.push({ at: time - start, amount, share: -change / maxHp });
        }
      },
    );
  }
  // Boss Enrage counts from the first HP a boss loses, so it stays at full HP
  // until then. After that it has room to heal.
  const foes = new Set();
  const watchBosses = () => {
    for (const { creature: foe } of s.activeInstance.monsters) {
      if (foes.has(foe) || !isBoss(foe)) continue;
      foes.add(foe);
      watch(
        foe,
        () => foe.maxHp * (start === undefined ? 1 : 0.6),
        (change) => (healed += Math.max(0, change)),
      );
    }
  };
  watchBosses();
  // Guards, summoned enemies and other bosses may land a hit before they die.
  // Those hits don't belong to this fight.
  for (const method of ["applyDamage", "applyDamageInternalWithoutSkill"]) {
    const real = s.combatSystem[method].bind(s.combatSystem);
    s.combatSystem[method] = (...args) => {
      if (args.slice(0, 2).some((c) => foes.has(c))) start ??= time;
      const before = stranger;
      stranger =
        !foes.has(args[0]) &&
        s.activeInstance.monsters.some((m) => m.creature === args[0]);
      try {
        return real(...args);
      } finally {
        stranger = before;
      }
    };
  }
  while (time < 900 && !(time - start >= 300)) {
    // Guards and summoned enemies die at once.
    for (const { creature } of s.activeInstance.monsters)
      if (!foes.has(creature)) creature.hp = Math.min(creature.hp, 1);
    run(1 / 20);
    time += 1 / 20;
    watchBosses();
    if (Math.round(time * 20) % 200 === 0)
      await new Promise(requestAnimationFrame);
  }
  if (start === undefined) throw Error("Nobody reached " + bosses);
  const calm = hits.filter((h) => h.at < 175),
    hardest = calm.reduce((a, b) => (b.amount > a.amount ? b : a));
  return {
    need: ([...foes].reduce((sum, c) => sum + c.maxHp, 0) + healed) / 300,
    hit: hardest.amount,
    share: hardest.share,
    taken: calm.reduce((sum, h) => sum + h.amount, 0) / 175,
  };
}

const fights = await inspect((page) =>
  page.evaluate(() =>
    Array.from({ length: 28 }, (_, raid) => {
      const { name, encounters, bossTypes } = lab.raidDef(raid);
      return (encounters ?? [bossTypes]).map((e) => ({
        raid,
        name,
        bosses: [...new Set([e].flat(3))].sort(),
      }));
    }).flat(),
  ),
);
const file = "src/fightNumbers.ts",
  only = process.argv[2],
  done = new Set();
const result = only ? (await import("../../" + file)).fightNumbers : {};
for (const { raid, name, bosses } of fights) {
  const key = name + "/" + bosses.join("+");
  if (done.has(key) || !key.includes(only ?? "")) continue;
  done.add(key);
  const play = (health) =>
    inspect(async (page) => {
      await page.evaluate(prepare);
      return page.evaluate(record, [
        party,
        raid,
        bosses,
        health,
        secondForms[bosses[0]] ?? 0,
      ]);
    });
  const runs = [];
  for (let i = 0; i < rounds; i++) runs.push(await play(0.05));
  const normal = await play(1);
  const top = (field) => Math.max(...runs.map((r) => r[field]));
  const taken = runs.map((r) => r.taken).sort((a, b) => a - b);
  result[key] = {
    need: Math.ceil(Math.max(top("need"), normal.need)),
    hit: Math.round(top("hit")),
    taken: Math.round(taken[1]),
    ...(normal.hit > top("hit") * 1.02 && {
      share: Math.round(normal.share * 100) / 100,
    }),
  };
  console.log(
    key,
    JSON.stringify(result[key]),
    "taken " + taken.map(Math.round).join(" "),
    "normal HP " + JSON.stringify(normal),
  );
}
writeFileSync(
  file,
  "// Written by reader/engine/key-numbers.mjs.\nexport const fightNumbers = " +
    JSON.stringify(result, null, 2) +
    ";\n",
);
