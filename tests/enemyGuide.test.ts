import test from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { data, raids } from "../src/rules.ts";
import { enemy } from "../src/index.ts";
import {
  guide,
  encounterAbilities,
  encounterLayout,
} from "../src/enemyGuide.ts";

test("Every raid enemy has its complete game guide and searchable abilities", () => {
  const types = new Set(raids.flatMap((r) => r.spawns.map((s) => s.type)));
  assert.deepEqual(new Set(Object.keys(guide)), types);
  assert.equal(types.size, 110);
  assert.equal(Object.values(guide).flat().length, 226);
  for (const r of raids)
    for (const s of r.spawns) {
      const list = encounterAbilities(s);
      assert.deepEqual(
        list.map((a) => a.title).sort(),
        [...(data.abilities as Record<string, string[]>)[s.type]].sort(),
      );
      for (const a of list) {
        assert.ok(
          enemy(r.id, s.type).terms.includes(a.title.toLowerCase()),
          a.title,
        );
        assert.ok(a.basic || a.description);
        if (a.icon)
          assert.ok(existsSync("public/art/" + a.icon + ".png"), a.icon);
        else assert.equal(a.title, "Rain of Life");
        for (const n of [a.first, a.cooldown, a.amount])
          assert.ok(n === null || (Number.isFinite(n) && n >= 0));
        for (const m of a.summons)
          assert.ok(m.name && m.hp && m.damage != null);
      }
    }
});
test("Use encounter damage even when the generic monster has a different attack", () => {
  const spawn = raids
    .find((r) => r.id === "TheManlyRaid2")!
    .spawns.find((s) => s.type === "raid_woodLog" && s.loot.length > 0)!;
  assert.equal(
    encounterAbilities(spawn).find((a) => a.basic)?.amount,
    95000000,
  );
  const harpy = raids
    .find((r) => r.id === "WoodsRaid")!
    .spawns.find((s) => s.type === "harpy")!;
  const ray = encounterAbilities(harpy)[0];
  assert.deepEqual(
    [ray.title, ray.first, ray.cooldown, ray.amount, ray.ticks, ray.drain],
    ["Green Ray", 5, 30, 225, 5, 15],
  );
});

test("Wrath of Yggdrasil replaces the wood log on the same tile", () => {
  const raid = raids.find((r) => r.id === "TheManlyRaid2")!;
  const { markers, replacement } = encounterLayout(raid.spawns);
  const first = markers.filter((s) => s.type === "raid_woodLog");
  assert.equal(first.length, 1);
  assert.equal(first[0].loot.length, 0);
  assert.equal(replacement.loot.length, 5);
  assert.equal(guide.raid_woodLog[0].secondPhase?.amount, replacement.damage);
  assert.equal(guide.raid_woodLog[0].secondPhase?.cooldown, 1 / 1.5);
});

import { abilityDetails } from "../src/abilityPresentation.ts";
test("Every enemy ability has a distinct link, including repeated casts", () => {
  for (const raid of raids)
    for (const spawn of raid.spawns) {
      const moves = abilityDetails(spawn);
      assert.equal(new Set(moves.map((m) => m.fragment)).size, moves.length);
      for (const move of moves)
        assert.match(move.fragment, /^ability-[a-z0-9-]+$/);
    }
});

test("Bigtree can hit the same raider repeatedly and stack summons", () => {
  const tree = raids
    .find((r) => r.id === "WoodsRaid")!
    .spawns.find((s) => s.type === "bigtree")!;
  const details = abilityDetails(tree);
  assert.match(
    details.find((a) => a.title === "Rain of Thorns")!.description,
    /all 3 hit the same raider, they deal 240 damage/,
  );
  assert.match(
    details.find((a) => a.title === "Saplings")!.description,
    /Earlier ones stay.*one thorn for 70 damage/,
  );
});

test("Only attacks that register hostile zones get avoidance advice", () => {
  const found = new Map<string, number[]>();
  for (const raid of raids)
    for (const spawn of raid.spawns) {
      for (const move of encounterAbilities(spawn)) {
        if (!move.zone) continue;
        assert.ok(move.amount && move.ticks);
        assert.equal(Boolean(move.drain), move.zone === "beam");
        found.set(spawn.type + "/" + move.title, [
          move.ticks,
          Number((move.amount / move.ticks).toFixed(2)),
        ]);
      }
    }
  assert.deepEqual(Object.fromEntries(found), {
    "harpy/Green Ray": [5, 45],
    "pharao/Ancient Laser": [5, 1120],
    "iceElemental/Ice Shard AOE": [5, 250],
    "metalElemental/Ice Shard AOE": [5, 300],
    "lavaElemental/Magma AOE": [20, 240],
    "metalElemental/Magma AOE": [12, 250],
    "fireal/Firebomb": [10, 94.95],
  });
});

test("Damage attached on cast never offers a walk-out counter", () => {
  const attached = Object.entries(guide).flatMap(([type, list]) =>
    list
      .filter((a) => a.selectedAtCast)
      .map((a) => {
        assert.equal(a.zone, undefined);
        return [type, a.selectedAtCast];
      }),
  );
  assert.deepEqual(Object.fromEntries(attached), {
    brother1: "area",
    brother2: "area",
    dragonling: "map",
    highpriest: "map",
    yeti: "map",
  });
});
test("Summons describe limits per type and the nest’s pre-wave check", () => {
  for (const [type, pattern] of Object.entries({
    botanist: /only replaces plants/,
    druid: /two of each at once/,
    raid_penguinNest:
      /Up to five penguins.*until ten are alive.*first six count/,
  })) {
    const actor = raids.flatMap((r) => r.spawns).find((s) => s.type === type)!;
    const wave = abilityDetails(actor).find((a) => a.summons.length)!;
    assert.match(wave.description, pattern);
    assert.ok(!wave.stats.some((s) => s.label === "Monsters"));
  }
});

import { linkedBoss, pairTable } from "../src/enemyGuide.ts";
import { searchPages } from "../src/index.ts";
test("Only linked partners share damage, including no link on the Icy Caverns copy", () => {
  const pairs = raids.flatMap((r) =>
    r.spawns.flatMap((s) => {
      const partner = linkedBoss(r.id, s.type);
      if (!partner) {
        assert.equal(pairTable(r, s), undefined);
        return [];
      }
      const table = pairTable(r, s);
      assert(table?.loot.length);
      assert.equal(
        table,
        pairTable(
          r,
          r.spawns.find((other) => other.type === partner)!,
        ),
      );
      assert.ok(r.spawns.some((v) => v.type === partner));
      assert.equal(linkedBoss(r.id, partner), s.type);
      return [s.type];
    }),
  );
  assert.deepEqual(pairs.sort(), [
    "banishedOrc1",
    "banishedOrc2",
    "blue_witch",
    "green_witch",
  ]);
});
test("Form-specific search reaches the transformation and hides engine duration sentinels", () => {
  for (const [term, type, text] of [
    ["Suck Blood", "vampireboss", /rest of the fight/],
    ["Druid Bear", "druid", /15 seconds/],
  ] as const) {
    const move = abilityDetails(
      raids.flatMap((r) => r.spawns).find((s) => s.type === type)!,
    ).find((a) => a.title.includes("Transformation"))!;
    assert.match(move.description, text);
    if (type === "druid") {
      assert.match(move.description, /\+2% damage for 5 seconds/);
      assert.match(move.description, /doesn't stack/);
      assert.match(move.description, /already there stay/);
    }
    if (type === "vampireboss") {
      assert.match(move.description, /4 to 6 times/);
      assert.match(
        move.description,
        /175 damage to every raider and mercenary/,
      );
      assert.match(move.description, /heals the bat for 3,500 HP/);
      assert.doesNotMatch(move.description, /17,500/);
    }
    assert.ok(!move.stats.some((s) => s.label === "Turns back after"));
    assert.ok(
      searchPages(term).some((page) =>
        page.path.endsWith(type + "/#" + move.fragment),
      ),
    );
  }
});

test("Lavrador uses the combat timer without mutating the extracted guide", () => {
  const boss = raids
    .flatMap((r) => r.spawns)
    .find((s) => s.type === "lavrador")!;
  const duration = (list: typeof guide.lavrador) =>
    list
      .find((a) => a.title === "Enrage")!
      .stats.find((s) => s.label === "Duration")?.value;
  assert.equal(duration(abilityDetails(boss)), "10 seconds");
  assert.equal(duration(guide.lavrador), "59 minutes");
});

test("Repeated attacks keep fractional damage until after the last hit", () => {
  const found: Record<string, number[]> = {};
  for (const raid of raids)
    for (const spawn of raid.spawns)
      for (const a of abilityDetails(spawn)) {
        if (!a.selectedAtCast) continue;
        assert.ok(a.ticks && a.amount);
        assert.equal(
          a.stats.some((s) => s.label === "Hits"),
          false,
        );
        assert.match(a.damageText, /in total/);
        found[spawn.type] = [a.ticks, a.amount / a.ticks, a.amount];
      }
  assert.deepEqual(found, {
    brother1: [5, 30, 150],
    brother2: [5, 30, 150],
    dragonling: [5, 120, 600],
    highpriest: [5, 40, 200],
    yeti: [15, 97.5, 1462.5],
  });
});

test("Only the Pharao’s beam warns about Crowd Stun", () => {
  for (const type of ["pharao", "harpy"]) {
    const actor = raids.flatMap((r) => r.spawns).find((s) => s.type === type)!;
    const beam = abilityDetails(actor).find((a) => a.zone === "beam")!;
    assert.equal(beam.avoidance.includes("Crowd Stun"), type === "pharao");
  }
});

test("Enemy effects are explained before any counter advice and stay scoped to their caster", () => {
  for (const [type, title, pattern] of [
    ["oldWarrior", "Bulwark", /90% less/],
    ["oldWarrior", "Shield Block", /10% less/],
    ["oldPriest", "Protective Shield", /50% more damage/],
    ["oldPriest", "Rejuvenation", /457\.5 HP per second/],
    ["machineDemon", "Basic Heal", /55,050 HP to itself/],
    [
      "mummy_priest",
      "Basic Heal",
      /guard recovers 1,155 HP.*boss recovers 11,550 HP/,
    ],
    ["raid_banditMage", "Basic Heal", /10,000,050 HP/],
    ["raid_viking_mage", "Basic Heal", /260,000,050 HP/],
    ["oldPriest", "Basic Heal", /3,050 HP/],
    ["oldPriest", "Flash Heal", /3,050 HP/],
    ["oldPriest", "Great Heal", /30,500 HP/],
    ["oldPriest", "AOE Heal", /457\.5 HP/],
    ["oldWarrior", "War Cry", /heal 10% more/],
    ["oldBerserker", "War Cry", /heal 10% more/],
    ["anubis", "Life Steal AOE", /5,000 HP for each.*50,000 HP.*Boss Enrage/],
    ["sawMonster", "Recharge", /2.5 times.*Charged.*2.1 times/],
  ] as const) {
    const spawn = raids.flatMap((r) => r.spawns).find((s) => s.type === type)!;
    const move = abilityDetails(spawn).find((a) => a.title === title)!;
    assert.match(move.description, pattern);
  }
  assert.doesNotMatch(
    guide.oldPriest.find((a) => a.title === "Protective Shield")!.description,
    /50% more/,
  );
});

test("Combined ability explanations preserve each original link and cover only verified pairs", () => {
  const pairs = new Set<string>();
  for (const raid of raids)
    for (const spawn of encounterLayout(raid.spawns).markers) {
      const details = abilityDetails(spawn);
      const ids = details.flatMap((a) =>
        a.alias ? [a.fragment, a.alias] : [a.fragment],
      );
      assert.equal(new Set(ids).size, guide[spawn.type].length);
      for (const a of details)
        if (a.alias) {
          pairs.add(spawn.type + "/" + a.title);
          assert.equal(a.alias, a.fragment + "-2");
        }
    }
  assert.deepEqual(
    pairs,
    new Set([
      "centaurboss/Multiple Shots",
      "oldArcher/Quick Shot",
      "ox2/Hit Streak",
      "wolfman3/Hit Streak",
      "wolfman1/Cleave",
      "lizard1/Cleave",
    ]),
  );
});

test("Show projectile overlap, clone stats and total damage on the correct caster", () => {
  const move = (type: string, title: string) =>
    abilityDetails(
      raids.flatMap((r) => r.spawns).find((s) => s.type === type)!,
    ).find((a) => a.title === title)!;
  assert.match(
    move("centaurboss", "Multiple Shots").description,
    /10%.*second volley.*same ones.*Both Centaurs/,
  );
  assert.match(
    move("oldArcher", "Quick Shot").description,
    /normal one.*triple damage.*own cooldown/,
  );
  assert.equal(
    move("oldArcher", "Quick Shot").damageText,
    "1,000 or 3,000 damage per shot",
  );
  assert.match(
    move("LordPumpkin", "Pumpkin Special").description,
    /each living raider.*never more clones/,
  );
  assert.deepEqual(move("LordPumpkin", "Pumpkin Special").summons, [
    {
      name: "Raider clone",
      hp: 37500000,
      damage: 80000,
      abilities: ["Basic Melee Attack"],
    },
  ]);
  assert.match(move("oneMouth", "Blow").damageText, /5 hits × 600 damage/);
  assert.match(
    move("banishedCow", "Rain of Daggers").description,
    /dagger.*all 10 hit the same raider, they deal 127,500/,
  );
  assert.match(
    move("raid_banditMage", "Magic Missiles").damageText,
    /30,000,000 in total/,
  );
});

test("Every listed enemy cost names its resource", () => {
  for (const raid of raids)
    for (const spawn of raid.spawns)
      for (const a of abilityDetails(spawn))
        for (const stat of a.stats)
          if (stat.label === "Cost to execute")
            assert.match(
              stat.value,
              / (Focus|Rage|Mana)$/,
              spawn.type + " " + a.title,
            );
});
