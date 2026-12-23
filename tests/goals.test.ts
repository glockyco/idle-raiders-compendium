import { progressionTier } from "../src/rewardOdds.ts";
import { test } from "node:test";
import assert from "node:assert/strict";
import {
  canPreviewGoal,
  brianPath,
  readGoal,
  goalProgress,
  goalLabel,
} from "../src/goals.ts";
import { paths, brian } from "../src/index.ts";
import { fresh } from "../src/rules.ts";
test("Only known goals can be restored and historical Brian goals still work", () => {
  assert.equal(readGoal(brian)?.path, brianPath);
  for (const raw of [
    null,
    "https://invalid.example",
    "/library/",
    "/mechanics/Reset/?x",
    "/skills/SkillbookEarthShaker/",
  ])
    assert.equal(readGoal(raw), undefined);
  for (const page of paths.values())
    if (goalLabel(page)) assert.equal(readGoal(page.path), page);
});
test("Goals use draft equipment and preserve encounter context", () => {
  const p = fresh(),
    page = readGoal("/equipment/AncientSword/")!;
  p.roster[0].gear[0] = page.id;
  assert.equal(goalProgress(page, p), "Equipped in draft · Warrior 1");
  assert.match(
    goalLabel(readGoal("/enemies/BurningCave-puppy/")!)!,
    /Burning Cave/,
  );
});

import { nextStep } from "../src/goals.ts";
import { get } from "../src/index.ts";
import type { Stock } from "../src/rules.ts";
const save: Stock = {
  counts: {},
  mercs: [],
  gold: 0,
  wisdom: 0,
  reserved: [],
  ai: [],
  slots: 4,
  armory: 1,
  aiSlots: 3,
  mercSlots: 1,
  enchanted: {},
  progress: {
    buildings: [],
    recipes: [],
    unlocked: [],
    cleared: [],
    frontier: 1,
    highest: 1,
  },
};
test("All suggested steps point to existing pages and never loop back to their own goal", () => {
  for (const page of paths.values()) {
    if (!goalLabel(page)) continue;
    for (const inventory of [undefined, save]) {
      const action = nextStep(page, fresh(), inventory);
      if (!action) continue;
      assert.equal(paths.get(action.page.path), action.page);
      assert.notEqual(action.page.path, page.path);
    }
  }
});
test("Raid steps follow the saved frontier, and keep special entrances separate", () => {
  const p = fresh(),
    raid = get("Raids", "GardensOfEternity");
  assert.match(nextStep(raid, p)!.label, /Requires a clear of Witch Woods/);
  const s = structuredClone(save);
  assert.equal(nextStep(raid, p, s)?.page.id, "KeyToCrypt");
  s.counts.KeyToCrypt = 1;
  assert.match(nextStep(raid, p, s)!.label, /Use Key/);
  s.progress!.unlocked.push("Crypt");
  assert.equal(nextStep(raid, p, s)?.page.id, "Crypt");
  s.progress!.cleared.push("Crypt");
  s.progress!.unlocked.push("WoodsRaid");
  assert.equal(nextStep(raid, p, s)?.page.id, "WoodsRaid");
  s.progress!.unlocked.push(raid.id);
  assert.equal(nextStep(raid, p, s), undefined);
  assert.equal(
    nextStep(get("Raids", "ForgottenSanctuary"), p, s)?.page.id,
    "OldCane",
  );
  assert.equal(
    nextStep(get("Raids", "DawnFortress"), p, s)?.page.id,
    "MapToDawnFortress",
  );
  assert.equal(nextStep(get("Raids", "HalloweenSpecial"), p, s), undefined);
});
test("Contract, collection and drop steps use the linked inventory", () => {
  const p = fresh(),
    s = structuredClone(save);
  const ninja = get("Mercenaries", "Ninja");
  s.counts.NinjaNekoCat = 7;
  assert.match(nextStep(ninja, p, s)!.label, /3 more/);
  s.counts.NinjaNekoCat = 10;
  assert.match(nextStep(ninja, p, s)!.label, /^Use /);
  s.mercs.push(ninja.id);
  assert.equal(nextStep(ninja, p, s), undefined);
  const brianGoal = readGoal(brianPath)!;
  s.counts.MercenaryContractHolyWarrior = 1;
  assert.equal(
    nextStep(brianGoal, p, s)?.page.id,
    "MercenaryContractHolyWarrior",
  );
  const sword = get("Equipment", "AncientSword");
  s.progress!.unlocked.push("Crypt");
  assert.equal(nextStep(sword, p, s)?.page.id, "Crypt-skeletor");
  s.counts.AncientSword = 1;
  assert.equal(nextStep(sword, p, s), undefined);
});
test("Reset follows the first blocked raid, then placement and the combined cost", () => {
  const reset = get("Mechanics", "Reset"),
    p = fresh(),
    s = structuredClone(save),
    g = s.progress!;
  g.placed = [];
  assert.equal(nextStep(reset, p)?.page.id, "GardensOfEternity");
  assert.equal(nextStep(reset, p, s)?.page.id, "KeyToCrypt");
  g.unlocked.push("Crypt");
  assert.equal(nextStep(reset, p, s)?.page.id, "Crypt");
  g.cleared.push("Crypt", "WoodsRaid");
  g.unlocked.push("WoodsRaid", "GardensOfEternity");
  assert.equal(nextStep(reset, p, s)?.page.id, "GardensOfEternity");
  const temple = "Temple of the Ancients";
  g.buildings.push(temple);
  s.pendingArtifacts = 10;
  s.gold = 599;
  assert.match(goalProgress(reset, p, s)!, /^1 more gold/);
  assert.equal(nextStep(reset, p, s)?.page.id, "TempleoftheAncients");
  g.placed.push(temple);
  s.gold = 100;
  assert.equal(nextStep(reset, p, s), undefined);
  assert.match(goalProgress(reset, p, s)!, /cooldown/);
  g.cleared = [];
  s.pendingArtifacts = 0;
  assert.match(goalProgress(reset, p, s)!, /Earn/);
  assert.equal(nextStep(reset, p, s), undefined);
});
test("An earlier Armory unlock survives loss of current raid progress", () => {
  const s = structuredClone(save),
    goal = get("Buildings", "Armory");
  s.progress!.everCleared = [];
  assert.equal(nextStep(goal, fresh(), s)?.page.id, "MapToDawnFortress");
  s.progress!.everCleared.push("DawnFortress");
  assert.equal(nextStep(goal, fresh(), s), undefined);
});
test("Include the Temple in a reset projection only when placement is known", async () => {
  const { researchBudget } = await import("../src/research.ts");
  const s = structuredClone(save);
  s.pendingArtifacts = 10;
  s.gold = 599;
  const project = () => researchBudget(0, 1, s).reset!;
  assert.equal(project().after?.Gold, 499);
  s.progress!.placed = [];
  assert.equal(project().after, undefined);
  s.gold++;
  assert.equal(project().after?.Gold, 0);
  s.progress!.placed.push("Temple of the Ancients");
  assert.equal(project().after?.Gold, 500);
});
test("Recipe steps distinguish known skills, held scrolls, placement and missing materials", () => {
  const s = structuredClone(save),
    p = fresh(),
    g = s.progress!;
  const recipe = get("Recipes", "SkillbookSacredRite");
  g.placed = [];
  assert.equal(nextStep(recipe, p, s)?.page.id, "CraftersShop");
  g.placed.push("Runesmith's shop");
  g.extracted = 99;
  assert.match(goalProgress(recipe, p, s)!, /^1 more item to extract/);
  s.counts.RecipeSkillbookSacredRite = 1;
  assert.match(nextStep(recipe, p, s)!.label, /^Use /);
  delete s.counts.RecipeSkillbookSacredRite;
  g.extracted = 100;
  assert.match(goalProgress(recipe, p, s)!, /reload/);
  g.recipes.push(recipe.id);
  s.gold = 5000;
  assert.equal(nextStep(recipe, p, s)?.page.id, "MagicDust");
  s.counts.MagicDust = 50;
  assert.equal(nextStep(recipe, p, s)?.page.id, "MysteryStone");
  s.counts.MysteryStone = 5;
  assert.match(nextStep(recipe, p, s)!.label, /^Craft at/);
  const ritual = get("Recipes", "EnchantmentRitual");
  for (const save of [undefined, s]) {
    assert.match(goalProgress(ritual, p, save)!, /No confirmed source/);
    assert.equal(nextStep(ritual, p, save)?.page.id, "EnchantmentBlessing");
  }
  s.counts.RecipeEnchantmentRitual = 1;
  assert.equal(nextStep(ritual, p, s)?.page.id, "RecipeEnchantmentRitual");
  delete s.counts.RecipeEnchantmentRitual;
  g.recipes.push(ritual.id);
  assert.match(nextStep(ritual, p, s)!.label, /^Craft at/);
});

import { raidForKey, raidKeys } from "../src/raidKeys.ts";
test("Raid keys connect item, goal and raid before and after use", () => {
  for (const [raid, key] of Object.entries(raidKeys)) {
    assert.ok(key);
    const page = get("Raids", raid),
      s = structuredClone(save),
      p = fresh();
    assert.equal(raidForKey(key), raid);
    assert.equal(nextStep(page, p)?.page.id, key);
    assert.match(nextStep(page, p, s)!.label, /^Find /);
    s.counts[key] = 1;
    assert.match(nextStep(page, p, s)!.label, /^Use /);
    s.progress!.unlocked.push(raid);
    assert.equal(nextStep(page, p, s), undefined);
  }
  assert.equal(raidForKey("AncientSword"), undefined);
});

import { raidSources } from "../src/raidSources.ts";
import { product, sources } from "../src/index.ts";
import { routeTo } from "../src/progression.ts";
test("Multi-source goals follow saved access without changing encounter order or claiming access for unknown saves", () => {
  const p = fresh();
  for (const [id, drops] of sources) {
    if (drops.length < 2) continue;
    const page = product(id),
      s = structuredClone(save);
    const routes = raidSources(id);
    assert.ok(
      routes.every((r) => r.open === undefined),
      id,
    );
    assert.deepEqual(
      routes.flatMap((r) => r.drops),
      drops,
      id,
    );
    assert.equal(nextStep(page, p)?.page.id, drops[0].boss.id, id);
    assert.equal(nextStep(page, p, s)?.page.id, "KeyToCrypt", id);
    const first = routes[0].area.id;
    const path = routeTo(first);
    s.progress!.unlocked = [...path, first];
    s.progress!.cleared = path;
    assert.equal(nextStep(page, p, s)?.page.id, drops[0].boss.id, id);
    assert.equal(raidSources(id, s)[0].open, true);
  }
});
test("A known open source precedes a locked alternative even when its loot share is smaller", () => {
  const s = structuredClone(save),
    id = "FrozenCoastMageStaff";
  s.progress!.unlocked = ["FrozenCoast"];
  const routes = raidSources(id, s);
  assert.deepEqual(
    routes.map((r) => r.area.id),
    ["FrozenCoast", "icy_caverns_r1"],
  );
  assert.equal(
    nextStep(product(id), fresh(), s)?.page.id,
    "FrozenCoast-lizard2",
  );
  assert.equal(sources.get(id)![0].area.id, "icy_caverns_r1");
});
test("Bandit Castle lists each raid once and drops stop guiding players after recruitment", () => {
  const id = "NinjaNekoCat",
    s = structuredClone(save);
  s.progress!.unlocked = ["BanditCastle1"];
  s.progress!.cleared = routeTo("BanditCastle1");
  const routes = raidSources(id, s);
  assert.deepEqual(
    routes.map((r) => r.drops.length),
    [2, 2, 2],
  );
  assert.deepEqual(
    routes.map((r) => r.remaining),
    [0, 1, 2],
  );
  assert.equal(routes[2].step?.page.id, "BanditCastle1");
  s.counts[id] = 9;
  assert.equal(
    nextStep(product(id), fresh(), s)?.page.id,
    routes[0].drops[0].boss.id,
  );
  s.counts[id] = 10;
  assert.equal(nextStep(product(id), fresh(), s), undefined);
  s.counts[id] = 0;
  s.mercs = ["Ninja"];
  assert.equal(nextStep(product(id), fresh(), s), undefined);
});

import {
  farmReward,
  mixedSource,
  unconfirmedChoices,
  productSources,
} from "../src/productSources.ts";
test("Mixed goals distinguish chosen rewards and draft edits from saved ownership", () => {
  const s = structuredClone(save),
    p = fresh(),
    page = product("SkillbookHealstreakPassive");
  const mixed = [...sources.keys()].filter(mixedSource);
  assert.equal(
    mixed.filter((id) =>
      productSources(id).traders.some((t) => t.shipment.length),
    ).length,
    10,
  );
  assert.equal(mixed.length, 18);
  assert.deepEqual(
    unconfirmedChoices("SkillbookIgnite").map((q) => q.id),
    ["RallyYourRaiders"],
  );
  p.roster[0].skills.push(page.id);
  s.progress!.quests = {
    RallyYourRaiders: "Claimed",
    ClearRaidCrypt: "Ready to claim",
  };
  assert.match(goalProgress(page, p, s)!, /None in imported save/);
  assert.deepEqual(unconfirmedChoices(page.id, s), []);
  assert.equal(nextStep(page, p, s)?.page.id, "ClearRaidCrypt");
  s.progress!.quests.ClearRaidCrypt = "Claimed";
  assert.equal(nextStep(page, p, s)?.page.id, "KeyToCrypt");
  s.counts[page.id] = 1;
  assert.equal(nextStep(page, p, s), undefined);
});
test("Saved offers survive a tier change while future restocks follow current clears", () => {
  const s = structuredClone(save),
    p = s.progress!,
    id = "SkillbookChillLevel2";
  p.buildings = ["Scholar's Tower", "Market"];
  p.offers = { ScholarsTower: [id], Market: [] };
  assert.equal(progressionTier(p), 1);
  assert.equal(productSources(id, s).traders[0].eligible, false);
  assert.equal(nextStep(product(id), fresh(), s)?.page.id, "ScholarsTower");
  p.offers.ScholarsTower = [];
  assert.equal(nextStep(product(id), fresh(), s)?.page.id, "KeyToCrypt");
  p.cleared = ["Crypt", "WoodsRaid", "GardensOfEternity"];
  assert.equal(progressionTier(p), 2);
  assert.equal(nextStep(product(id), fresh(), s)?.page.id, "ScholarsTower");
  assert.match(nextStep(product("ManaPotion"), fresh(), s)!.label, /restocks/);
});
test("Farm rewards require both progress counters and a reachable level", () => {
  const s = structuredClone(save),
    p = s.progress!;
  for (const [level, id] of [
    [20, "Tier3RareMageTorso"],
    [50, "Tier6RareWarriorSword"],
  ] as const) {
    p.highest = p.frontier = level;
    p.farmItemsPaidThrough = undefined;
    assert.equal(farmReward(level, p), undefined);
    p.farmItemsPaidThrough = level - 1;
    assert.equal(nextStep(product(id), fresh(), s)?.page.section, "Farms");
    p.farmItemsPaidThrough = level;
    assert.equal(farmReward(level, p), false);
    p.frontier = 1;
    assert.equal(nextStep(product(id), fresh(), s)?.page.section, "Items");
    p.highest++;
    p.farmItemsPaidThrough = 0;
    assert.equal(farmReward(level, p), false);
  }
});
test("Obsidian needs the placed Runesmith's shop before recommending enemies", () => {
  const s = structuredClone(save),
    p = s.progress!,
    page = product("Obsidian");
  p.frontier = 23;
  p.placed = [];
  p.buildings = ["Runesmith's shop"];
  assert.equal(nextStep(page, fresh(), s)?.page.id, "CraftersShop");
  p.placed = [...p.buildings];
  assert.equal(nextStep(page, fresh(), s)?.page.id, "corefarmmap");
});

import { tierAccess, rewardBlock } from "../src/rewardOdds.ts";
test("Tier pool guidance follows the first boss kill, earlier boss rolls and reimport", () => {
  const s = structuredClone(save),
    p = s.progress!,
    robe = product("Tier3RareMageTorso");
  p.cleared = routeTo("FrozenCoast");
  p.unlocked = ["FrozenCoast"];
  p.bossKilled = [];
  assert.equal(tierAccess(2, p)?.ordinary, true);
  assert.equal(tierAccess(2, p)?.extra, true);
  assert.equal(nextStep(robe, fresh(), s)?.page.id, "FrozenCoast");
  p.bossKilled = ["blue_witch_copy1"];
  assert.equal(nextStep(robe, fresh(), s)?.page.path, "/loot/3/");
  assert.equal(tierAccess(2, p)?.ordinary, false);
  p.unlocked.push("icy_caverns_r1");
  assert.equal(nextStep(robe, fresh(), s)?.page.section, "Enemies");
  s.mercs = ["Ninja"];
  assert.match(rewardBlock("NinjaNekoCat", s)!, /Hanzo/);
  s.counts.Tier16ArtifactTehaonCrown = 19;
  assert.equal(rewardBlock("Tier16ArtifactTehaonCrown", s), undefined);
  s.counts.Tier16ArtifactTehaonCrown = 20;
  assert.match(
    rewardBlock("Tier16ArtifactTehaonCrown", s)!,
    /Drop limit reached .*20 copies/,
  );
});

test("Reserved equipment is owned without being available to raiders", () => {
  const page = readGoal("/equipment/AncientSword/")!;
  const stock = { ...save, reserved: [page.id] };
  const party = fresh();
  assert.equal(
    goalProgress(page, party, stock),
    "On God’s Finger in your save",
  );
  assert.equal(nextStep(page, party, stock), undefined);
  party.roster[0].gear[0] = page.id;
  assert.equal(
    goalProgress(page, party, stock),
    "Equipped in draft · On God’s Finger in your save",
  );
  assert.equal(
    goalProgress(page, fresh(), { ...stock, counts: { [page.id]: 1 } }),
    "2 owned in imported save",
  );
});

test("A retained Merchant offer cannot establish a live visit", () => {
  const stock = structuredClone(save);
  stock.progress!.offers = { Merchant: ["Obsidian"] };
  stock.progress!.placed = [];
  const merchant = productSources("Obsidian", stock).traders.find(
    (t) => t.id === "Merchant",
  )!;
  assert.match(merchant.status!, /Check whether/);
  assert.equal(
    nextStep(product("Obsidian"), fresh(), stock)?.page.id,
    "CraftersShop",
  );
  stock.progress!.offers.Merchant = [];
  assert.equal(
    productSources("Obsidian", stock).traders.find((t) => t.id === "Merchant")
      ?.status,
    undefined,
  );
});

test("Non-raid skillbooks compare the ready quest and first clear with the Tower", () => {
  const s = structuredClone(save),
    p = s.progress!;
  p.buildings = ["Scholar's Tower"];
  p.offers = { ScholarsTower: ["SkillbookHitstreakPassive"] };
  p.quests = {
    RallyYourRaiders: "Ready to claim",
    ClearRaidCrypt: "Ready to claim",
  };
  const step = (id: string) => nextStep(product(id), fresh(), s)?.page;
  assert.equal(step("SkillbookHitstreakPassive")?.id, "RallyYourRaiders");
  assert.equal(step("SkillbookFrostShardActiveLevel1")?.id, "ClearRaidCrypt");
  p.quests = { RallyYourRaiders: "Claimed", ClearRaidCrypt: "Claimed" };
  assert.equal(step("SkillbookHitstreakPassive")?.id, "ScholarsTower");
  for (const [id, n] of [
    ["SkillbookQuickShot", 5],
    ["SkillbookTauntActive", 8],
  ] as const) {
    p.frontier = p.highest = n;
    p.farmItemsPaidThrough = n - 1;
    assert.equal(step(id)?.section, "Farms");
    p.farmItemsPaidThrough = n;
    assert.equal(step(id)?.id, "ScholarsTower");
  }
});
test("A farm material needs the shop and a reachable farm", () => {
  const s = structuredClone(save),
    p = s.progress!;
  p.buildings = ["Runesmith's shop"];
  p.placed = [];
  for (const [id, n] of [
    ["VariousMetals", 22],
    ["MagicDust", 49],
    ["MysteryStone", 52],
  ] as const) {
    p.frontier = n - 1;
    p.placed = [];
    assert.equal(nextStep(product(id), fresh(), s)?.page.id, "CraftersShop");
    p.placed = [...p.buildings];
    assert.equal(nextStep(product(id), fresh(), s), undefined);
    p.frontier = n;
    assert.equal(nextStep(product(id), fresh(), s)?.page.section, "Farms");
  }
});

import { readList, writeList, changeGoal } from "../src/goalList.ts";
test("Migrate one goal, validate both lists and retain only paths", () => {
  const a = "/raids/WoodsRaid/";
  const saved = readList(
    JSON.stringify({ active: [a, a, {}, null, "/party/"], done: [a, brian] }),
    brian,
  );
  assert.deepEqual(JSON.parse(writeList(saved)), {
    active: [a],
    done: [brianPath],
  });
  assert.equal(readList("{", brian).active[0].path, brianPath);
  assert.deepEqual(readList('{"active":1,"done":false}'), {
    active: [],
    done: [],
  });
});
test("Prioritize, finish, restore and remove without disturbing other goals", () => {
  const first = readGoal(brian)!,
    second = readGoal("/raids/WoodsRaid/")!;
  const list = changeGoal(readList(null, brian), second, "add");
  const reordered = changeGoal(list, second, "first");
  assert.deepEqual(reordered.active, [second, first]);
  const done = readList(writeList(changeGoal(reordered, second, "finish")));
  assert.deepEqual(done, { active: [first], done: [second] });
  assert.deepEqual(changeGoal(done, second, "add"), list);
  assert.deepEqual(changeGoal(done, second, "remove"), readList(null, brian));
});
test("A quest objective cannot award its own key, and farms follow this reset", () => {
  const s = structuredClone(save),
    p = s.progress!,
    key = product("KeyToCrypt"),
    heal = product("SkillbookGreatHeal");
  assert.deepEqual(productSources(key.id).quests, []);
  p.frontier = 1;
  p.highest = 39;
  assert.match(nextStep(key, fresh(), s)!.label, /Reach farm level 3/);
  assert.equal(nextStep(heal, fresh(), s)?.page.section, "Loot");
  p.frontier = 36;
  assert.equal(nextStep(heal, fresh(), s)?.page.section, "Farms");
  assert.match(nextStep(key, fresh(), s)!.label, /Farm level 3/);
  s.counts[key.id] = 1;
  assert.equal(nextStep(key, fresh(), s), undefined);
  s.counts[key.id] = 0;
  p.unlocked.push("Crypt");
  assert.equal(nextStep(key, fresh(), s), undefined);
  assert.match(goalProgress(key, fresh(), s)!, /already unlocked/);
});
import { bonus, books, bonusReaders } from "../src/progression.ts";
test("Bonus drops respect access, saved Tower offers and owned copies", () => {
  const s = structuredClone(save);
  s.progress!.buildings = ["Scholar's Tower"];
  const drops = bonus.filter((b) => books.has(b.id));
  assert.equal(new Set(drops.map((b) => b.id)).size, 10);
  for (const { id, raid } of drops) {
    const page = product(id);
    s.progress!.unlocked = [raid];
    s.progress!.offers = {};
    s.mercs = [];
    assert.equal(nextStep(page, fresh(), s)?.page.section, "Mercenaries");
    s.mercs = [bonusReaders.get(id)!];
    assert.equal(nextStep(page, fresh(), s)?.page.section, "Enemies");
    s.progress!.offers.ScholarsTower = [id];
    assert.equal(nextStep(page, fresh(), s)?.page.id, "ScholarsTower");
    s.counts[id] = 1;
    assert.equal(nextStep(page, fresh(), s), undefined);
    delete s.counts[id];
  }
});
test("Discovered scrolls and known recipes change the suggested task", () => {
  const s = structuredClone(save);
  for (const id of ["PermanentUpgradeItem5", "PermanentUpgradeItem8"]) {
    s.progress!.cleared = [];
    assert.equal(
      nextStep(product(id), fresh(), s)?.page.id,
      "GardensOfEternity",
    );
    s.progress!.cleared = ["GardensOfEternity"];
    assert.equal(nextStep(product(id), fresh(), s)?.page.section, "Farms");
    s.discoveries = { [id]: { rank: 0, active: false, discovered: true } };
    assert.equal(nextStep(product(id), fresh(), s)?.page.id, "Wisdom");
  }
  for (const id of ["EnchantmentBlessing", "EnchantmentGreaterHealing"]) {
    assert.equal(nextStep(product(id), fresh(), s)?.page.section, "Loot");
    s.progress!.recipes.push(id);
    assert.equal(nextStep(product(id), fresh(), s)?.page.section, "Recipes");
  }
});
test("Quantities follow the page through ordering, reload and completion", () => {
  const a = product("MagicDust"),
    b = get("Recipes", "Beastslayer");
  let list = changeGoal({ active: [a, b], done: [] }, a, { quantity: 300 });
  for (const n of [0, 1.1, 1000000, NaN])
    assert.equal(changeGoal(list, a, { quantity: n }), list);
  assert.equal(changeGoal(list, b, { quantity: 2 }), list);
  assert.deepEqual(list.active, [a, b]);
  list = changeGoal(list, a, "finish");
  list = changeGoal(readList(writeList(list)), a, "add");
  assert.equal(list.quantities?.[a.path], 300);
  assert.equal(changeGoal(list, a, "remove").quantities, undefined);
  assert.equal(
    readList(
      JSON.stringify({
        active: [a.path, b.path],
        quantities: { [a.path]: "4", [b.path]: 5 },
      }),
    ).quantities,
    undefined,
  );
});
test("A second copy still has a source until the imported target is reached", () => {
  const page = product("AncientSword"),
    s = structuredClone(save);
  s.counts[page.id] = 1;
  assert.ok(nextStep(page, fresh(), s, 2));
  s.counts[page.id] = 2;
  assert.equal(nextStep(page, fresh(), s, 2), undefined);
});
import { recipePlan } from "../src/goalPlanning.ts";
test("Recipe totals use saved materials and currencies once, in priority order", () => {
  const a = get("Recipes", "SetOfTheSealerWarrior2hAxeUpgraded"),
    b = get("Recipes", "SetOfTheSealerArcherBowStringUpgraded");
  const s = structuredClone(save);
  s.gold = 250000;
  s.wisdom = 35000;
  s.counts = { MagicDust: 300, MysteryStone: 250 };
  s.progress!.recipes = [a.id, b.id];
  const goals = { active: [a, product("MagicDust"), b], done: [] };
  const plan = recipePlan(goals, s);
  assert.deepEqual(
    plan.rows.map((r) => [r.item, r.missing]),
    [
      ["Gold", 250000],
      ["Wisdom", 35000],
      ["MagicDust", 200],
      ["MysteryStone", 250],
    ],
  );
  assert.deepEqual(plan.rows[2].uses, [
    { recipe: a, quantity: 250, missing: 0 },
    { recipe: b, quantity: 250, missing: 200 },
  ]);
  const target = changeGoal(goals, product("MagicDust"), { quantity: 700 });
  const dust = (list: typeof target) => recipePlan(list, s).rows[2];
  assert.equal(dust(target).target, 700);
  assert.equal(dust(target).missing, 200);
  const reordered = changeGoal(target, b, "first");
  assert.deepEqual(
    dust(reordered).uses.map((u) => [u.recipe.id, u.missing]),
    [
      [b.id, 0],
      [a.id, 200],
    ],
  );
  const completed = changeGoal(reordered, b, "finish");
  assert.equal(dust(completed).target, 700);
  assert.equal(dust(completed).total, 250);
  assert.equal(dust(completed).missing, 0);
  assert.equal(
    dust(changeGoal(target, product("MagicDust"), "finish")).target,
    undefined,
  );
  assert.equal(recipePlan(target).rows[2].uses[0].missing, undefined);
  assert.deepEqual(
    recipePlan(target, { ...s, counts: {} }).rows[2].uses.map((u) => u.missing),
    [250, 250],
  );
  assert.equal(plan.before.get(b.path)?.counts.MagicDust, 50);
  assert.equal(plan.before.get(b.path)?.gold, 0);
  assert.equal(s.counts.MagicDust, 300);
  assert.equal(
    recipePlan(changeGoal(goals, b, "first"), s).before.get(a.path)?.counts
      .MagicDust,
    50,
  );
  assert.equal(
    recipePlan(changeGoal(goals, b, "finish"), s).rows[2].missing,
    0,
  );
  assert.equal(
    recipePlan(changeGoal(goals, b, { quantity: 2 }), s).rows[2].missing,
    450,
  );
  assert.ok(recipePlan(goals).rows.every((r) => r.missing === undefined));
});
import { sharedPlaces, neededHere } from "../src/goalPlanning.ts";
test("A common raid counts distinct missing materials and respects reset access", () => {
  const goals = {
    active: [get("Recipes", "Beastslayer"), product("WolfBones")],
    done: [],
  };
  const s = structuredClone(save);
  assert.deepEqual(sharedPlaces(goals, s), []);
  const coast = get("Raids", "FrozenCoast");
  assert.deepEqual(neededHere(coast, goals, s), []);
  s.progress!.unlocked = ["FrozenCoast"];
  const places = sharedPlaces(goals, s);
  assert.equal(places.length, 1);
  assert.equal(places[0].place.id, "FrozenCoast");
  assert.deepEqual(
    places[0].items.map((i) => i.id),
    ["LizardSinew", "OxHide", "WolfBones"],
  );
  s.counts = { LizardSinew: 1, OxHide: 1 };
  assert.deepEqual(neededHere(coast, goals, s), [product("WolfBones")]);
  s.counts.WolfBones = 1;
  assert.deepEqual(neededHere(coast, goals, s), []);
  assert.deepEqual(sharedPlaces(goals, s), []);
});
import {
  encounterRoute,
  encounterFromSearch,
  plannerUrl,
  activeAssignment,
} from "../src/encounterRoute.ts";
test("Enemy goals preserve the chosen map target and respect locked raids", () => {
  const harpy = get("Enemies", "WoodsRaid-harpy");
  assert.equal(nextStep(harpy, fresh())?.href, "/raids/WoodsRaid/?enemy=harpy");
  assert.equal(nextStep(harpy, fresh(), save)?.href, undefined);
  assert.equal(encounterFromSearch("?encounter=WoodsRaid-unknown"), undefined);
  for (const page of paths.values()) {
    if (page.section !== "Enemies") continue;
    const route = encounterRoute(page.id)!;
    assert.equal(route.guide, page);
    if (route.key)
      assert.equal(
        encounterFromSearch(
          new URL(plannerUrl(page), "https://example.org").search,
        )?.guide,
        page,
      );
  }
});
test("Armory tier controls the applicable assignment for the selected boss", () => {
  const party = fresh(),
    key = "TombOfThePharao/pharao";
  const plan = {
    party,
    loadouts: { Generic: fresh(), TombOfThePharao: fresh(), [key]: fresh() },
  };
  assert.deepEqual(
    [0, 1, 2, 3].map((t) => {
      party.armory = t;
      return activeAssignment(key, plan);
    }),
    [undefined, "Generic", "TombOfThePharao", key],
  );
  assert.equal(
    activeAssignment("TombOfThePharao/anubis", plan),
    "TombOfThePharao",
  );
});
import { brianPreparation, pharao } from "../src/brianPreparation.ts";
import { holy, cleaver } from "../src/index.ts";
test("Brian uses the boss loadout even when the draft has the Cleaver", () => {
  const party = fresh(),
    boss = fresh(),
    key = pharao.key!;
  assert.equal(key, "TombOfThePharao/pharao");
  party.armory = 3;
  party.roster[0].gear[0] = cleaver;
  const plan = { party, loadouts: { [key]: boss } };
  assert.equal(brianPreparation(plan).warriors.length, 0);
  boss.roster[0].gear[0] = cleaver;
  assert.equal(brianPreparation(plan).warriors.length, 1);
  assert.ok(brianPreparation(plan, save).blocked);
  party.armory = 1;
  assert.equal(brianPreparation(plan).assignment, undefined);
  assert.equal(brianPreparation(plan).warriors.length, 1);
});
test("Brian goals follow the prophecy, sword, raid access and contract", () => {
  const goal = readGoal(brianPath)!,
    s = structuredClone(save),
    p = fresh();
  const next = () => nextStep(goal, p, s)?.page.id;
  s.progress!.quests = { [holy]: "Unavailable" };
  assert.equal(next(), holy);
  s.progress!.quests[holy] = "Active";
  assert.equal(next(), cleaver);
  s.counts[cleaver] = 1;
  assert.notEqual(next(), pharao.guide.id);
  s.progress!.unlocked.push(pharao.map.id);
  assert.equal(next(), pharao.guide.id);
  s.counts.MercenaryContractHolyWarrior = 1;
  assert.equal(next(), "MercenaryContractHolyWarrior");
});
test("Only offer a party preview for available, unused gear and books", () => {
  const page = get("Skills", "SkillbookIgnite"),
    p = fresh();
  const found = { ...save, counts: { [page.id]: 1 } };
  assert.equal(canPreviewGoal(page, p, found), true);
  assert.equal(canPreviewGoal(page, p, found, 2), false);
  assert.equal(
    canPreviewGoal(page, p, { ...save, reserved: [page.id] }),
    false,
  );
  assert.equal(
    canPreviewGoal(
      page,
      { ...p, roster: p.roster.filter((a) => a.role !== "Mage") },
      found,
    ),
    false,
  );
  p.roster.find((a) => a.role === "Mage")!.skills.push(page.id);
  assert.equal(canPreviewGoal(page, p, found), false);
  assert.equal(goalProgress(page, p, found), "Equipped in draft · Mage 1");
  const gear = get("Equipment", "AncientSword");
  assert.equal(
    canPreviewGoal(gear, p, { ...save, counts: { [gear.id]: 1 } }),
    true,
  );
});

import { towerBook } from "../src/productSources.ts";
test("Tower advice separates access, missing history, offers and ownership", () => {
  const id = "MercBookDruidRejuvenationCommon",
    page = product(id),
    s = structuredClone(save),
    p = fresh();
  const destination = () => nextStep(page, p, s)?.page.id;
  assert.equal(destination(), "Druid");
  s.mercs = ["Druid"];
  assert.equal(nextStep(page, p, s)?.page.section, "Buildings");
  s.progress!.buildings = ["Scholar's Tower"];
  assert.equal(towerBook(id, s).status, undefined);
  assert.equal(destination(), "Druid");
  s.progress!.hiring = {
    active: [],
    hired: ["Druid"],
    away: [],
    waiting: [],
    discount: 0,
    guild: true,
  };
  assert.match(nextStep(page, p, s)!.label, /contract ends/);
  s.progress!.hiring.hired = [];
  s.progress!.hiring.away = ["Druid"];
  assert.match(nextStep(page, p, s)!.label, /Already on an adventure/);
  s.progress!.offers = { ScholarsTower: [] };
  assert.equal(towerBook(id, s).status, "Out of stock in your save");
  s.progress!.offers.ScholarsTower = [id];
  assert.equal(towerBook(id, s).status, "In stock in your save");
  assert.equal(nextStep(page, p, s)?.page.section, "Traders");
  s.counts[id] = 1;
  assert.equal(destination(), undefined);
});

test("Market tier shipments have their own odds and remain in stock after a tier change", () => {
  const s = structuredClone(save),
    p = s.progress!,
    id = "SkillbookRejuvenationLevel2";
  p.buildings = ["Market"];
  p.offers = { Market: [id] };
  const market = productSources(id, s).traders.find((t) => t.id === "Market")!;
  assert.equal(market.eligible, false);
  assert.deepEqual(market.shipment, [
    { level: 5, rarity: "uncommon", price: 250, chance: 0.025 / 9 },
  ]);
  assert.equal(nextStep(product(id), fresh(), s)?.page.id, "Market");
  p.offers.Market = [];
  assert.notEqual(nextStep(product(id), fresh(), s)?.page.id, "Market");
  assert.deepEqual(
    productSources("NinjaNekoCat").traders[0].shipment.map((r) => [
      r.price,
      r.chance,
    ]),
    [
      [250, 0.003125],
      [125, 0.025],
    ],
  );
  assert.equal(productSources("SkillbookFocusedShotLevel2").traders.length, 0);
});

test("Raider Upgrade goals exclude pending Artifacts and distinguish a simulated activation", () => {
  const p = fresh(),
    page = get("Raider Upgrades", "RainOfArrowsUpgrade");
  const s = structuredClone(save);
  s.progress!.placed = [];
  s.progress!.cleared = [];
  s.progress!.unlocked = [];
  assert.match(
    nextStep(page, p, s)!.label,
    /Temple.*Gardens of Eternity.*Crypt/,
  );
  s.progress!.placed = [get("Buildings", "TempleoftheAncients").name];
  s.pendingArtifacts = 500;
  s.wisdom = 79;
  p.ai = [page.id];
  assert.match(goalProgress(page, p, s)!, /Active in draft.*1 more needed/);
  assert.equal(nextStep(page, p, s)?.page.id, "Reset");
  s.wisdom = 80;
  assert.equal(nextStep(page, p, s)?.page.id, "TempleoftheAncients");
  s.ai = [page.id];
  assert.equal(nextStep(page, p, s), undefined);
  assert.match(goalProgress(page, p, s)!, /Unlocked in save/);
});
test("A missing tier book still gives a destination before the Tower opens", () => {
  const book = get("Skills", "SkillbookMightyBlowLevel2");
  const action = nextStep(book, fresh(), save);
  assert.equal(action?.page.section, "Loot");
  assert.match(action!.label, /requirements/);
  assert.deepEqual(
    productSources(book.id, save)
      .traders.map((t) => t.id)
      .sort(),
    ["Market", "ScholarsTower"],
  );
});
