import test from "node:test";
import assert from "node:assert/strict";
import { findPages, pages, searchPages } from "../src/index.ts";
test("Player questions lead to the relevant action or effect", () => {
  for (const [q, path] of Object.entries({
    "How do I recruit Brian?": "/mercenaries/HolyWarrior/",
    "avoid ice shard aoe": "/automation/AvoidAOEUpgrade/",
    "avoid beam": "/automation/AvoidAOEUpgrade/",
    "reset cost": "/mechanics/Reset/",
    "Crit chance": "/mechanics/Stats/?stat=CRITICAL_HIT_CHANCE",
    "dispel enrage": "/skills/SkillbookCalmingShot/",
    "healing reduction": "/skills/SkillbookCleanse/",
    Dwarfcast: "/enemies/WoodsRaid-witch/#ability-dwarfcast",
    "Harpy Green Ray": "/enemies/WoodsRaid-harpy/#ability-green-ray",
    "Where can I find Ancient Sword?": "/equipment/AncientSword/",
  }))
    assert.equal(searchPages(q)[0]?.path, path, q);
  assert.equal(searchPages("Gotz")[0]?.name, "Götz");
  for (const q of ["poison", "reset cost", "crit chance", "dispel"]) {
    const results = searchPages(q);
    assert.equal(new Set(results.map((r) => r.path)).size, results.length);
  }
});
test("Raider Upgrades retain their links and old search terms", () => {
  for (const q of ["automation", "AI upgrade", "Raider Upgrades"]) {
    assert.ok(
      searchPages(q).some(
        (p) =>
          p.section === "Raider Upgrades" && p.path.startsWith("/automation/"),
      ),
      q,
    );
  }
});
test("Task queries distinguish directories, stock rules, specific abilities and missing results", () => {
  for (const [q, path] of Object.entries({
    "How do I change my party?": "/party/",
    "How do I get more Raider Upgrade slots?": "/automation/",
    "AI slots": "/automation/",
    "mercenary skills": "/mercenary-books/",
    "Where do I get mercenary books?": "/traders/ScholarsTower/",
    "tower stock": "/traders/ScholarsTower/",
    "Can I dodge Green Ray?": "/automation/AvoidAOEUpgrade/",
    "Which attacks can I dodge?": "/automation/AvoidAOEUpgrade/",
    "remove debuff": "/skills/SkillbookCleanse/",
    "dispel buffs": "/skills/SkillbookCalmingShot/",
    "minimum energy": "/mechanics/Stats/?stat=MIN_ENERGY",
  }))
    assert.equal(searchPages(q)[0]?.path, path, q);
  assert.ok(
    searchPages("energy drain").some((p) =>
      p.path.endsWith("#ability-green-ray"),
    ),
  );
  for (const q of ["?!", "   ", "zzqxx"]) assert.deepEqual(searchPages(q), []);
});

test("an interrupted index build can finish without losing results", async () => {
  const { createSearch } = await import("../src/search.ts");
  const { get, pages } = await import("../src/index.ts");
  const index = createSearch(pages, get);
  const pending = index.prepare();
  assert.equal(pending.next().done, false);
  assert.deepEqual(index.searchPages("ar"), searchPages("ar"));
  assert.deepEqual(
    index.searchPages("energy drain"),
    searchPages("energy drain"),
  );
  for (const _ of pending) {
    /* finish in the background */
  }

  for (const q of [
    "Suck Blood",
    "mana",
    "Blood Lust",
    "Götz",
    "stun",
    "maximum HP",
  ]) {
    assert.deepEqual(index.searchPages(q), searchPages(q));
  }
});

test("nine distinct name matches fill the list without reading descriptions", async () => {
  const { createSearch } = await import("../src/search.ts");
  const { get } = await import("../src/index.ts");
  const pages = Array.from({ length: 10 }, (_, i) => ({
    id: String(i),
    name: "Test blade " + i,
    section: "Equipment",
    path: "/equipment/" + i + "/",
    icon: "blade",
    get terms(): string {
      throw Error("Unexpected description lookup");
    },
  }));
  assert.deepEqual(
    createSearch(pages, get).searchPages("blade"),
    pages.slice(0, 9),
  );
});

test("Visitors can reach tools and guides without knowing item names", () => {
  for (const [q, path] of Object.entries({
    "first raid": "/items/KeyToCrypt/",
    "How do I unlock my first raid?": "/items/KeyToCrypt/",
    "enter the first raid": "/items/KeyToCrypt/",
    "unlock first raid": "/items/KeyToCrypt/",
    "Lord Pumpkin": "/enemies/HalloweenSpecial-LordPumpkin/",
    prestige: "/mechanics/Reset/",
    "world drops": "/loot/",
    "spiked slimes": "/farms/woods2/#spiked-slimes",
    "buff duration upgrade": "/items/PermanentUpgradeItem7/",
    "first reset": "/mechanics/Reset/",
    "How do I get Wisdom?": "/mechanics/Reset/",
    "spend wisdom": "/mechanics/Wisdom/",
    "raid unlocks": "/mechanics/Reset/",
    save: "/library/",
    "import a save": "/library/",
    "Where are my goals?": "/goals/",
    goals: "/goals/",
    guides: "/mechanics/",
    "quick reference": "/mechanics/",
    "merc skills": "/mercenary-books/",
    "raider skills": "/skills/",
    "loot tables": "/loot/",
    "equipment sets": "/sets/",
    "guild research": "/guild/",
    "skill priority": "/party/?tab=skills",
    "How can I reorder skills?": "/party/?tab=skills",
    enemies: "/enemies/",
  }))
    assert.equal(searchPages(q)[0]?.path, path, q);
  assert.ok(
    searchPages("How to remove poison")[0]?.path.endsWith("#ability-poison"),
  );
  assert.ok(searchPages("save").some((p) => p.name.includes("Martyr")));
  assert.ok(searchPages("goa").some((p) => p.path === "/goals/"));
});

test("Symptom searches name the move and distinguish both ice storm mechanics", () => {
  for (const term of ["shrinking spell", "shrinking", "shrink", "shrunk"])
    assert.equal(
      searchPages(term)[0].path,
      "/enemies/WoodsRaid-witch/#ability-dwarfcast",
    );
  const matches = searchPages("ice storm").filter(
    (p) => p.section === "Ability",
  );
  assert.deepEqual(
    new Set(matches.map((p) => p.name)),
    new Set([
      "Snow Storm · Yeti",
      "Ice Shard AOE · Ice Elemental",
      "Ice Shard AOE · Metal Elemental",
    ]),
  );
  assert.equal(
    searchPages("storm")[0].path,
    "/enemies/RavagedAbode-yeti/#ability-snow-storm",
  );
});

test("Player shorthand leads to rules and sources, with the drop rule apart from each tier", () => {
  for (const [query, path] of Object.entries({
    "200% crit": "/mechanics/Stats/?stat=CRITICAL_HIT_CHANCE",
    "crit cap": "/mechanics/Stats/?stat=CRITICAL_HIT_CHANCE",
    "Can I crit twice?": "/mechanics/Stats/?stat=CRITICAL_HIT_CHANCE",
    "crit chance above 100%": "/mechanics/Stats/?stat=CRITICAL_HIT_CHANCE",
    "global drops": "/loot/",
    "T10 drops": "/loot/10/",
    "tier 1 loot": "/loot/1/",
    AW: "/mechanics/Wisdom/",
    "How do I reduce kills per map?": "/items/PermanentUpgradeItem13/",
    "offline farming": "/mechanics/Offline/",
    artifacts: "/mechanics/Reset/",
  }))
    assert.equal(searchPages(query)[0]?.path, path, query);
});

test("Partial and reordered phrases open named sections and preserve the source", () => {
  for (const q of [
    "spiked",
    "spiked sl",
    "slimes",
    "slime event",
    "slime spike",
    "woods spiked",
    "event",
  ]) {
    const [page] = searchPages(q);
    assert.equal(page.path, "/farms/woods2/#spiked-slimes", q);
    assert.equal(page.name, "Spiked Slimes");
    assert.equal(page.context, "Woods");
  }
  assert.equal(searchPages("harp")[0].name, "Harpy");
  assert.equal(searchPages("green r")[0].name, "Green Ray · Harpy");
  assert.deepEqual(
    searchPages("ice sha")
      .slice(0, 2)
      .map((p) => p.name),
    ["Ice Shard AOE · Ice Elemental", "Ice Shard AOE · Metal Elemental"],
  );
  assert.deepEqual(
    searchPages("tier 1 dr")
      .filter((p) => p.section === "Loot")
      .slice(0, 1)
      .map((p) => p.id),
    ["1"],
  );
  assert.deepEqual(searchPages("respec"), []);
});

test("Common abbreviations and tasks lead to the relevant guide or directory", () => {
  for (const [q, path] of Object.entries({
    "merc book": "/mercenary-books/",
    "aw cost": "/mechanics/Wisdom/",
    "artifact farm": "/mechanics/Reset/",
    afk: "/mechanics/Offline/",
    "crit dmg": "/mechanics/Stats/?stat=CRITICAL_HIT_DAMAGE_BONUS",
    dodge: "/automation/AvoidAOEUpgrade/",
    "dispel enr": "/skills/SkillbookCalmingShot/",
    skill: "/skills/",
  }))
    assert.equal(searchPages(q)[0]?.path, path, q);
  assert.equal(searchPages("where can I farm dust?")[0]?.name, "Magic Dust");
  assert.deepEqual(
    searchPages("dispel")
      .slice(0, 2)
      .map((p) => p.id),
    ["SkillbookCleanse", "SkillbookCalmingShot"],
  );
});

test("Every named page is reachable by its displayed name, including duplicate names", async () => {
  const { pages } = await import("../src/index.ts");
  for (const page of pages) {
    assert.ok(
      searchPages(page.name).some((result) => result.path === page.path),
      page.path,
    );
  }
});

test("Directory synonyms lead to lists before individual entries", () => {
  for (const [q, path] of Object.entries({
    bosses: "/enemies/",
    gear: "/equipment/",
    crafting: "/recipes/",
    "gear sets": "/sets/",
    mercs: "/mercenaries/",
    "world loot": "/loot/",
    "raids by tier": "/raids/",
    "wair costs": "/mechanics/WAIR/",
    party: "/party/",
    skillbook: "/skills/",
  }))
    assert.equal(searchPages(q)[0]?.path, path, q);
});

test("Source questions preserve the subject and explicit loot routes", () => {
  for (const [q, path] of Object.entries({
    "Where does Obsidian drop?": "/items/Obsidian/",
    "Obsidian drops": "/items/Obsidian/",
    "Sources for Magic Dust": "/items/MagicDust/",
    "Who drops Ancient Sword?": "/equipment/AncientSword/",
    "Harpy loot": "/enemies/WoodsRaid-harpy/",
    "What does WAIR do?": "/mechanics/WAIR/",
    "Where can I get mercenary books?": "/traders/ScholarsTower/",
    "tier 12 drops": "/loot/12/",
    "gear comparison": "/equipment/",
    "skillbook levels": "/skills/",
    "unlock mercenaries": "/mercenaries/",
    "crafting materials": "/recipes/",
    "gear with crit chance": "/equipment/?stat=CRITICAL_HIT_CHANCE",
    "damage reduction gear": "/equipment/?stat=ALL_DEFENSE_MODIFIER",
  }))
    assert.equal(searchPages(q)[0]?.path, path, q);
  assert.deepEqual(searchPages("mysteryxyz drops"), []);
});

test("Combat symptoms resolve within the named encounter before other fights in the raid", () => {
  for (const q of [
    "bandit taunt",
    "Throne Room aggro",
    "why does the Bandit Boss ignore taunt?",
    "saving throw Bandit Boss",
  ])
    assert.equal(
      searchPages(q)[0]?.path,
      "/enemies/BanditCastle3-raid_banditBoss/#ability-focus-on-the-weakest",
      q,
    );
  for (const q of [
    "aggro",
    "my tank keeps losing aggro",
    "boss switches targets",
  ]) {
    const hits = searchPages(q);
    assert.equal(hits[0].id, "SkillbookTauntActive");
    assert.equal(hits.filter((p) => p.section === "Ability").length, 6);
  }
  assert.equal(
    searchPages("anubis healing")[0].name,
    "Life Steal AOE · Anubis",
  );
  assert.equal(searchPages("witch cleanse")[0].name, "Dwarfcast · Witch");
  assert.equal(searchPages("harpy dodge")[0].name, "Green Ray · Harpy");
  assert.equal(searchPages("axe throw")[0].id, "SkillbookSavingThrow");
  assert.equal(findPages("harpy taunt").exact, false);
});

test("Progression tasks lead to unlock conditions, stat sources and costs", () => {
  for (const [query, path] of Object.entries({
    "How do I unlock Witch Woods?": "/raids/WoodsRaid/",
    "unlock the temple": "/buildings/TempleoftheAncients/",
    "how do I get more wisdom": "/mechanics/Reset/",
    "how to gain expertise": "/mechanics/Expertise/",
    "how do I get more HP": "/mechanics/Stats/?stat=MAX_HP",
    "increase crit chance": "/mechanics/Stats/?stat=CRITICAL_HIT_CHANCE",
    "boss abilities": "/enemies/",
    "upgrade gear": "/mechanics/WAIR/",
  }))
    assert.equal(searchPages(query)[0]?.path, path, query);
});

test("The event and its consumable point to different destinations", () => {
  assert.equal(
    searchPages("graveyard raid")[0]?.path,
    "/raids/HalloweenSpecial/",
  );
  for (const phrase of ["ghost drops", "halloween soul"])
    assert.equal(searchPages(phrase)[0]?.path, "/items/HalloweenSoulOfGirl/");
  for (const phrase of ["graveyard ghosts", "town ghosts"])
    assert.equal(searchPages(phrase)[0]?.path, "/buildings/Graveyard/");
  assert.equal(
    searchPages("Halloween raid")[0]?.path,
    "/raids/HalloweenSpecial/",
  );
  assert.equal(
    searchPages("Soul of pitiful girl")[0]?.path,
    "/items/HalloweenSoulOfGirl/",
  );
});
import { data } from "../src/rules.ts";
test("Map numbers refer to farms, separate from loot tiers and item sources", () => {
  for (const [i, f] of data.farms.entries()) {
    for (const key of ["farm", "map", "farm map", "farm level"]) {
      const q = key + " " + (i + 1);
      assert.equal(searchPages(q)[0]?.path, "/farms/" + f.mapKey + "/", q);
    }
  }
  // The maps repeat after the last one.
  assert.equal(searchPages("map 68")[0]?.path, "/farms/woods2/");
  assert.equal(searchPages("map 141")[0]?.path, "/farms/desert1/");
  assert.equal(searchPages("tier 9")[0]?.path, "/loot/9/");
  assert.equal(searchPages("farm obsidian")[0]?.path, "/items/Obsidian/");
  for (const q of ["aa", "aa farming", "reset farming"])
    assert.equal(searchPages(q)[0]?.path, "/mechanics/Reset/");
  assert.equal(searchPages("gold farming")[0]?.path, "/farms/");
});
test("Tier and stat shorthand opens a populated equipment filter", () => {
  for (const [q, path] of Object.entries({
    "t10 crit chance": "?stat=CRITICAL_HIT_CHANCE&minTier=10&maxTier=10",
    "tier 9 gear with crit damage":
      "?stat=CRITICAL_HIT_DAMAGE_BONUS&minTier=9&maxTier=9",
    "combat speed gear t10": "?stat=ATTACK_SPEED&minTier=10&maxTier=10",
    "t8 equipment": "?minTier=8&maxTier=8",
  }))
    assert.equal(searchPages(q)[0]?.path, "/equipment/" + path, q);
  assert.equal(searchPages("tier 10 loot")[0]?.path, "/loot/10/");
  assert.ok(
    !searchPages("t999 gear").some((p) => p.path.startsWith("/equipment/?")),
  );
});

test("Directory search icons ship even when the homepage uses different art", async () => {
  const { groups, directory } = await import("../src/directories.ts");
  const { existsSync } = await import("node:fs");
  for (const section of Object.keys(groups)) {
    const link = searchPages(section).find(
      (p) => p.path === directory(section),
    );
    assert.ok(link && existsSync("public/art/" + link.icon + ".png"), section);
  }
});

test("player questions lead to the relevant source, unlock or mechanic", () => {
  for (const [q, path] of Object.entries({
    "mysterious stones": "/items/MysteryStone/",
    "where can I get mysterious stones?": "/items/MysteryStone/",
    "Various metals": "/items/VariousMetals/",
    "unlock mining": "/items/BuildingPlanMiningCave/",
    "how to start mining": "/items/BuildingPlanMiningCave/",
    "how to unlock the mine": "/items/BuildingPlanMiningCave/",
    "Lucky Strike": "/buildings/MiningCave/",
    "Golden Sword drop chance": "/equipment/GoldenSword/",
    "drop odds for Golden Sword": "/equipment/GoldenSword/",
    "adventure cost": "/mechanics/Adventures/",
    "what carries over": "/mechanics/Reset/",
    "Anubis autoheal":
      "/enemies/TombOfThePharao-anubis/#ability-life-steal-aoe",
    "spell casting speed": "/mechanics/Stats/?stat=ATTACK_SPEED",
  }))
    assert.equal(searchPages(q)[0]?.path, path, q);
});

test("repeat raids and soft resets lead to separate timers", () => {
  for (const q of [
    "raid cooldown",
    "when do raids reset?",
    "raid timer",
    "raid lockout",
  ])
    assert.equal(searchPages(q)[0]?.path, "/mechanics/RaidCooldown/", q);
  assert.equal(searchPages("soft reset")[0]?.path, "/mechanics/Reset/");
});

test("mastery switches lead to Eternal Archive", () => {
  for (const q of ["mastery bonus", "raid knowledge", "guard mastery"])
    assert.equal(searchPages(q)[0]?.path, "/buildings/EternalArchive/", q);
});

test("Heist searches open the reward explanation", () => {
  for (const q of ["Heist", "Heist talent", "adventure profit"])
    assert.equal(searchPages(q)[0]?.path, "/mechanics/Adventures/#heist", q);
});

test("rarity and currency can both be found from a broad artifact search", () => {
  for (const q of [
    "artifacts by tier",
    "all artifacts by tiers",
    "legendary artifact farming",
    "artifact gear",
    "how to get legendary artifacts",
  ])
    assert.equal(searchPages(q)[0]?.path, "/equipment/?rarity=artifact", q);
  assert.equal(searchPages("ancient artifacts")[0]?.path, "/mechanics/Reset/");
  assert.deepEqual(
    new Set(
      searchPages("artifacts")
        .slice(0, 2)
        .map((p) => p.path),
    ),
    new Set(["/equipment/?rarity=artifact", "/mechanics/Reset/"]),
  );
  assert.equal(
    searchPages("tier 12 artifacts")[0]?.path,
    "/equipment/?rarity=artifact&minTier=12&maxTier=12",
  );
});

test("building actions and farm numbers survive conversational wording", () => {
  for (const [q, path] of Object.entries({
    "where do I upgrade my Armory?": "/buildings/Armory/",
    "how to upgrade the war tent": "/buildings/WarTent/",
    "tower set bonus": "/buildings/GodsFingerTower/",
    "what resets on prestige": "/mechanics/Reset/",
    "farm 12": "/farms/ruthlessClan1/",
  }))
    assert.equal(searchPages(q)[0]?.path, path, q);
  assert.deepEqual(
    searchPages("armory and war tent")
      .slice(0, 2)
      .map((p) => p.id),
    ["Armory", "WarTent"],
  );
});

test("mercenary and Fireball questions lead to the relevant rule", () => {
  for (const q of [
    "mercenary death",
    "re-hire",
    "what happens if a mercenary dies",
    "mercenary rehire",
  ])
    assert.equal(searchPages(q)[0]?.path, "/buildings/MercenaryGuild/", q);
  for (const q of [
    "instant fireball",
    "fireball casting speed",
    "inner combustion attack speed",
  ])
    assert.equal(
      searchPages(q)[0]?.path,
      "/skills/SkillbookInnerCombustion/",
      q,
    );
  assert.equal(
    searchPages("fireball")[0]?.path,
    "/skills/SkillbookFireballActiveLevel1/",
  );
});

test("Collector searches reach the actual skillbook even if a boss uses the same attack", () => {
  for (const [q, id] of Object.entries({
    "protective shield drop": "SkillbookProtectiveShield",
    "earth shaker": "SkillbookEarthShaker",
    "where does rejuvenation III drop": "SkillbookRejuvenationLevel3",
    "mark enemy 2": "SkillbookMarkEnemyLevel2",
    "focused shot III": "SkillbookFocusedShotLevel3",
    "rallying cry II": "SkillbookRallyingCryLevel2",
  }))
    assert.equal(searchPages(q)[0]?.path, "/skills/" + id + "/", q);
  assert(
    searchPages("protective shield").some((p) =>
      p.path.includes("#ability-protective-shield"),
    ),
  );
});
test("Short tier searches include the raid maps alongside the rewards", () => {
  for (const q of ["t10", "tier 10"])
    assert.deepEqual(
      searchPages(q)
        .slice(0, 2)
        .map((p) => p.path),
      ["/loot/10/", "/raids/BanishedWarriors/"],
    );
  for (const q of ["t10 bosses", "tier 10 help", "t10 map"])
    assert.equal(searchPages(q)[0]?.path, "/raids/BanishedWarriors/");
  assert.equal(
    searchPages("t1 raids").filter((p) => p.section === "Raids").length,
    4,
  );
});

test("Bartering searches include each workshop that sells to visitors", () => {
  assert.deepEqual(
    searchPages("bartering").map((p) => p.id),
    ["WeaponForge", "ArmorForge", "Leatherworker"],
  );
  assert.equal(searchPages("bartering armor smith")[0].id, "ArmorForge");
});

test("Exact book ranks and matching recipes come before longer names", () => {
  assert.deepEqual(
    searchPages("Brothers' Share I")
      .slice(0, 2)
      .map((p) => p.id),
    ["MercBookBrothersShareCommon", "MercBookBrothersShareBrotherCommon"],
  );
  assert.deepEqual(
    searchPages("Sacred Rite")
      .slice(0, 2)
      .map((p) => p.section),
    ["Skills", "Recipes"],
  );
});

test("Quest tracker help leaves the general quest directory first for browsing", () => {
  assert.equal(searchPages("quests")[0].name, "Quests");
  for (const q of [
    "quest tracker disappeared",
    "quest tracking",
    "auto-track new quests",
  ])
    assert.equal(searchPages(q)[0]?.path, "/quests/", q);
});

test("Catalog entries are in the first three results for their displayed names without book prefixes", () => {
  for (const section of [
    "Skills",
    "Equipment",
    "Items",
    "Mercenary books",
    "Quests",
    "Raids",
    "Buildings",
    "Enemies",
    "Sets",
    "Mercenaries",
    "Farms",
    "Recipes",
  ]) {
    const list = pages.filter((page) => page.section === section);
    assert(list.length, section);
    for (const page of list) {
      const term = page.name.replace(/^Skillbook: |^Mercenary skill: /, "");
      assert(
        searchPages(term)
          .slice(0, 3)
          .some((p) => p.path === page.path),
        term + " → " + page.path,
      );
    }
  }
});

test("Every achievement is found by its name and by its task", async () => {
  const { achievements, achievementAnchor } =
    await import("../src/progression.ts");
  const path = (title: string) =>
    "/mechanics/Achievements/#" + achievementAnchor(title);
  assert.equal(
    new Set(achievements.map((a) => path(a.title))).size,
    achievements.length,
  );
  for (const a of achievements.filter((a) => !a.hidden))
    for (const q of [a.title, a.text])
      assert(
        searchPages(q).some((p) => p.path === path(a.title)),
        q,
      );
  assert.equal(searchPages("robbing")[0]?.path, path("Robbing the Robbers"));
  assert(
    searchPages("crypt achievement").some(
      (p) => p.path === path("You Again?!"),
    ),
  );
  // The raid itself comes first.
  assert.equal(searchPages("worlds end")[0]?.path, "/raids/WorldsEnd/");
});
test("Hidden achievements only show up for their whole name", () => {
  const found = (q: string) =>
    searchPages(q).some((p) => p.section === "Achievement");
  assert(found("Kotaro Nemesis"));
  for (const q of ["kotaro", "sort a full inventory bag", "reignite the seal"])
    assert(!found(q), q);
});
test("What a mercenary learns leads to the mercenary", () => {
  assert.equal(
    searchPages("pickpocket")[0]?.path,
    "/mercenaries/Bandit/?milestone=Pickpocket#milestones",
  );
  // The stat matters more than a milestone with the same name.
  assert.equal(searchPages("health")[0]?.section, "Stat");
});
test("One wrong letter or a missing space still finds the page", () => {
  for (const [q, name] of Object.entries({
    "casle of the undying": "Castle of the Undying",
    "zomie boss": "Zombie Boss",
    "metl elemental": "Metal Elemental",
    redrose: "Red Rose",
    "ruthless clan 3": "ruthlessClan3",
    "tomb of the pharaoh": "Tomb of the Pharao",
  }))
    assert(
      findPages(q)
        .results.slice(0, 3)
        .some((p) => p.name === name),
      q,
    );
});
test("Lists find words in any order, without accents or apostrophes", async () => {
  const { matcher } = await import("../src/matchText.ts");
  const found = (section: string, q: string) =>
    pages
      .filter((p) => p.section === section)
      .filter((p) => matcher(q)(p.terms))
      .map((p) => p.name);
  assert.deepEqual(found("Mercenaries", "gotz"), ["Götz"]);
  assert.deepEqual(found("Raids", "throne bandit"), [
    "Bandit Castle Throne Room",
  ]);
  assert(found("Items", "plan market").includes("Building Plan: Market"));
  assert(found("Buildings", "gods finger").includes("God's Finger Tower"));
  assert.deepEqual(found("Loot", "tier 1"), ["Tier 1 world drops"]);
  assert(
    found("Mercenary books", "rapid fire 2").every((n) => n.endsWith(" II")),
  );
});
test("The search says how many more a list has", async () => {
  const { fullLists } = await import("../src/index.ts");
  const shown = searchPages("potion");
  assert.equal(shown.length, 9);
  for (const list of fullLists("potion", shown))
    assert(list.count > shown.filter((p) => p.section === list.section).length);
  assert.deepEqual(fullLists("zzqxx", []), []);
});
