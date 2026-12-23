import { data, researchModifier } from "../src/rules.ts";
import { test } from "node:test";
import assert from "node:assert/strict";
import {
  criticalOutcome,
  statKeys,
  statNotes,
  sourcesFor,
  relatedSkills,
} from "../src/statGuide.ts";
import {
  value,
  bookFamilies,
  items,
  fresh,
  stats,
  sets,
  setBonuses,
} from "../src/rules.ts";
import { skillEffects } from "../src/skillEffects.ts";
import { matchesGear } from "../src/equipment.ts";
test("stat sources match the equipment filters and related ability families", () => {
  assert.deepEqual(Object.keys(statNotes).sort(), [...statKeys].sort());
  for (const key of statKeys) {
    const { gear, bonuses, upgrades } = sourcesFor(key);
    assert.ok(gear.length + bonuses.length + upgrades.length > 0);
    assert.deepEqual(
      gear,
      Object.keys(items).filter((id) => matchesGear(items[id], [key])),
    );
    for (const effect of relatedSkills[key] ?? [])
      for (const skill of skillEffects[effect])
        assert.ok(bookFamilies.has(skill), skill);
  }
});

import { activeGrants, grantedSkills } from "../src/setSkills.ts";
test("Set grants activate across raiders and match the game's Autohit tooltip flags", () => {
  const p = fresh();
  for (const grant of grantedSkills) {
    const row = setBonuses(grant.set).find((b) => b.stat === grant.id)!;
    const tooltip = data.cards[grant.set.ids[0]].filter(
      (r) => r.part === "bonus",
    )[grant.set.effects.findIndex((b) => b.stat === grant.id)];
    assert.equal(grant.autohit, tooltip.text.includes("'Autohit'"));
    assert.ok(row.skillName && row.text.includes(row.skillName));
  }
  assert.equal(grantedSkills.filter((g) => g.autohit).length, 2);
  const [one, two] = sets.SetOfArcaneManufactory.ids;
  p.roster[0].gear[0] = one;
  assert.equal(activeGrants(p, "Mage").length, 0);
  p.roster[3].gear[0] = two;
  assert.deepEqual(
    activeGrants(p, "Mage").map((g) => g.autohit),
    [true, false],
  );
  assert.equal(activeGrants(p, "Warrior").length, 0);
});

test("critical bonuses stack additively and only roll the fractional chance", () => {
  for (const [chance, bonus, base, extraChance, upper] of [
    [0, 1, 1, 0, 1],
    [0.01, 1, 1, 0.01, 2],
    [1, 1, 2, 0, 2],
    [1.25, 1, 2, 0.25, 3],
    [2, 1.5, 4, 0, 4],
    [2.5, 1.5, 4, 0.5, 5.5],
    [0.5, 0, 1, 0, 1],
  ])
    assert.deepEqual(criticalOutcome(chance, bonus), {
      base,
      extraChance,
      upper,
    });
});

test("two Archer cooldown items stack with both party reductions independently of WAIR", () => {
  const party = fresh();
  const archer = party.roster.find((a) => a.role === "Archer")!;
  const mage = party.roster.find((a) => a.role === "Mage")!;
  const warrior = party.roster.find((a) => a.role === "Warrior")!;
  const cooldown = () =>
    Math.round(stats(party, archer).COOLDOWN_MODIFIER * 1000);
  assert.equal(cooldown(), 1000);
  archer.gear[0] = "Tier11RareArcherItem1";
  archer.gear[1] = "Tier11RareArcherItem4";
  assert.equal(cooldown(), 900);
  mage.gear[0] = "Tier11MageSetItem1";
  mage.gear[1] = "Tier11MageSetItem2";
  assert.equal(cooldown(), 800);
  mage.gear[2] = "Tier12ItemSetMage";
  warrior.gear[0] = "Tier12ItemSetWarrior";
  party.wair = 10;
  assert.equal(cooldown(), 675);
  assert.equal(stats(party, warrior).COOLDOWN_MODIFIER, 0.775);
});

test("damage taken stops at 10% for both stacked equipment and a single high WAIR item", () => {
  const party = fresh(),
    actor = party.roster[0],
    id = "Tier15UncommonBeardHelmetGrey";
  const defense = items[id].mods.find((m) => m[0] === "ALL_DEFENSE_MODIFIER")!;
  assert.ok(Math.abs(value(defense, 18) - 0.118) < 1e-10);
  assert.ok(researchModifier(defense, 25) < 0);
  for (const rank of [19, 22, 25]) assert.equal(value(defense, rank), 0.1);
  party.wair = 5;
  actor.gear.fill(id);
  assert.equal(stats(party, actor).ALL_DEFENSE_MODIFIER, 0.1);
  for (const item of Object.values(items))
    for (const [key, n, op] of item.mods)
      if (key === "ALL_DEFENSE_MODIFIER") assert.ok(op === "EXP" && n <= 1);
});

test("minimum energy stacks without WAIR while self-healing and energy gain scale", () => {
  const p = fresh(),
    a = p.roster[0];
  a.gear = [
    "Tier9RareWarriorItem6",
    "Tier2RareWarriorAxe",
    "Tier9RareWarriorItem7",
    "FrozenCoastAmuletOfHonor",
  ];
  for (const [rank, heal, gain] of [
    [0, 1.1, 1.54],
    [5, 1.15, 1.81],
  ]) {
    p.wair = rank;
    const result = stats(p, a);
    assert.equal(result.MIN_ENERGY, 14);
    assert.equal(result.SELF_HEAL, heal);
    assert.equal(result.ENERGY_GAIN, gain);
  }
});

test("Sealer bonuses add together before flat Warrior energy gain from gear", () => {
  const p = fresh();
  p.wair = 3;
  const gear = [
    ...sets.SetOfTheSealer.ids,
    ...sets.SetOfTheSealer2.ids,
    "Tier9RareWarriorItem7",
  ];
  for (const a of p.roster)
    a.gear = gear.filter((id) => items[id].allowed.includes(a.role));
  const warrior = p.roster[0];
  assert.ok(Math.abs(stats(p, warrior).ENERGY_GAIN - 3.902) < 1e-10);
  warrior.gear.reverse();
  assert.ok(Math.abs(stats(p, warrior).ENERGY_GAIN - 3.902) < 1e-10);
});
