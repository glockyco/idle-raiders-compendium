import assert from "node:assert/strict";
import { inspect } from "./runtime.js";
import { prepare } from "./staging.js";

// Checks src/idleSkills.ts in the running game: which skills never hit a boss
// who fights alone, and that they do hit when three bosses fight together.
const kit = (hail) => [
  ["Warrior", [], ["SkillbookTauntActive", "SkillbookSavingThrow"]],
  ["Warrior", [], ["SkillbookAttackAOEPassive"]],
  [
    "Archer",
    [],
    [
      ...(hail > 0 ? ["SkillbookHailOfArrows"] : []),
      "SkillbookMultishotPassive",
    ],
  ],
  [
    "Archer",
    [],
    [
      ...(hail > 1 ? ["SkillbookHailOfArrows"] : []),
      "SkillbookMultishotPassive",
    ],
  ],
  ["Priest", [], []],
];
async function play([party, type]) {
  recruit(party);
  const s = lab.scene;
  let raid = -1;
  for (let i = 0; i < 28; i++)
    if (
      JSON.stringify(
        lab.raidDef(i).encounters ?? lab.raidDef(i).bossTypes,
      ).includes(type)
    )
      raid = i;
  if (raid < 0) throw Error("no raid with " + type);
  if (!s.deployRaidFromActivity(raid)) throw Error("could not start");
  for (let n = 0; n < 360 && !s.activeInstance.raidPopulated; n++)
    await new Promise(requestAnimationFrame);
  const keep = (c, factor) =>
    Object.defineProperty(c, "hp", {
      configurable: true,
      get: () => c.maxHp * factor,
      set() {},
    });
  for (const { creature } of s.raiders) {
    keep(creature, 1);
    // Energy never limits the test.
    Object.defineProperty(creature, "energyPoints", {
      configurable: true,
      get: () => 100000,
      set() {},
    });
  }
  const group = [lab.raidDef(raid).encounters ?? []]
    .flat(1)
    .map((e) => [e].flat(3))
    .find((e) => e.includes(type)) ?? [type];
  const seen = {},
    kept = new Set();
  let fought = 0;
  const real = s.combatSystem.attack.bind(s.combatSystem);
  s.combatSystem.attack = (from, to, ability, damage, ...rest) => {
    if (kept.has(to) && s.raiders.some((r) => r.creature === from)) {
      const title = ability?.title ?? ability?.name ?? "?";
      const own = from.ai?.combat?.target === to ? "own target" : "other enemy";
      const key = title + " > " + own;
      (seen[key] ??= { hits: 0, factor: +(damage / from.damage).toFixed(2) })
        .hits++;
    }
    return real(from, to, ability, damage, ...rest);
  };
  for (let t = 0; t < 700 && fought < 120; t += 0.05) {
    let alive = 0;
    for (const { creature: c } of s.activeInstance.monsters) {
      if (group.includes(c.type)) {
        if (!kept.has(c)) {
          kept.add(c);
          keep(c, 0.9);
        }
        if (c.ai?.combat?.target) alive++;
      } else if (!c.isDead()) c.hp = Math.min(c.hp, 1);
    }
    if (alive) fought += 0.05;
    run(1 / 20);
    if (Math.round(t * 20) % 200 === 0)
      await new Promise(requestAnimationFrame);
  }
  return {
    raid: lab.raidDef(raid).name,
    group,
    enemies: kept.size,
    fought: Math.round(fought),
    seen,
  };
}
async function hits(type, hail) {
  const { fought, seen } = await inspect(async (page) => {
    await page.evaluate(prepare);
    return page.evaluate(play, [kit(hail), type]);
  });
  assert.equal(fought, 120, type + " didn't fight for two minutes");
  console.log(type, "Archers with Hail of Arrows: " + hail, seen);
  return (title) =>
    Object.entries(seen).some(([key]) => key.startsWith(title + " > "));
}
const alone = await hits("metalElemental", 2);
assert(alone("Cleave"));
assert(!alone("Multiple Shots") && !alone("Hail of Arrows"));
const three = await hits("brother1", 2);
assert(three("Cleave") && three("Multiple Shots") && three("Hail of Arrows"));
assert(!(await hits("brother1", 1))("Hail of Arrows"));
