import test from "node:test";
import assert from "node:assert/strict";
import {
  data,
  mercs,
  raids,
  bookStatValue,
  fresh,
  rankBonus,
  rankLimit,
  stats,
  actor,
} from "../src/rules.ts";
import { product } from "../src/index.ts";
import {
  milestones,
  extra,
  summon,
  adventurePlans,
  adventureTalent,
  pelts,
  routeTo,
  resetCost,
} from "../src/progression.ts";

test("each mercenary has ordered expertise milestones for the current build", () => {
  assert.equal(Object.keys(milestones).length, 9);
  const totals: Record<string, number> = { "27366906": 2297, "27427371": 2308 };
  assert.equal(Object.values(milestones).flat().length, totals[data.build]);
  assert.deepEqual(Object.keys(milestones).sort(), [...mercs].sort());
  assert.deepEqual(mercs, Object.keys(data.mercNames).sort());
  for (const rows of Object.values(milestones)) {
    assert(
      rows.every(
        (m, i) => m.title.trim() && (!i || m.level >= rows[i - 1].level),
      ),
    );
    assert(rows.every((m) => m.text.trim() && m.level >= 1 && m.level <= 100));
  }
});
test("book families preserve ranks, compatible readers and prices", () => {
  assert.equal(data.mercBooks.length, 324);
  assert.equal(new Set(data.mercBooks.map((b) => b.id)).size, 228);
  const families = new Map<string, typeof data.mercBooks>();
  for (const b of data.mercBooks) {
    const key = b.owner + "/" + b.family;
    families.set(key, [...(families.get(key) ?? []), b]);
  }
  for (const rows of families.values()) {
    assert.equal(new Set(rows.map((b) => b.id)).size, 3);
    for (const b of rows)
      assert(
        milestones[b.owner] &&
          product(b.id) &&
          (data.resources[b.id].price ?? 0) > 0,
      );
  }
  assert.equal(bookStatValue("1.000%"), "1,000%");
  assert.equal(bookStatValue("-0,5 seconds"), "-0.5 seconds");
});
test("separate loot rolls and conditional summon pool", () => {
  assert.equal(extra.length, 28);
  assert.equal(
    extra.filter(
      (b) => b.type === "lizard2" && b.id === "LizardSkin" && b.chance === 0.1,
    ).length,
    3,
  );
  assert.equal(summon.length, 5);
  assert(Math.abs(summon.reduce((n, x) => n + x.weight, 0) - 1) < 1e-12);
  assert.equal(
    summon.find((b) => b.id === "Tier15ArtifactOilOfOlaf")?.weight,
    0.0012150668286755773,
  );
  assert.equal(adventurePlans.length, 30);
  assert.equal(pelts.length, 9);
  for (const row of [...extra, ...summon, ...adventurePlans])
    assert(product(row.id), row.id);
  for (const row of pelts)
    assert(product(row.item) && row.pelts > 0 && row.leather > 0);
});
test("raid prerequisites terminate and reset costs scale", () => {
  for (const r of raids) assert(!routeTo(r.id).includes(r.id));
  assert.equal(routeTo("TombOfThePharao")[0], "Crypt");
  assert.equal(resetCost(120), 1200);
});

test("upgrade totals match reload stats and the verified permanent rank limits", () => {
  const p = fresh();
  assert.equal(rankLimit("speed"), 10);
  assert.equal(rankLimit("energy"), 2);
  assert.equal(rankBonus("inn", 5), 0.1);
  assert.equal(rankBonus("priest", 2), 0.15);
  const a = actor("Priest");
  const base = stats({ ...p, priest: 0, armor: 0, speed: 0, energy: 0 }, a);
  const boosted = stats({ ...p, priest: 2, armor: 4, speed: 3, energy: 2 }, a);
  assert.equal(boosted.MAX_ENERGY, base.MAX_ENERGY + 20);
  assert.equal(boosted.ENERGY_REGENERATION, base.ENERGY_REGENERATION + 0.15);
  assert.equal(boosted.ALL_DEFENSE_MODIFIER, 0.96);
  assert.equal(boosted.MOVEMENT_SPEED, base.MOVEMENT_SPEED * 1.15);
});

test("current adventure rewards, prices and expertise unlocks agree with the reviewed game", () => {
  const series = (family: string, key: string) =>
    ["", "Uncommon", "Rare"].map(
      (s) =>
        data.mercBooks
          .find((b) => b.id === family + s)!
          .effects.find((e) => e.key === key)?.value ?? 0,
    );
  assert.deepEqual(
    series("MercBookDoubleOrNothing", "advGoldRolls"),
    [1, 2, 3],
  );
  assert.deepEqual(
    series("MercBookDoubleOrNothing", "advGoldTopPct"),
    [0, 0, 0],
  );
  assert.deepEqual(series("MercBookTrailMap", "advSpeedPct"), [5, 10, 15]);
  assert.equal(data.resources.SummonEfreet.price, 1000);
  assert.equal(
    milestones.Bandit.some(
      (m) => m.title === "Pickpocket V" && m.level === 100,
    ),
    true,
  );
  assert.deepEqual(
    milestones.Necromancer.filter((m) => m.title === "Magic Veins").map(
      (m) => m.level,
    ),
    [10, 20, 30, 40, 50, 60, 70, 80, 90, 100],
  );
});

import { recruitment } from "../src/progression.ts";
test("every primary hire has a resolvable recruitment route", () => {
  assert.deepEqual(Object.keys(recruitment).sort(), [...mercs].sort());
  for (const r of Object.values(recruitment)) {
    if (r.item) assert(product(r.item));
    if (r.raid) assert(raids.some((v) => v.id === r.raid));
  }
  assert.equal(recruitment.Monk.item, "MercenaryContractPadreOrso");
  assert.equal(recruitment.Ninja.item, "NinjaNekoCat");
});

import { sourceStep } from "../src/productSources.ts";
test("Adventure hides distinguish victories, stage rewards and map choices", () => {
  const find = (id: string) => pelts.find((b) => b.item === id)!.events;
  const ox = find("OxHide");
  assert.equal(ox.length, 2);
  assert(ox.every((e) => e.chance === 20 && !e.local && !e.stage));
  assert.deepEqual(
    find("LizardSkin")
      .flatMap((e) => e.maps)
      .filter((m) => m !== "The amber wood"),
    [],
  );
  const wolf = find("WolfPelt");
  assert.equal(new Set(wolf.flatMap((e) => e.maps)).size, 7);
  assert.deepEqual(
    wolf.filter((e) => e.title === "A den under the snow").map((e) => e.stage),
    [2, 3],
  );
  assert(wolf.some((e) => e.title === "A blood trail" && !e.local));
  assert(wolf.some((e) => e.title === "Fresh tracks" && e.local));
  for (const b of pelts) {
    assert(b.events.length && b.events.every((e) => e.maps.length > 0));
    const page = sourceStep(b.item)?.page;
    if (["OxHide", "LizardSkin", "WolfPelt"].includes(b.item))
      assert.equal(page?.section, "Enemies");
    else assert.equal(page?.id, "Adventures");
  }
});

test("adventure specialties use each mercenary's own Expertise milestones", () => {
  for (const id of Object.keys(data.mercNames)) {
    const start = adventureTalent(id, 1);
    assert.equal(start.gold, 30);
    assert.equal(adventureTalent(id, 100).rank, 10);
    assert.equal(adventureTalent(id, 100).next, undefined);
    assert.ok(milestones[id].some((m) => m.title === start.name + " 10"));
  }
  assert.deepEqual(adventureTalent("Bandit", 9), {
    name: "Heist",
    rank: 1,
    gold: 30,
    next: 12,
  });
  assert.deepEqual(adventureTalent("ExperiencedBandit", 9), {
    name: "Heist",
    rank: 2,
    gold: 35,
    next: 23,
  });
});
