import { fixture } from "./save-fixture.ts";
import { createHash } from "node:crypto";
import index from "../src/build-index.json" with { type: "json" };
import test from "node:test";
import assert from "node:assert/strict";
import {
  data,
  fields,
  items,
  sets,
  setBonuses,
  setProgress,
  raids,
  fresh,
  previewTransfer,
  actor,
  stats,
  project,
  value,
  cost,
  offline,
  conflicts,
  gameVersion,
} from "../src/rules.ts";
import {
  encode,
  inventoryReport,
  applyAssignment,
  keys,
  decode,
  fragment,
  backup,
  restore,
  fromSave,
  parseSave,
} from "../src/io.ts";
import { routes, product, get } from "../src/index.ts";
import lz from "lz-string";
test("Gardens map preserves trimmed game sprite sizes in world pixels", () => {
  const { highpriest, dragonling } = data.mapSprites;
  assert.deepEqual([highpriest.w, highpriest.h], [38, 37]);
  assert.deepEqual([dragonling.w, dragonling.h], [147, 65]);
  for (const sprite of Object.values(data.mapSprites)) {
    assert.ok(sprite.w > 0 && sprite.h > 0, sprite.icon);
  }
});
test("catalog counts and references", () => {
  assert.equal(routes.length, new Set(routes).size);
  assert.deepEqual(
    [
      raids.length,
      data.farms.length,
      Object.values(items).filter((i) => i.kind === "Equipment" && !i.variantOf)
        .length,
      Object.values(items).filter((i) => i.kind === "Skills").length,
    ],
    [28, 67, 557, 78],
  );
  for (const s of Object.values(sets))
    for (const id of s.ids) assert.equal(sets[items[id].set!], s);
  for (const r of raids)
    for (const s of r.spawns) {
      assert(s.x >= 0 && s.x < r.width && s.y >= 0 && s.y < r.height);
      for (const l of s.loot) assert(product(l.id) && l.p >= 0 && l.p <= 1);
    }
  for (const r of data.chain) {
    assert(get("Raids", r.raid));
    for (const id of r.unlocks) assert(get("Raids", id));
    for (const id of r.quests) assert(get("Quests", id));
  }
  for (const r of data.recipes) {
    assert(product(r.id));
    for (const v of r.items) assert(product(v.item));
  }
  for (const e of data.enchants)
    for (const k of e.allowed) assert.equal(items[k].kind, "Skills");
  for (const w of data.workers) assert(get("Farms", w.key));
  for (const f of data.farmLoot)
    assert(
      product(f.id) &&
        data.farms[f.level - 1].monsterTypes.includes(f.creature),
    );
});
test("restored growth, research and offline boundaries", () => {
  const p = fresh(),
    a = p.roster[0];
  p.level = 50;
  assert.equal(stats(p, a).DAMAGE, 13);
  a.gear[0] = "AncientSword";
  assert.equal(p.wair, 0);
  assert.equal(stats(p, a).DAMAGE, 15);
  p.wair = 2;
  assert.equal(stats(p, a).DAMAGE, 15.4);
  p.wair = 3;
  assert.equal(stats(p, a).DAMAGE, 15.6);
  assert.equal(value(items.Tier7UncommonWarriorSword.mods[0], 3), 24.7);
  assert.deepEqual(cost(0), {
    Gold: 10000,
    Wisdom: 9000,
    "Various Metals": 20,
    Obsidian: 5,
  });
  assert.equal(offline(29, 20).xp, 0);
  assert.deepEqual(offline(999999, 20), offline(604800, 20));
  assert.equal(stats(p, a, true).MOVEMENT_SPEED, 22.5);
});
test("unrestricted still checks class, slots, unique items and sets", () => {
  const p = fresh();
  p.roster[1].gear[0] = "AncientSword";
  assert.throws(() => project(p));
  p.roster[1].gear[0] = "";
  p.slots = 1;
  p.roster[0].gear[1] = "AncientSword";
  assert.throws(() => project(p));
  p.roster[0].gear[1] = "";
  p.roster[0].gear[0] = "Tier9WarriorSetItem1";
  p.roster.push(actor("Warrior"));
  p.roster[4].gear[0] = "Tier9WarriorSetItem1";
  assert.throws(() => project(p));
  p.roster.pop();
  p.roster[3].gear[0] = "Tier9MageSetItem";
  assert.equal(stats(p, p.roster[0]).MAX_ENERGY, 200);
});
test("exact game and mode gates, local only, available vs reserved", () => {
  const f = fixture();
  const result = parseSave(
    Buffer.from(lz.compressToUint8Array(JSON.stringify(f))).toString("base64"),
  );
  assert.equal(result.stock.counts.AncientSword, 1);
  assert.equal(result.stock.counts.LeatherArmor, undefined);
  result.party.roster[0].gear[1] = "AncientSword";
  assert(conflicts(result.party, result.stock).length);
  for (const v of ["2.1.1", "2.1.2-beta", "2.1.2-steam-x", undefined])
    assert.throws(() => fromSave({ ...f, s_gameVersion: v }), /game version/);
  for (const v of [
    { s_beta: true },
    { s_ruleset: "classic" },
    { s_demo: true },
    { s_version: 3 },
    { s_version: 5 },
  ])
    assert.throws(() => fromSave({ ...f, ...v }));
  assert.throws(() => parseSave("invalid!"));
  f.s_subsystems.inventory[0].count = -2;
  assert.throws(() => fromSave(f));
});
test("saves from the browser version and other releases import with a version note", () => {
  const f = fixture();
  const plain = fromSave(f);
  assert.deepEqual(plain.skipped, []);
  for (const [version, original] of [
    [gameVersion + "-web", undefined],
    [gameVersion + "-steam.1", undefined],
    ["2.1.0-steam", "2.1.0"],
    ["99.0.0-web", "99.0.0"],
  ]) {
    const { originalVersion, ...plan } = fromSave({
      ...f,
      s_gameVersion: version,
    });
    assert.equal(originalVersion, original);
    assert.deepEqual(plan, plain);
  }
});
test("records from a newer game version are listed and left out", () => {
  const f = fixture();
  f.s_gameVersion = "99.0.0-steam";
  const d = f.s_subsystems;
  const book = {
    book: "SkillbookDisarm",
    ench: [{ attribute: "duration", value: 99, operation: 1 }],
  };
  const automation = data.automation.map((a) => a.id);
  Object.assign(d, {
    party: ["Warrior", "Archer"],
    equipment: [["FutureSword", "AncientSword"], []],
    learnedSkills: [
      [book, { book: "SkillbookFuture" }],
      [{ book: "SkillbookHailOfArrows" }],
    ],
    clickerEquipment: ["FutureRing", "LeatherArmor"],
    inventory: [
      { name: "LordSword", count: 1 },
      { name: "FutureMaterial", count: 7 },
    ],
    buildings: { Obelisk: 3, Inn: 9, Armory: 2, Tavern: 1 },
    placedBuildings: [{ name: "Armory", tier: 2 }, { name: "Armory" }],
    aiUpgrades: {
      s_maxActiveUpgrades: 20,
      s_upgrades: Object.fromEntries(
        [...automation, "EarlyTauntUpgrade"].map((id) => [
          id,
          { s_unlocked: true, s_activated: true },
        ]),
      ),
    },
  });
  Object.assign(d.meta, {
    mercenaries: {
      maximumAllowedMercenaries: 40,
      mercs: {
        Bandit: { locked: false, currentlyActive: true },
        FutureHero: { locked: false, currentlyActive: true },
      },
    },
    mercExpertise: { Bandit: { level: 12, books: ["MercBookFuture"] } },
    loadouts: { raids: "main" },
    equipmentSets: [
      {
        name: "main",
        snapshots: [
          {
            equipmentItems: ["FutureSword", "AncientSword"],
            skillItems: ["SkillbookFuture", "SkillbookDisarm"],
            skillVariants: [
              "SkillbookFuture",
              "SkillbookDisarm\0\0duration:1:99",
            ],
            priorityList: [],
          },
        ],
      },
    ],
  });
  const plan = fromSave(f);
  const { party, stock, loadouts, skipped } = plan;
  assert.deepEqual(party.roster[0].gear, ["", "AncientSword", "", ""]);
  assert.deepEqual(party.roster[0].skills, ["SkillbookDisarm"]);
  assert.deepEqual(party.roster[0].variants[0].enchants, []);
  assert.deepEqual(party.roster[1].skills, ["SkillbookHailOfArrows"]);
  assert.deepEqual(party.mercs, ["Bandit"]);
  assert.deepEqual(party.kits.Bandit, { level: 12, books: [] });
  assert.deepEqual(
    [party.obelisk, party.inn, party.armory, party.aiSlots, party.ai.length],
    [1, 5, 2, 13, 13],
  );
  assert(party.ai.includes("RainOfArrowsUpgrade"));
  assert.equal(party.mercSlots, data.kits.length);
  assert.deepEqual(stock.reserved, ["LeatherArmor"]);
  assert(!("FutureMaterial" in stock.counts));
  assert.deepEqual(loadouts.Generic.roster[0].skills, ["SkillbookDisarm"]);
  const upgrades = skipped.filter((name) => name.startsWith("Raider Upgrade"));
  assert(upgrades.includes("Raider Upgrade: Early Taunt"));
  assert.equal(upgrades.length, automation.length - 13 + 1);
  assert.deepEqual(
    skipped.filter((name) => !upgrades.includes(name)),
    [
      "Enchantment on " + items.SkillbookDisarm.name,
      "Equipment: Future Ring",
      "Equipment: Future Sword",
      "Item: Future Material",
      "Mercenary book: Future",
      "Mercenary: Future Hero",
      "Skillbook: Future",
    ],
  );
  // The saved copy must open again without the skipped records.
  const copy = restore(
    backup({
      ...plan,
      id: "x",
      name: "x",
      version: data.version,
      snapshot: true,
    }),
  );
  assert.deepEqual(copy.party, party);
  assert.deepEqual(copy.loadouts, loadouts);
});
test("public exports omit every spare copy and private identifier, including nested fields", () => {
  const v = fromSave(fixture()),
    entry = {
      ...v,
      version: data.version,
      id: "sentinel-id",
      name: "sentinel-name",
      snapshot: true,
    };
  const before = encode(entry);
  entry.stock.counts.LordSword = 4000;
  Object.assign(entry.party.roster[0], { raiderName: "sentinel" });
  assert.equal(encode(entry), before);
  assert(!before.includes("sentinel") && !before.includes("LordSword"));
  assert.deepEqual(decode(fragment(entry)), decode(before));
  assert.equal(restore(backup(entry)).stock.counts.LordSword, 4000);
  assert.throws(() => decode(backup(entry)));
  assert.throws(() => decode("#build=!!!"));
  assert.throws(() => decode("x".repeat(250001)));
});
test("assigned builds, skill variants and priority round trip", () => {
  const party = fresh();
  party.armory = 3;
  party.roster[0].skills = ["SkillbookMightyBlowLevel1"];
  party.roster[0].variants = [
    { options: { cost: 44 }, enchants: ["EnchantmentImpact"] },
  ];
  const v = { party, loadouts: { "Crypt/skeletor": party } };
  assert.deepEqual(decode(fragment(v)), v);
  party.roster[0].variants[0].enchants = ["LordSword"];
  assert.throws(() => encode(v));
});
test("ten equipped raiders fit a normal Discord link, unlike an oversized multi-loadout file", () => {
  const party = fresh();
  party.roster = [
    "Warrior",
    "Priest",
    "Archer",
    "Mage",
    "Warrior",
    "Priest",
    "Archer",
    "Mage",
    "Warrior",
    "Priest",
  ].map((role) => {
    const a = actor(role);
    a.gear = Object.keys(items)
      .filter(
        (id) =>
          items[id].kind === "Equipment" &&
          items[id].allowed.includes(role) &&
          !items[id].unique,
      )
      .slice(0, 4);
    a.skills = Object.keys(items)
      .filter(
        (id) => items[id].kind === "Skills" && items[id].allowed.includes(role),
      )
      .slice(0, 4);
    return a;
  });
  const full = { party: project(party), loadouts: {} };
  assert(fragment(full).length < 1800);
  assert.deepEqual(decode(fragment(full)), full);
  assert(
    fragment({
      ...full,
      loadouts: { Generic: party, Crypt: party, "Crypt/skeletor": party },
    }).length > 1900,
  );
});
test("raid set names remain private even for enchanted skill assignments", () => {
  const s = fixture();
  const meta = Object.assign(s.s_subsystems.meta, {
    loadouts: { raids: "sentinel-id", boss: { Crypt: ["sentinel-id"] } },
    equipmentSets: [
      {
        name: "sentinel-id",
        snapshots: [
          {
            equipmentItems: ["AncientSword"],
            skillItems: [
              "SkillbookMightyBlowLevel1",
              "SkillbookMightyBlowLevel1",
            ],
            priorityList: ["MightyBlow", "MightyBlow"],
            skillVariants: [
              "SkillbookMightyBlowLevel1\0\0damageModifier:0:0.1",
              "SkillbookMightyBlowLevel1\0\0cost:0:-0.1",
            ],
          },
        ],
      },
    ],
  });
  const variants = meta.equipmentSets[0].snapshots[0].skillVariants;
  variants[0] += ",cost:0:-0.1";
  assert.throws(() => fromSave(s), /enchantment/);
  variants[0] = variants[0].split(",")[0];
  const payload = encode(fromSave(s));
  assert(!payload.includes("sentinel-id"));
  assert.deepEqual(
    decode(payload).loadouts["Crypt/skeletor"].roster[0].variants.map(
      (v) => v.enchants,
    ),
    [["EnchantmentImpact"], ["EnchantmentGrace"]],
  );
});
test("dynamic tier entries, repeated weights and potential stock resolve", () => {
  for (const b of data.buckets) assert(product(b.id) && b.weight <= b.total);
  assert(
    data.buckets.some(
      (b) => b.level === 3 && b.id === "FrozenCoastMageStaffCopy",
    ),
  );
  assert.equal(
    data.buckets.find(
      (b) => b.level === 13 && b.id === "NinjaNekoCat" && b.rarity === "rare",
    )?.weight,
    2,
  );
  for (const t of data.traders) for (const id of t.ids) assert(product(id));
});
test("mercenary loadouts preserve selected books and never include unused kits", () => {
  const p = fresh();
  p.mercs = ["Bandit"];
  p.kits.Bandit = { level: 10, books: ["MercBookDisarm", "MercBookBloodLust"] };
  p.kits.HolyWarrior = { level: 45, books: ["MercBookJudgement"] };
  const json = encode({ party: p, loadouts: {} });
  assert(!json.includes("MercBookJudgement"));
  assert.deepEqual(decode(json).party.kits.Bandit, p.kits.Bandit);
  p.kits.Bandit.books = ["MercBookBloodLust", "MercBookBloodLustCommon"];
  assert.throws(() => project(p));
});

test("reference names match the game even where multiple records share a name", async () => {
  const { enemy, product } = await import("../src/index.ts");
  const { data, items, skillSummary } = await import("../src/rules.ts");
  assert.deepEqual(data.abilities.slimey_copy1, [
    "Basic Melee Attack",
    "Rain of Life",
  ]);
  const labels: Record<string, string> = data.enemyNames;
  for (const raid of data.raids)
    for (const spawn of raid.spawns) {
      assert.equal(enemy(raid.id, spawn.type).name, labels[spawn.type]);
    }
  const slimes = data.raids
    .find((r) => r.id === "icy_caverns_r1")!
    .spawns.filter((s) => labels[s.type] === "Slimey");
  assert.equal(
    new Set(slimes.map((s) => enemy("icy_caverns_r1", s.type).path)).size,
    2,
  );
  for (const [id, i] of Object.entries(items)) {
    assert.equal(product(id).name, i.name);
    if (i.kind === "Skills")
      assert.doesNotMatch(
        skillSummary(i),
        /^(ACTIVE|PASSIVE|Active skill|Passive skill)$/,
      );
  }
});

test("reference art, tiers and game tooltip coverage", async () => {
  const { get, product } = await import("../src/index.ts");
  assert.equal(get("Mercenaries", "Bandit").name, "Mad Dog");
  assert.equal(get("Buildings", "WeaponForge").name, "Weapon Smith");
  assert.equal(get("Buildings", "ArmorSmith").name, "Old Armor Stall");
  assert.equal(raids.find((r) => r.id === "icy_caverns_r1")?.tier, 3);
  assert.equal(new Set(raids.map((r) => get("Raids", r.id).icon)).size, 28);
  assert.equal(data.sprites.length, 110);
  for (const id of Object.keys({ ...items, ...data.resources })) {
    if (id === "QuestionMark") continue;
    assert(product(id) && data.cards[id]?.some((t) => t.text), id);
    assert(
      !data.cards[id].some((t) =>
        /double click to use|Hold Alt for more info/i.test(t.text),
      ),
      id,
    );
  }
  assert(
    data.cards.AncientSword.some(
      (t) => t.label === "Damage" && t.value === "+2",
    ),
  );
});

test("every farm has valid map layers, monster art and measured base values", async () => {
  const { existsSync } = await import("node:fs");
  assert.equal(data.farms.flatMap((f) => f.spawns).length, 1289);
  for (const f of data.farms) {
    assert(f.spawns.length && f.entrances.length && f.cap > 0 && f.respawn > 0);
    for (const [x, y] of [...f.spawns, ...f.entrances])
      assert(x >= 0 && y >= 0 && x < f.width && y < f.height, f.mapKey);
    for (const type of f.monsterTypes)
      assert(existsSync("public/art/enemy-" + type + ".png"), type);
  }
  const f = data.farms[45];
  assert.deepEqual(
    [
      f.mapKey,
      f.spawns.length,
      f.cap,
      f.maxHp,
      f.damage,
      f.xpBounty,
      f.goldBounty,
      f.respawn,
    ],
    ["underground2", 15, 8, 7593, 882, 46, 2, 5],
  );
});
test("skill levels, declared interactions and set-granted skills", async () => {
  const { bookFamilies, bookLevel, modifies, skillSource } =
    await import("../src/rules.ts");
  for (const ids of bookFamilies.values())
    ids.forEach((id, j) => assert.equal(bookLevel(id), j + 1, id));
  for (const [mod, base] of Object.entries(modifies))
    assert(bookFamilies.has(mod) && bookFamilies.has(base));
  const p = fresh(),
    mage = p.roster.findIndex((r) => r.role === "Mage");
  assert.equal(skillSource(p, mage, "MagicMissiles"), undefined);
  p.roster[0].gear[0] = "Tier9WarriorSetItem1";
  p.roster[mage].gear[0] = "Tier9MageSetItem";
  assert.equal(skillSource(p, mage, "MagicMissiles"), "Arcane Life");
  p.roster[mage].skills.push("SkillbookMagicMissilesLevel2");
  assert.equal(
    skillSource(p, mage, "MagicMissiles"),
    items.SkillbookMagicMissilesLevel2.name,
  );
});
test("combined equipment filters and WAIR-based ordering", async () => {
  const { matchesGear, statTerms, gearOrder } =
    await import("../src/equipment.ts");
  for (const [key, lower] of [
    ["ALL_DEFENSE_MODIFIER", true],
    ["DAMAGE", false],
    ["COOLDOWN_MODIFIER", true],
  ] as const) {
    const ids = Object.keys(items).filter((id) =>
      matchesGear(items[id], [key]),
    );
    assert(ids.length > 1);
    for (const rank of [0, 2, 15]) {
      const scores = ids
        .sort((a, b) => gearOrder(a, b, key, rank))
        .map((id) =>
          value(
            items[id].mods.find((m) => m[0] === key)!,
            rank,
          ),
        );
      assert(
        scores.every(
          (v, i) => !i || (lower ? v >= scores[i - 1] : v <= scores[i - 1]),
        ),
      );
    }
  }
  const both = Object.values(items).filter((i) =>
    matchesGear(i, ["CRITICAL_HIT_CHANCE", "ATTACK_SPEED"]),
  );
  assert(
    both.length > 0 &&
      both.every(
        (i) =>
          statTerms(i).includes("crit chance") &&
          statTerms(i).includes("attack speed"),
      ),
  );
  assert(!matchesGear(items.AncientSword, ["DAMAGE", "MAX_HP"]));
});

test("filling a party respects tent limits and preserves the existing raiders", async () => {
  const { fillRoster, classes, limits } = await import("../src/rules.ts");
  const existing = fresh().roster;
  existing[0].gear[0] = "AncientSword";
  for (const start of [[], existing, fillRoster(existing)]) {
    const full = fillRoster(start);
    assert.deepEqual(full.slice(0, start.length), start);
    assert.deepEqual(
      classes.map((c) => full.filter((a) => a.role === c).length),
      limits,
    );
    assert.equal(new Set(full).size, 10);
  }
});

test("compact build references stay pinned and never accept future versions", () => {
  assert.deepEqual(keys, Object.keys(fields));
  assert.equal(
    createHash("sha256").update(JSON.stringify(index)).digest("hex"),
    "06ffcfeb6d5991c596868ad1dac66f128f86f1fdb535119be04fd918b6ac94f0",
    "Keep historical build indexes immutable",
  );
  assert.deepEqual(index.ids, ["", ...Object.keys(items).sort()]);
  const fixturePlan = fromSave(fixture());
  const tuple = JSON.parse(encode(fixturePlan));
  tuple[2] = "2.1.1-steam";
  const old = decode(JSON.stringify(tuple));
  assert.deepEqual(old.party, fixturePlan.party);
  assert.equal(
    old.originalVersion,
    data.version === "2.1.1-steam" ? undefined : "2.1.1-steam",
  );
  const archived = backup({
    ...fixturePlan,
    name: "old",
    version: tuple[2],
    id: "one",
    snapshot: true,
  });
  assert.equal(JSON.parse(JSON.parse(archived).build)[2], tuple[2]);
  assert.deepEqual(restore(archived).party, fixturePlan.party);
  tuple[2] = "99.0.0-steam";
  assert.throws(() => decode(JSON.stringify(tuple)));
});
test("assignments reuse inventory independently and flag locked Armory tiers", () => {
  const { party, stock } = fromSave(fixture());
  stock.armory = party.armory = 3;
  const boss = structuredClone(party);
  boss.roster[0].gear[1] = "AncientSword";
  const plan = { party, loadouts: { Crypt: party, "Crypt/skeletor": boss } };
  const result = inventoryReport(plan, stock);
  assert.deepEqual(
    result.map((r) => r.issues.length),
    [0, 0, 1],
  );
  assert.match(result[2].issues[0], /Ancient Sword/);
  stock.armory = 2;
  assert.match(inventoryReport(plan, stock)[2].issues[0], /tier 3/);
});

import { costBetween, wisdom, rankEffect } from "../src/wisdom.ts";
test("Wisdom discoveries and active ranks survive private backups only", () => {
  const save = fixture();
  save.s_subsystems.permUpgrades = JSON.stringify({
    s_points: 1300,
    s_unlockedUpgrades: [
      {
        s_id: 3,
        s_data: { unlockCount: 2, isActive: false, discovered: true },
      },
    ],
  });
  const result = fromSave(save);
  assert.equal(result.party.speed, 0);
  const snapshot = backup({
    ...result,
    id: "test",
    name: "test",
    snapshot: true,
    version: data.version,
  });
  assert.deepEqual(restore(snapshot).stock.discoveries.PermanentUpgradeItem3, {
    rank: 2,
    active: false,
    discovered: true,
  });
  assert(!encode(result).includes("PermanentUpgradeItem3"));
  assert.throws(() => restore(snapshot.replace('"rank":2', '"rank":-1')));
});
test("Wisdom rank totals use the starting rank and reject invalid ranges", () => {
  assert.equal(Object.keys(wisdom).length, 30);
  assert.equal(costBetween(wisdom.PermanentUpgradeItem0, 0, 3), 1800);
  assert.equal(costBetween(wisdom.PermanentUpgradeItem17, 1, 3), 7900 + 11600);
  assert.equal(costBetween(wisdom.PermanentUpgradeItem30, 1, 3), 35000);
  assert.equal(costBetween(wisdom.PermanentUpgradeItem30, 3, 4), undefined);
  assert.equal(costBetween(wisdom.PermanentUpgradeItem30, 3, 2), undefined);
  for (const [id, r] of Object.entries(wisdom))
    assert.equal(data.resources[id].name, "Ancient Wisdom: " + r.name);
});

test("Wisdom effects use the actual game strings up to the last observed rank", () => {
  assert.match(rankEffect(wisdom.PermanentUpgradeItem0, 3)!, /150%/);
  assert.match(rankEffect(wisdom.PermanentUpgradeItem0, 20)!, / 1,000%/);
  assert.equal(rankEffect(wisdom.PermanentUpgradeItem0, 102), undefined);
  assert.equal(
    Object.values(wisdom).reduce(
      (n, r) => n + (r.effects?.values.length ?? 1),
      0,
    ),
    853,
  );
});

test("Armory tier comes from the placed structure, independently of building count", () => {
  const base = fixture();
  for (const [tier, expected] of [
    [undefined, 1],
    [1, 1],
    [2, 2],
    [3, 3],
    [8, 3],
  ]) {
    const save = {
      ...base,
      s_subsystems: {
        ...base.s_subsystems,
        buildings: { Armory: 1 },
        placedBuildings: [
          { name: "War Tent", tier: 1 },
          { name: "Armory", tier },
        ],
      },
    };
    const { party, stock } = fromSave(save);
    assert.equal(party.armory, expected);
    assert.equal(stock.armory, expected);
  }
  assert.equal(fromSave(base).party.armory, 0);
});

test("Armory sets replace equipment and skills by position while keeping current progression", () => {
  const { party } = fromSave(fixture());
  const saved = structuredClone(party);
  const current = structuredClone(party);
  current.level = 160;
  current.wair = 7;
  current.armory = 3;
  saved.roster = saved.roster.slice(0, 1);
  current.roster.push({
    ...actor("Warrior"),
    gear: ["AncientSword", "", "", ""],
  });
  const result = applyAssignment(current, saved);
  assert.deepEqual(result, {
    ...project(current),
    roster: [
      project(saved).roster[0],
      ...current.roster.slice(1).map((a) => actor(a.role)),
    ],
  });
  assert.equal(current.roster.at(-1)?.gear[0], "AncientSword");
  assert.throws(() => applyAssignment(saved, current), /more raiders/);
});

test("private backups reject inconsistent copy counts and invalid enchantments", () => {
  const e = fromSave(fixture());
  const input = JSON.parse(
    backup({
      ...e,
      id: "fixture",
      name: "test",
      snapshot: true,
      version: data.version,
    }),
  );
  const id = "SkillbookMightyBlowLevel1";
  input.stock.counts[id] = 2;
  input.stock.enchanted[id] = 1;
  input.stock.enchanted[id + "/EnchantmentImpact"] = 1;
  assert.deepEqual(restore(JSON.stringify(input)).stock, input.stock);
  input.stock.enchanted[id] = 2;
  assert.throws(() => restore(JSON.stringify(input)), /copies/);
  input.stock.enchanted = { [id + "/not-an-enchantment"]: 2 };
  assert.throws(() => restore(JSON.stringify(input)), /enchantment/);
  assert.throws(() => restore(" ".repeat(2100001)), /large/);
  assert.throws(() => decode(" ".repeat(250001)), /large/);
});

test("whole raider transfers preserve book variants, roles and inventory limits", () => {
  const { party, stock } = fromSave(fixture());
  party.roster = [actor("Warrior"), actor("Warrior"), actor("Mage")];
  const a = party.roster[0];
  a.gear[0] = "AncientSword";
  a.skills = ["SkillbookMightyBlowLevel1"];
  a.variants = [{ options: {}, enchants: ["EnchantmentImpact"] }];
  stock.counts.SkillbookMightyBlowLevel1 = 1;
  stock.enchanted["SkillbookMightyBlowLevel1/EnchantmentImpact"] = 1;
  const original = structuredClone(party);
  const swapped = previewTransfer(party, 0, 1, true, stock).party!;
  assert.deepEqual(swapped.roster[1], a);
  assert.deepEqual(swapped.roster[0], actor("Warrior"));
  const scarce = { ...stock, counts: { ...stock.counts, AncientSword: 1 } };
  for (const [state, from, to] of [
    [party, 0, 1],
    [swapped, 1, 0],
  ] as const) {
    const blocked = previewTransfer(state, from, to, false, scarce);
    assert.equal(blocked.party, undefined);
    assert.equal(blocked.issues.length, 2);
    assert.ok(
      blocked.issues[0].startsWith(
        "Warrior " + (to + 1) + " · Equipment 1 · Missing",
      ),
    );
    assert.ok(
      blocked.issues[1].startsWith(
        "Warrior " + (to + 1) + " · Skill 1 · Missing",
      ),
    );
  }
  assert.throws(() => previewTransfer(party, 0, 2, true), /Incompatible/);
  const copy = previewTransfer(party, 0, 1, false).party!;
  copy.roster[1].variants[0].enchants.pop();
  assert.deepEqual(copy.roster[0], a);
  assert.deepEqual(party, original);
});

test("every set bonus has a matching tooltip threshold and affected class", () => {
  for (const s of Object.values(sets)) {
    const rows = data.cards[s.ids[0]].filter((t) => t.part === "bonus");
    assert.equal(rows.length, s.effects.length, s.name);
    assert.deepEqual(
      s.thresholds,
      [...new Set(s.effects.map((e) => e.need))].sort((a, b) => a - b),
    );
    for (const [i, e] of setBonuses(s).entries()) {
      assert(rows[i].text.includes("(" + e.need + ")"), s.name);
      assert(e.text && !e.text.startsWith("Inactive:"), s.name);
    }
  }
});

test("set progress counts distinct pieces across raiders and keeps inventory separate", () => {
  const { party, stock } = fromSave(fixture());
  const s = sets.SetOfArcaneManufactory;
  party.roster = [actor("Warrior"), actor("Mage")];
  stock.counts[s.ids[0]] = 3;
  party.roster[0].gear[0] = s.ids[0];
  party.roster[0].gear[1] = s.ids[0];
  assert.deepEqual(setProgress(party, s, stock), {
    equipped: 1,
    owned: 1,
    next: 2,
    needed: 1,
  });
  stock.counts[s.ids[1]] = 1;
  assert.equal(setProgress(party, s, stock).owned, 2);
  party.roster[1].gear[0] = s.ids[1];
  assert.deepEqual(setProgress(party, s), {
    equipped: 2,
    owned: undefined,
    next: undefined,
    needed: 0,
  });
});
test("progress is private and distinguishes the current farm frontier from historic progress", () => {
  const f = fixture();
  Object.assign(f.s_subsystems, {
    maxFarmUnlocked: 4,
    maxFarmLevelReached: 19,
    softResetCount: 1,
    chainFinishedRaids: ["Crypt"],
    specificRaidUnlocks: ["DawnFortress"],
    unlockedBuildings: ["Armory", "not-a-building"],
  });
  const plan = fromSave(f);
  const progress = plan.stock.progress!;
  assert.deepEqual(progress.buildings, ["Armory"]);
  assert.deepEqual(progress.recipes, ["EnchantmentLuck"]);
  assert(
    progress.unlocked.includes("WoodsRaid") &&
      progress.unlocked.includes("Crypt") &&
      progress.unlocked.includes("DawnFortress"),
  );
  assert.equal(progress.frontier, 4);
  assert.equal(progress.highest, 19);
  assert(!encode(plan).includes("DawnFortress"));
  assert(!("stock" in decode(fragment(plan))));
  const copy = backup({
    ...plan,
    id: "test",
    name: "test",
    snapshot: true,
    version: data.version,
  });
  assert.deepEqual(restore(copy).stock.progress, progress);
});

import { acquisition } from "../src/acquisition.ts";
test("acquisition preserves overlapping channels and distinguishes direct and pooled sources", () => {
  assert.deepEqual([...acquisition.get("Tier12RarePriestItem2")!].sort(), [
    "Raid enemies",
    "Raid tier pools",
  ]);
  assert.ok(acquisition.get("AncientSword")?.has("Raid enemies"));
  assert.ok(acquisition.get("SkillbookHailOfArrows")?.has("Raider Upgrades"));
  assert.ok(acquisition.get("WolfPelt")?.has("Adventures"));
  assert.ok(acquisition.get("MercBookJudgement")?.has("Scholar's Tower"));
  assert.ok(acquisition.get("MercBookJudgement")?.has("Raid enemies"));
});

import { setChanges, fillRoster as completeRoster } from "../src/rules.ts";
test("set changes include indirect bonuses, free skills and only distinct pieces", () => {
  const base = { ...fresh(), roster: completeRoster([]) };
  const mage = base.roster.find((a) => a.role === "Mage")!;
  mage.gear[0] = "Tier9MageSetItem";
  const next = structuredClone(base);
  next.roster[0].gear[0] = "Tier9WarriorSetItem1";
  const [gain] = setChanges(base, next);
  assert.deepEqual([gain.from, gain.to, gain.bonuses.length], [1, 2, 3]);
  assert.equal(
    gain.bonuses.filter((b) => b.kind === "bonusSkillbookForRaiderType").length,
    2,
  );
  const priest = base.roster.findIndex((a) => a.role === "Priest");
  assert.equal(
    stats(next, next.roster[priest]).MAX_ENERGY -
      stats(base, base.roster[priest]).MAX_ENERGY,
    100,
  );
  assert.deepEqual(setChanges(next, base)[0].bonuses, gain.bonuses);
  const extra = structuredClone(next);
  extra.roster[1].gear[0] = "Tier9WarriorSetItem1";
  assert.deepEqual(setChanges(next, extra), []);
});

import { previewAssignment } from "../src/io.ts";
test("reserved gear identifies its owner and the affected slot", () => {
  const { party, stock } = fromSave(fixture());
  party.roster[0].gear[1] = "LeatherArmor";
  assert.match(
    conflicts(party, stock)[0],
    /Warrior 1 · Equipment 2 .*No spare Worn Leather Armor.*God’s Finger/,
  );
});
test("Armory reserves exact book matches before suggesting remaining copies without changing the saved build", () => {
  const { party, stock } = fromSave(fixture());
  const book = "SkillbookMightyBlowLevel1";
  party.roster = [actor("Warrior"), actor("Warrior")];
  const saved = structuredClone(party);
  for (const a of saved.roster) {
    a.skills = [book];
    a.variants = [{ options: {}, enchants: ["EnchantmentImpact"] }];
  }
  stock.counts[book] = 2;
  stock.enchanted[book] = 1;
  stock.enchanted[book + "/EnchantmentImpact"] = 1;
  const snapshot = structuredClone({ party, stock, saved });
  const review = previewAssignment(party, saved, stock);
  assert.deepEqual(review.issues, []);
  assert.equal(review.substitutions.length, 1);
  assert.match(review.substitutions[0], /Warrior 2.*Impact → Unenchanted/);
  assert.deepEqual(review.party!.roster[0].variants[0].enchants, [
    "EnchantmentImpact",
  ]);
  assert.deepEqual(review.party!.roster[1].variants[0].enchants, []);
  assert.deepEqual({ party, stock, saved }, snapshot);
  assert.equal(conflicts(saved, stock).length, 1);
});
test("identical buff duration modifiers use the game label and remain interchangeable with older backups", () => {
  const ritual = data.enchants.find((e) => e.id === "EnchantmentRitual")!;
  const blessing = data.enchants.find((e) => e.id === "EnchantmentBlessing")!;
  assert.deepEqual(ritual.mods, blessing.mods);
  assert.deepEqual(ritual.allowed, blessing.allowed);
  const f = fixture(),
    book = "SkillbookDisarm";
  const { party, stock } = fromSave({
    ...f,
    s_subsystems: {
      ...f.s_subsystems,
      learnedSkills: [[{ book, ench: ritual.mods }]],
    },
  });
  assert.deepEqual(party.roster[0].variants[0].enchants, [blessing.id]);
  const previous = structuredClone(stock);
  previous.enchanted = { [book + "/" + ritual.id]: 1 };
  assert.deepEqual(conflicts(party, previous), []);
  const manual = structuredClone(party);
  manual.roster[0].variants[0].enchants = [ritual.id];
  assert.deepEqual(conflicts(manual, stock), []);
  assert.deepEqual(previewAssignment(party, manual, stock).substitutions, []);
  assert.deepEqual(
    decode(encode({ party: manual, loadouts: {} })).party,
    manual,
  );
});
test("quest status separates manual claims from automatic completion and stays in local backups", () => {
  const f = fixture();
  Object.assign(f.s_subsystems, { maxFarmUnlocked: 1 });
  Object.assign(f.s_subsystems.meta, {
    prophecies: {
      ClearRaidCrypt: 1,
      ToArms: 1,
      FindMineBlueprint: 1,
      enterRaid_q1: 2,
      placeBuilding_q1: 3,
      HireRaider2: 1,
    },
    quests: {
      hidden: ["HireRaider2"],
      claimed: ["ToArms"],
      readied: ["ToArms"],
    },
  });
  const plan = fromSave(f);
  const log = plan.stock.progress!.quests;
  assert.deepEqual(log, {
    ClearRaidCrypt: "Ready to claim",
    ToArms: "Claimed",
    FindMineBlueprint: "Completed",
    enterRaid_q1: "Active",
    placeBuilding_q1: "Unavailable",
    HireRaider2: "Hidden",
  });
  assert(!encode(plan).includes("Ready to claim"));
  assert.deepEqual(
    restore(
      backup({
        ...plan,
        id: "test",
        name: "test",
        version: data.version,
        snapshot: true,
      }),
    ).stock.progress.quests,
    log,
  );
});

import { farmLevels, baseRates } from "../src/farms.ts";
test("farm rates use only measured kills and map bounties", () => {
  assert.equal(farmLevels.length, 67);
  for (const f of farmLevels) {
    assert.equal(baseRates(f, ""), undefined);
    assert.equal(baseRates(f, "-1"), undefined);
    assert.deepEqual(baseRates(f, "0"), { xp: 0, gold: 0 });
    assert.deepEqual(baseRates(f, "2.5"), {
      xp: 150 * f.xpBounty,
      gold: 150 * f.goldBounty,
    });
  }
});
import { selectedStats, equipmentUrl, gearKeys } from "../src/equipment.ts";
test("stat links retain ranking order and ignore unknown or repeated filters", () => {
  const keys = gearKeys.slice().reverse();
  const url = new URL(equipmentUrl(keys), "https://example.test");
  assert.deepEqual(
    selectedStats(url.search + "&stat=INVALID&stat=DAMAGE"),
    keys,
  );
  assert.equal(equipmentUrl([]), "/equipment/");
});

test("Global search ranks exact names before partial hits and supports unordered words", async () => {
  const { searchPages } = await import("../src/index.ts");
  assert.deepEqual(searchPages("  "), []);
  assert.equal(searchPages("  ancient SWORD ")[0].name, "Ancient Sword");
  assert.ok(
    searchPages("sword ancient").some((p) => p.name === "Ancient Sword"),
  );
  assert.equal(searchPages("a").length, 9);
  assert.equal(searchPages("Crypt")[0].name, "Crypt");
});

test("Manual hire status uses the saved roster, Guild Discount and gold", async () => {
  const { hireState, restoreHiring, contractPrice } =
    await import("../src/hiring.ts");
  const { mercs } = await import("../src/rules.ts");
  const [a, b] = mercs;
  const h = {
    active: [] as string[],
    away: [b],
    hired: [],
    waiting: [a],
    guild: true,
    discount: 3,
  };
  const s = {
    mercs,
    mercSlots: 1,
    gold: 69,
    progress: { hiring: h },
  } as unknown as import("../src/rules.ts").Stock;
  assert.deepEqual(hireState(s, a), { status: "Need gold", cost: 70 });
  s.gold++;
  assert.equal(hireState(s, a).status, "Can rehire");
  assert.equal(hireState(s, b).status, "On adventure");
  h.active.push(b);
  assert.equal(hireState(s, a).status, "No free slots");
  assert.equal(hireState({ ...s, progress: undefined }, a).status, "Unlocked");
  assert.throws(() => restoreHiring({ ...h, discount: 6 }));
  assert.throws(() => restoreHiring({ ...h, hired: ["unknown"] }));
  assert.deepEqual(contractPrice(100, 50), { hourly: 10900, fee: 545 });
});

test("Guild totals cover only the requested upgrades and count each material separately", async () => {
  const { guildCost, guildRanks } = await import("../src/guild.ts");
  const g = data.guild.find((g) => g.key === "guildDiscount")!;
  assert.equal(guildRanks({})[g.key], 0);
  assert.throws(() => guildRanks({ guildDiscount: 6 }));
  assert.throws(() => guildCost(g, 3, 2));
  assert.deepEqual(guildCost(g, 2, 2), []);
  const totals = guildCost(g, 1, 3);
  assert.equal(totals.find((t) => t.id === "MysteryStone")?.amount, 7);
  assert.equal(totals.find((t) => t.id === "Obsidian")?.amount, 15);
});

test("Armory follows saved stack order across unrelated gear edits", async () => {
  const { readBookOrder, restoreBookOrder } =
    await import("../src/book-order.ts");
  const { party, stock } = fromSave(fixture());
  const id = "SkillbookMightyBlowLevel1";
  const grace = id + "/EnchantmentGrace",
    quick = id + "/EnchantmentQuckness";
  party.roster = [actor("Warrior")];
  const saved = structuredClone(party);
  saved.roster[0].skills = [id];
  saved.roster[0].variants = [{ options: {}, enchants: ["EnchantmentImpact"] }];
  stock.counts[id] = 3;
  stock.enchanted = { [quick]: 1, [grace]: 1, [id]: 1 };
  const rest = Array.from({ length: 12 }, (_, i) => i);
  const settings = {
    rest,
    groups: rest.map((i) => ({ from: i, to: i })),
    rules: [] as string[],
  };
  const d = {
    meta: { bagSettings: settings },
    inventory: [
      { name: id, key: quick, slot: 5 },
      { name: id, key: grace, slot: 2 },
    ],
  };
  stock.bookOrder = readBookOrder(d, party, (v) => v.key);
  assert.deepEqual(stock.bookOrder?.stacks, [grace, quick]);
  assert.deepEqual(
    previewAssignment(party, saved, stock).party!.roster[0].variants[0]
      .enchants,
    ["EnchantmentGrace"],
  );
  assert.throws(() =>
    restoreBookOrder({ equipped: [], stacks: [quick, quick] }, stock.enchanted),
  );
  party.roster[0].gear[0] = "AncientSword";
  assert.deepEqual(previewAssignment(party, saved, stock).issues, []);
  party.roster[0].skills = [id];
  party.roster[0].variants = [{ options: {}, enchants: ["EnchantmentGrace"] }];
  assert.match(previewAssignment(party, saved, stock).issues[0], /bag order/);
  settings.rules.push("custom");
  assert.equal(
    readBookOrder(d, party, (v) => v.key),
    undefined,
  );
  assert.equal(
    encode({ party: saved, loadouts: {}, stock } as any),
    encode({ party: saved, loadouts: {} }),
  );
});

test("Old links use the writer's slot and setting order even after a catalog change", async () => {
  const { buildVersions } = await import("../src/build-versions.ts");
  const original = {
    versions: ["first"],
    keys: ["level", "wair"],
    ids: ["", "Sword", "Removed"],
  };
  const replacement = {
    versions: ["next"],
    keys: ["wair", "level"],
    ids: ["", "New", "Sword"],
  };
  const tables = buildVersions(
    [original, replacement],
    "next",
    { New: true, Sword: true },
    { level: 0, wair: 0 },
  );
  const a = tables.forVersion("first"),
    b = tables.forVersion("next");
  assert.equal(a.resolve(1), "Sword");
  assert.equal(b.resolve(1), "New");
  assert.equal(b.code(a.resolve(1)), 2);
  assert.equal(a.code("Sword"), 1);
  assert.equal(a.keys[0], "level");
  assert.equal(b.keys[0], "wair");
  assert.throws(() => a.resolve(2), /no longer available: Removed/);
  assert.throws(() => a.code("New"), /absent/);
  assert.throws(() => tables.forVersion("future"));
  assert.throws(
    () => buildVersions([original, original, replacement], "next", {}, {}),
    /Repeated/,
  );
});

test("WAIR projections include the claim fee and keep pending artifacts private", async () => {
  const { researchBudget } = await import("../src/research.ts");
  const f = fixture(),
    original = fromSave(f);
  const withClaim = (n: number) => {
    f.s_subsystems.permUpgrades = JSON.stringify({
      s_points: 1,
      s_unlockedUpgrades: [],
      s_earnedPoints: n,
    });
    return fromSave(f);
  };
  const p = withClaim(330);
  assert.equal(encode(p), encode(original));
  const archive = backup({
    ...p,
    id: "local",
    name: "Test",
    version: data.version,
    snapshot: true,
  });
  assert.equal(restore(archive).stock.pendingArtifacts, 330);
  assert.throws(() =>
    restore(archive.replace('"pendingArtifacts":330', '"pendingArtifacts":-1')),
  );
  const result = researchBudget(0, 2, p.stock);
  assert.deepEqual(result.total, {
    Gold: 30000,
    Wisdom: 20000,
    "Various Metals": 60,
    Obsidian: 15,
  });
  assert.deepEqual(result.reset, {
    fee: 3300,
    claim: 330,
    after: undefined,
    missingGold: 33290,
    missingWisdom: 19669,
  });
  assert.equal(researchBudget(0, 1, original.stock).reset, undefined);
  assert.equal(researchBudget(0, 1, withClaim(0).stock).reset, undefined);
  assert.throws(() => withClaim(-1));
  assert.throws(() => researchBudget(1, 1001));
});

import { clearRewards } from "../src/farms.ts";
test("Farm milestones repeat separately from gold, items and spendable Artifacts", () => {
  assert.equal(clearRewards(9).gold, 600);
  assert.equal(clearRewards(9).pending, 100);
  assert.equal(clearRewards(10).pending, 0);
  assert.equal(clearRewards(46).spendable, 450);
  assert.equal(clearRewards(46).gold, 0);
  assert.ok(clearRewards(50).item);
  assert.equal(clearRewards(50).spendable, 0);
  assert.equal(clearRewards(69).pending, 700);
  for (const { level } of farmLevels) {
    const r = clearRewards(level);
    assert.equal([r.gold, r.spendable, r.item].filter(Boolean).length, 1);
  }
});
