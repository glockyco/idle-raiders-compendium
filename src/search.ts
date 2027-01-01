import {
  directoryAliases,
  groups,
  directory,
  firstRaidGuide,
} from "./directories.ts";
import { topics } from "./topics.ts";
import { skillName } from "./skillName.ts";
import type { Page } from "./index.ts";
import { skillEffects, matchesSkillEffect } from "./skillEffects.ts";
import { data, items } from "./rules.ts";
import { farmAt } from "./farms.ts";
import { statKeys, statUrl } from "./statGuide.ts";
import { templeId } from "./buildingRequirements.ts";
import { switchesTarget } from "./targetChanges.ts";
import { closestPages } from "./closestPages.ts";
import { partySubject, partyWords, searchSubject } from "./searchIntent.ts";
import { normalize } from "./matchText.ts";
import { searchDetails } from "./searchDetails.ts";
import { catalogUrl } from "./catalogRoute.ts";
import {
  statName,
  statAliases,
  gearKeys,
  gearTiers,
  equipmentUrl,
} from "./equipment.ts";
import { abilityDetails } from "./abilityPresentation.ts";
import {
  bossTypes,
  encounterTypes,
  orderedRaids as raids,
} from "./fightOrder.ts";
import { responses } from "./counters.ts";
import { playerParties } from "./playerParties.ts";
import { partyUrl, testedBoss } from "./testedParty.ts";

// Keep ambiguous symptoms linked to every relevant ability. "Ice storm" could describe either
// persistent shards or the Yeti's party-wide storm.
const symptoms: Record<string, string[]> = {
  Dwarfcast: [
    "shrink",
    "shrinking",
    "shrink spell",
    "shrinking spell",
    "shrunk",
    "shrunken raiders",
    "small raiders",
  ],
  "Snow Storm": ["storm", "snowstorm", "ice storm", "blizzard"],
  "Ice Shard AOE": ["ice shard", "ice shards", "ice storm", "ice rain"],
};
// Match words within one known phrase. Never combine unrelated aliases for
// the same destination or let a tier number match the start of another tier.
function matchesAlias(tokens: string[], words: string[]) {
  if (words.length > tokens.length) return false;
  if (words.length === 1)
    return tokens[0].startsWith(words[0]) || tokens.includes(words[0]);
  const remaining = tokens.slice();
  // Match longer prefixes first so "s spike" can use both words.
  for (const word of words) {
    const index = remaining.findIndex((token) =>
      /[0-9]$/.test(word) ? token === word : token.startsWith(word),
    );
    if (index < 0) return false;
    remaining.splice(index, 1);
  }
  return true;
}

// Players name these raids after their tier and enemies, such as "t11 witches".
const raidEnemies: Record<string, string[]> = {
  CovensSeat: ["witches"],
  LastBotanicum: ["mushrooms"],
};

export function createSearch(
  pages: Page[],
  get: (section: string, id: string) => Page,
) {
  const shortcuts = new Map<string, Page[]>();
  function add(page: Page, ...phrases: string[]) {
    for (const phrase of phrases) {
      const key = normalize(phrase);
      const links = shortcuts.get(key) ?? [];
      if (!links.some((p) => p.path === page.path)) links.push(page);
      shortcuts.set(key, links);
    }
  }
  for (const id of ["WeaponForge", "ArmorForge", "Leatherworker"]) {
    const shop = get("Buildings", id);
    add(
      shop,
      "bartering",
      "haggle",
      "sale prices",
      shop.name + " bartering",
      "bartering " + shop.name,
    );
  }
  const key = get("Items", "KeyToCrypt");
  const firstRaid = { ...key, name: firstRaidGuide };
  add(
    firstRaid,
    firstRaidGuide,
    "first raid",
    "first dungeon",
    "unlock raids",
    "start raiding",
    "unlock the Crypt",
  );
  for (const verb of [
    "enter",
    "start",
    "unlock",
    "open",
    "access",
    "get into",
  ]) {
    for (const prefix of ["", "the ", "my ", "your "])
      add(firstRaid, verb + " " + prefix + "first raid");
  }
  add(
    get("Buildings", "GodsFingerTower"),
    "god finger tower",
    "god finger tower set item",
    "gods finger set bonus",
    "god finger set bonus",
    "tower set bonus",
    "clicker equipment",
    "clicker sets",
  );
  for (const id of ["Warrior", "Priest", "Archer", "Mage"])
    add(
      get("Classes", id),
      id + " build",
      id + " builds",
      id + " skills",
      "skills for " + id,
      "best skills for " + id,
    );
  add(get("Items", "MysteryStone"), "mystery stone", "mystery stones");
  add(
    get("Mechanics", "Reset"),
    "what resets on prestige",
    "what carries over on prestige",
    "what do i keep after prestige",
    "what do i lose on reset",
  );
  add(
    get("Buildings", "ScoutTower"),
    "locked item",
    "unknown item",
    "locked unknown item",
    "scout tower slots",
    ...Object.keys(data.scoutTower).flatMap((tier) =>
      ["artifact", "rare", "uncommon", "common"].map(
        (rarity) => "t" + tier + " " + rarity,
      ),
    ),
  );
  for (const id of ["Armory", "WarTent"])
    add(get("Buildings", id), "armory and war tent", "upgrade buildings");
  add(
    get("Buildings", "WarTent"),
    "auto raid",
    "auto raids",
    "auto retry",
    "retry raids",
    "next raid",
    "skip fights",
  );
  add(get("Classes", "Warrior"), "tank", "tanks", "tanking");
  add(
    get("Buildings", "RedChurchCathedral"),
    "red cathedral tiers",
    "what do the red cathedral tiers do",
    "red church upgrades",
    "offertory",
    "blessed offerings",
  );
  add(get("Buildings", "TownHall"), "taxes", "tax per building");
  for (const id of ["WeaponForge", "ArmorForge"])
    add(
      get("Buildings", id),
      "is crafting worth it",
      "crafting gold",
      "gold per metal",
    );
  add(
    get("Items", "PermanentUpgradeItem2"),
    "boost drop rate",
    "how to boost drop rate",
    "increase drop chance",
    "more drops",
  );
  add(get("Skills", "SkillbookExplosionArrow"), "explosive shot");
  add(get("Mercenaries", "Necromancer"), "vikar curse");
  add(
    get("Skills", "SkillbookAttackAOEPassive"),
    "does cleave stack",
    "does cleave chance stack",
    "cleave chance",
  );
  add(
    get("Buildings", "MercenaryGuild"),
    "rehire",
    "re hire",
    "rehire mercenary",
    "mercenary rehire",
    "mercenary death",
    "what happens if a mercenary dies",
    "fallen mercenary",
    "mercenary contracts",
    "auto extend",
    "mercenary wages",
    "mercenary gold reserve",
  );
  add(
    get("Skills", "SkillbookInnerCombustion"),
    "instant fireball",
    "fireball cast speed",
    "fireball casting speed",
    "fireball crit",
    "inner combustion casting speed",
    "inner combustion attack speed",
    "fireball cooldown",
  );
  add(
    get("Skills", "SkillbookFireballActiveLevel1"),
    "fireball",
    "mage fireball",
  );
  const navigation: Page[] = [];
  function destination(
    name: string,
    path: string,
    icon: string,
    ...aliases: string[]
  ) {
    const page = {
      id: path,
      name,
      path,
      icon,
      section: "Navigation",
      terms: "",
    };
    navigation.push(page);
    add(page, name, ...aliases);
  }
  for (const [name, icon] of Object.entries(groups))
    destination(
      name,
      directory(name),
      "ui-" + icon,
      ...(directoryAliases[name] ?? []),
    );
  destination(
    "Missing the quest tracker?",
    "/quests/",
    "ui-book",
    "quest tracker",
    "quest tracking",
    "quest tracker disappeared",
    "quest tracking disappeared",
    "auto track quests",
    "auto track new quests",
    "track quests",
    "show quest tracker",
  );
  destination(
    "Save library",
    "/library/",
    "ui-party",
    "save",
    "saves",
    "my saves",
    "game save",
    "import",
    "import save",
    "import a save",
    "load save",
    "backup",
    "restore backup",
    "import build",
  );
  destination(
    "My goals",
    "/goals/",
    "ui-book",
    "goals",
    "goal",
    "tracked goals",
    "track progress",
    "manage goals",
    "view goals",
  );
  destination(
    "About",
    "/about/",
    "ui-book",
    "about",
    "contact",
    "feedback",
    "discord",
    "report a mistake",
  );
  destination(
    "Skill priority",
    "/party/?tab=skills",
    "ui-skills",
    "skill priorities",
    "skill order",
    "reorder skills",
    "change skill priority",
    "change skill order",
  );
  destination(
    "Party planner",
    "/party/",
    "ui-party",
    "party",
    "change my party",
    "change my roster",
    "swap raiders",
    "change raiders",
    "change party members",
    "share build",
    "share party",
  );
  add(
    navigation.find((p) => p.name === "Raider Upgrades")!,
    "ai slots",
    "ai upgrade slots",
    "raider upgrade slots",
    "get more raider upgrade slots",
    "more ai slots",
    "automation",
  );
  add(
    get("Items", "BuildingPlanMiningCave"),
    "unlock mining",
    "start mining",
    "unlock mine",
    "unlock the mine",
    "mine blueprint",
  );
  add(
    get("Buildings", "MiningCave"),
    "mining",
    "mine upgrades",
    "obsidian mine",
    "lucky strike",
    "prospecting",
  );
  add(
    get("Buildings", "EternalArchive"),
    "mastery",
    "mastery bonus",
    "mastery bonuses",
    "boss mastery",
    "guard mastery",
    "turn off mastery",
    "raid knowledge",
    "archive bonuses",
  );
  add(get("Buildings", templeId), "temple");
  const woods = get("Farms", "woods2");
  add(
    {
      ...woods,
      section: "Event",
      name: "Spiked Slimes",
      context: woods.name,
      path: woods.path + "#spiked-slimes",
    },
    "spiked slimes",
    "spiked slime",
    "spiked slimes event",
    woods.name + " spiked slimes",
    "spike slime",
    "slime event",
  );
  add(
    get("Raids", "HalloweenSpecial"),
    "halloween raid",
    "halloween event",
    "pumpkin raid",
    "graveyard raid",
  );
  add(get("Items", "HalloweenSoulOfGirl"), "ghost drops", "halloween soul");
  add(
    get("Buildings", "Graveyard"),
    "graveyard ghosts",
    "town ghosts",
    "ghosts in town",
    "get rid of ghosts",
  );
  for (const r of data.raids)
    for (const tier of ["t" + r.tier, "tier " + r.tier])
      for (const enemies of raidEnemies[r.id] ?? [])
        add(get("Raids", r.id), tier + " " + enemies);
  add(
    {
      ...navigation.find((p) => p.name === "Farms")!,
      path: "/farms/#above-67",
    },
    "farms above 67",
    "maps above 67",
    "farm time limit",
    "farm timer",
    "75 seconds",
  );
  add(
    { ...get("Mechanics", "Meters"), path: "/mechanics/Meters/#numbers" },
    "g mean",
    "what does g mean",
    "what does t mean",
    "what does m mean",
    "big numbers",
    "number letters",
  );
  add(
    { ...get("Mechanics", "Reset"), path: "/mechanics/Reset/#run" },
    "artifacts from farms",
    "push farms",
    "pushing maps",
  );
  for (const page of pages.filter((p) =>
    ["EnchantmentQuckness", "EnchantmentGrace"].includes(p.id),
  ))
    if (page.section === "Items")
      add(
        page,
        ...(page.id === "EnchantmentGrace"
          ? ["zero cost", "free skills"]
          : ["zero cooldown", "no cooldown", "zero cooldown enchant"]),
      );
  add(
    navigation.find((p) => p.name === "Loot")!,
    "loot penalty",
  );
  add(
    {
      ...navigation.find((p) => p.name === "Buildings")!,
      path: "/buildings/#bigger-towns",
    },
    "bigger town",
    "move town",
    "town size",
    "expanded hometown",
    "meadowglade",
  );
  add(
    {
      ...get("Mechanics", "MovingSaves"),
      path: "/mechanics/MovingSaves/#backups",
    },
    "backup",
    "backups",
    "lost save",
    "restore save",
    "my save",
    "my save file",
    "save backup",
  );
  add(get("Loot", "0"), "drops without a tier", "untiered drops");
  for (const pool of pages.filter(
    (p) => p.section === "Loot" && Number(p.id) > 0,
  )) {
    for (const tier of ["t" + pool.id, "tier " + pool.id])
      add(pool, tier, tier + " drops", tier + " loot", tier + " rewards");
  }
  add(
    get("Items", "PermanentUpgradeItem13"),
    "kills per map",
    "reduced monster kills",
    "farm kills required",
    "reduce kills per map",
    "farm map clear requirement",
  );
  add(
    get("Traders", "ScholarsTower"),
    "tower",
    "tower stock",
    "get mercenary books",
    "get mercenary skill books",
    "find mercenary books",
    "find mercenary skill books",
    "mercenary book drops",
  );
  destination(
    "Heist and adventure gold",
    "/mechanics/Adventures/#heist",
    get("Mercenaries", "Bandit").icon,
    "heist",
    "heist talent",
    "adventure gold",
    "adventures gold",
    "adventure profit",
    "adventure income",
    "mercenary heist",
  );
  destination(
    "Switching loadouts",
    "/buildings/Armory/#switching",
    "ui-party",
    "loadouts",
    "switch loadouts",
    "loadout per boss",
    "raid loadout",
    "farm loadout",
    "automatic loadouts",
  );
  destination(
    "Adventure rewards",
    "/mechanics/Adventures/#finds",
    "ui-book",
    "adventure rewards",
    "adventure loot",
    "where did my adventure rewards go",
    "mercenary finds",
    "market to return found items",
  );
  for (const t of topics) add(get("Mechanics", t.id), ...t.aliases);
  const farms = navigation.find((p) => p.name === "Farms")!;
  for (const page of [get("Mechanics", "Offline"), farms])
    add(
      page,
      ...["", " for xp", " for gold"].map((goal) => "best farm" + goal),
      "best farm level",
      "best gold farm",
      "best xp farm",
      "where to farm",
      "where should i farm",
      "farm for xp",
      "farm for gold",
    );
  add(
    get("Raider Upgrades", "AvoidAOEUpgrade"),
    "which attacks can i dodge",
    "avoid beam",
    "avoid beams",
    "avoid aoe",
    "dodge beam",
    "dodge laser",
    "beam avoidance",
  );
  for (const page of pages.filter((p) => p.section === "Mercenaries")) {
    for (const verb of ["hire", "recruit", "unlock"])
      for (const name of [page.name, page.name.split(" ")[0]])
        add(page, verb + " " + name);
  }
  for (const stat of statKeys) {
    const name = statName(stat);
    add(
      {
        ...get("Mechanics", "Stats"),
        name,
        section: "Stat",
        path: statUrl(stat),
      },
      name,
      ...(statAliases[stat] ?? []),
      // Keep mechanic questions out of the equipment filter's stat synonyms.
      ...(stat === "ATTACK_SPEED"
        ? ["cast speed", "casting speed", "spell casting speed"]
        : []),
      ...(stat === "ALL_DEFENSE_MODIFIER"
        ? [
            "damage reduction cap",
            "damage reduction limit",
            "max damage reduction",
            "maximum damage reduction",
            "defense cap",
            "armor cap",
          ]
        : []),
      ...(stat === "CRITICAL_HIT_CHANCE"
        ? [
            "crit cap",
            "crit chance cap",
            "critical chance cap",
            "crit over 100",
            "crit twice",
            "double crit",
          ]
        : []),
    );
  }
  destination(
    "Artifact equipment",
    "/equipment/?rarity=artifact",
    "ui-sword",
    "artifacts by tier",
    "artifacts by tiers",
    "all artifacts by tiers",
    "artifact gear",
    "artifact items",
    "artifact drops",
    "legendary",
    "legendary artifact",
    "legendary artifacts",
    "legendary artifact farming",
    "legendary gear",
    "artifact farming",
    "artifacts",
    "artifact",
  );
  const gearSearch = new Map<string, string>();
  const gear = navigation.find((p) => p.name === "Equipment")!;
  for (const key of gearKeys) {
    const name = statName(key);
    for (const term of [name, ...(statAliases[key] ?? [])])
      gearSearch.set(normalize(term), key);
    if (key === "ALL_DEFENSE_MODIFIER") gearSearch.set("reduces damage", key);
  }
  // Keep symptoms scoped to a move. A raid name alone must not suggest
  // every counter to every ability in the raid.
  const encounters: { page: Page; names: string[][]; clues: string[] }[] = [];
  // "anubis setup" and "castle of the undying party" lead to the parties.
  const parties: {
    page: Page;
    names: string[][];
    key: string;
    main: boolean;
  }[] = [];
  for (const r of raids) {
    const raid = get("Raids", r.id);
    const own = Object.values(playerParties).some((p) => p.raid === r.id);
    for (const [i, type] of bossTypes(r).entries()) {
      const tested = testedBoss(r.id, type);
      if (!own && !tested) continue;
      const boss = get("Enemies", r.id + "-" + type);
      parties.push({
        page: {
          ...raid,
          section: "Party",
          icon: boss.icon,
          name: "Party for " + boss.name,
          context: r.name,
          path: own ? raid.path + "#player-party" : partyUrl(r.id, type),
        },
        names: [boss.name, r.name].map((name) => normalize(name).split(" ")),
        key: r.id + "/" + tested,
        // A raid's name lists each of its parties once.
        main: own ? i === 0 : tested === type,
      });
    }
  }
  const aggro = [
    "aggro",
    "losing aggro",
    "switch targets",
    "switches targets",
    "ignores taunt",
    "attacks backline",
  ];
  add(
    get("Skills", "SkillbookTauntActive"),
    ...aggro,
    "hold aggro",
    "keep aggro",
    "taunt not working",
  );
  add(get("Skills", "SkillbookSavingThrow"), "axe throw", "protect backline");
  for (const r of raids) {
    for (const type of encounterTypes(r)) {
      const boss = get("Enemies", r.id + "-" + type);
      const spawn = r.spawns.find((s) => s.type === type)!;
      for (const move of abilityDetails(spawn)) {
        if (move.zone)
          add(
            get("Raider Upgrades", "AvoidAOEUpgrade"),
            "avoid " + move.title,
            "dodge " + move.title,
          );
        const target = {
          ...boss,
          section: "Ability",
          icon: move.icon ?? boss.icon,
          path: boss.path + "#" + move.fragment,
          name: move.title + " · " + boss.name,
        };
        const clues = new Set(symptoms[move.title] ?? []);
        if (switchesTarget(move.title)) {
          for (const term of [...aggro, "taunt", "saving throw"])
            clues.add(term);
          add(target, ...aggro);
        }
        if (move.zone) {
          clues.add("dodge");
          clues.add("avoid");
        }
        if (move.drain) clues.add("energy drain");
        if (type === "anubis" && move.title === "Life Steal AOE") {
          for (const term of [
            "heals",
            "healing",
            "life steal",
            "lifesteal",
            "autoheal",
            "auto heal",
            "self heal",
          ])
            clues.add(term);
        }
        // For a partial or ineffective dispel the enemy explains the limitation.
        for (const response of responses) {
          if (response.type !== type || response.ability !== move.title)
            continue;
          clues.add(normalize(skillName(get("Skills", response.book).name)));
          clues.add("dispel");
          if (response.result === "removed") continue;
          add(
            target,
            "remove " + move.title,
            "dispel " + move.title,
            move.title + " counter",
            skillName(get("Skills", response.book).name) + " " + move.title,
          );
        }
        if (clues.size)
          encounters.push({
            page: target,
            names: [boss.name, r.name].map((name) =>
              normalize(name).split(" "),
            ),
            clues: [...clues],
          });
        if (type === "vampireboss" && move.title === "Bat Transformation")
          add(target, "Suck Blood", "Count Bat");
        if (type === "druid" && move.title === "Transformation")
          add(target, "Druid Bear", "Druid Damage");
        if (move.drain) add(target, "energy drain", "drain energy");
        add(
          target,
          move.title,
          ...(symptoms[move.title] ?? []),
          boss.name + " " + move.title,
          move.title + " " + boss.name,
        );
      }
    }
  }
  for (const r of responses) {
    if (r.result !== "removed") continue;
    const name = skillName(get("Skills", r.book).name);
    add(
      get("Skills", r.book),
      name + " " + r.ability,
      "dispel " + r.ability,
      "remove " + r.ability,
      r.ability + " counter",
    );
  }
  add(
    get("Skills", "SkillbookCleanse"),
    "healing reduction",
    "decreased healing",
    "infected wound",
    "remove debuff",
    "dispel",
    "dispel debuffs",
    "cleanse debuffs",
  );
  add(
    get("Skills", "SkillbookCalmingShot"),
    "remove buffs",
    "dispel",
    "dispel buffs",
    "enemy buffs",
  );
  const aliases = [...shortcuts].map(([key, links]) => ({
    key,
    tokens: key.split(" "),
    links,
  }));
  // Every page indexes its own name. Only lower-priority matches need the
  // longer descriptions, so the first keystroke can use names immediately.
  const records = pages.map((page) => ({
    page,
    name: normalize(page.name),
    terms: undefined as string | undefined,
  }));
  function description(record: (typeof records)[number]) {
    return (record.terms ??= " " + normalize(record.page.terms) + " ");
  }
  function* prepare() {
    for (const record of records) {
      description(record);
      yield;
    }
  }
  // Keep exact player spellings out of fuzzy ability and stat matching.
  const subjects = new Map<string, Page[]>();
  function subject(page: Page, ...names: string[]) {
    for (const name of names) {
      const term = normalize(name);
      const list = subjects.get(term) ?? [];
      list.push(page);
      subjects.set(term, list);
    }
  }
  for (const page of pages) {
    if (page.section === "Mercenary books")
      subject(page, page.name.replace(/^Mercenary skill: /, ""));
    if (page.section === "Recipes" && page.name.startsWith("Skillbook: "))
      subject(page, skillName(page.name));
    if (page.section !== "Skills" || !page.name.startsWith("Skillbook: "))
      continue;
    const name = skillName(page.name);
    subject(page, name);
    const level = name.match(/^(.+) Level ([23])$/);
    if (level)
      subject(
        page,
        level[1] + " " + level[2],
        level[1] + (level[2] === "2" ? " II" : " III"),
      );
  }
  for (const raid of raids) {
    const page = get("Raids", raid.id);
    for (const tier of ["t" + raid.tier, "tier " + raid.tier]) {
      subject(
        page,
        tier,
        ...["raid", "raids", "boss", "bosses", "map", "help"].map(
          (word) => tier + " " + word,
        ),
        ...partyWords.map((word) => tier + " " + word),
        ...partyWords.map((word) => word + " for " + tier),
        "stuck on " + tier,
        "stuck at " + tier,
      );
    }
  }
  const names = new Set(records.map((r) => r.name));
  const farmNumber = /^(?:farm(?: map| level)?|map) ([1-9]\d*)$/;
  const details = searchDetails(get);
  const detailNames = new Set(details.map((d) => d.key));
  const known = (q: string) =>
    names.has(q) ||
    detailNames.has(q) ||
    subjects.has(q) ||
    shortcuts.has(q) ||
    farmNumber.test(q);
  const closest = closestPages(function* () {
    const phrases = new Map<Page, string[]>(pages.map((p) => [p, []]));
    const byPath = new Map(pages.map((p) => [p.path, p]));
    for (const { key, links } of aliases)
      for (const link of links) {
        const page = byPath.get(link.path) ?? link;
        const list = phrases.get(page);
        if (list) list.push(key);
        else {
          phrases.set(page, [key]);
          byPath.set(page.path, page);
        }
      }
    for (const [page, keys] of phrases) {
      // The raid's own page says more than the quest to clear it.
      if (page.section === "Quests" && page.id.startsWith("ClearRaid"))
        continue;
      yield {
        page,
        name: normalize(page.name),
        phrases: keys,
        terms: normalize(page.terms),
      };
    }
    for (const { page, key, words, hidden } of details)
      if (!hidden)
        yield { page, name: key, phrases: [], terms: words.join(" ") };
  });
  // Say whether these pages match or only come close.
  function findPages(query: string) {
    const place = normalize(query).match(
      /\b(?:farm|map) (?:level |map )?\d+\b/,
    );
    const results = matchPages(query);
    return results.length
      ? { results, exact: true }
      : {
          results: place ? matchPages(place[0]) : closest(normalize(query)),
          exact: false,
        };
  }
  const searchPages = (query: string) => findPages(query).results;
  function matchPages(query: string) {
    const task = searchSubject(normalize(query), known);
    const numberedFarm = task.match(farmNumber);
    if (numberedFarm) {
      const level = Number(numberedFarm[1]);
      return [
        { ...get("Farms", farmAt(level).mapKey), context: "Level " + level },
      ];
    }
    const critChance =
      /^(?:\d+ (?:crit|critical)(?: chance)?|(?:crit|critical)(?: chance)? (?:above|over) \d+|(?:what happens )?(?:above|over) \d+ (?:crit|critical)(?: chance)?)$/.test(
        task,
      );
    const phrase = critChance ? "crit chance" : task;
    if (!phrase) return [];
    const words = phrase.split(" ");
    const effect = Object.keys(skillEffects).find(
      (key) => normalize(key) === phrase,
    );
    const ranks: Page[][] = Array.from({ length: 9 }, () => []);
    const exact = subjects.get(phrase) ?? [];
    ranks[1] = [
      ...exact.filter((p) => p.section === "Skills"),
      ...(shortcuts.get(phrase) ?? []),
      ...exact.filter((p) => p.section !== "Skills"),
    ];
    const raidMatches: Page[] = [];
    for (const { page, names, clues } of encounters) {
      for (const clue of clues) {
        const subject = phrase.endsWith(" " + clue)
          ? phrase.slice(0, -clue.length - 1)
          : phrase.startsWith(clue + " ")
            ? phrase.slice(clue.length + 1)
            : "";
        if (subject.length < 3 || subject === "boss") continue;
        const tokens = subject.split(" ");
        const match = names.findIndex((name) => matchesAlias(name, tokens));
        if (match < 0) continue;
        (match === 0 ? ranks[1] : raidMatches).push(page);
        break;
      }
    }
    ranks[1].push(...raidMatches);
    const team = shortcuts.has(phrase) ? undefined : partySubject(phrase);
    if (team) {
      const tokens = team.split(" ");
      const bosses = parties.filter((p) => matchesAlias(p.names[0], tokens));
      const found = bosses.length
        ? bosses
        : parties.filter((p) => p.main && matchesAlias(p.names[1], tokens));
      // Lizards 1 to 3 are one fight.
      const once = new Map(found.toReversed().map((p) => [p.key, p.page]));
      ranks[1].unshift(...[...once.values()].reverse());
    }
    const tier = phrase.match(/(?:^| )(?:tier |t)([1-9]\d*)(?= |$)/);
    const equipmentPhrase = tier ? phrase.replace(tier[0], "").trim() : phrase;
    if (
      tier &&
      /^(?:legendary )?artifacts?(?: gear| equipment| drops)?$/.test(
        equipmentPhrase,
      ) &&
      [...gearTiers].some(
        ([id, n]) => n === Number(tier[1]) && items[id].rarity === "ARTIFACT",
      )
    ) {
      ranks[1].push({
        ...gear,
        name: "Tier " + tier[1] + " Artifact equipment",
        path: catalogUrl("Equipment", {
          rarity: "artifact",
          minTier: tier[1],
          maxTier: tier[1],
        }),
      });
    }
    const statQuery = equipmentPhrase.match(
      /^(?:(?:which |what )?(?:equipment|gear) (?:with |that |for )?(.+)|(.+) (?:gear|equipment))$/,
    );
    const stat = gearSearch.get(
      statQuery ? (statQuery[1] ?? statQuery[2]) : equipmentPhrase,
    );
    if (
      (stat && (statQuery || tier)) ||
      (tier && /^(gear|equipment)$/.test(equipmentPhrase))
    ) {
      const level = tier?.[1];
      if (
        !level ||
        [...gearTiers].some(
          ([id, n]) =>
            n === Number(level) &&
            (!stat || items[id].mods.some(([key]) => key === stat)),
        )
      ) {
        ranks[1].push({
          ...gear,
          name: [gear.name, level && "Tier " + level, stat && statName(stat)]
            .filter(Boolean)
            .join(" · "),
          path: catalogUrl(
            "Equipment",
            { minTier: level, maxTier: level },
            equipmentUrl(stat ? [stat] : []),
          ),
        });
      }
    }
    if (phrase.length >= 3)
      for (const page of navigation)
        if (
          normalize(page.name)
            .split(" ")
            .some((word) => word.startsWith(phrase))
        )
          ranks[3].push(page);
    for (const { page, name } of records) {
      if (!words.every((w) => name.includes(w))) continue;
      if (
        words.length === 1 &&
        phrase.length >= 3 &&
        !(" " + name).includes(" " + phrase)
      )
        continue;
      const rank =
        name === phrase
          ? 0
          : name.split(" ").includes(phrase)
            ? 2
            : name.startsWith(phrase)
              ? 3
              : name.includes(phrase)
                ? 4
                : 5;
      if (ranks[rank].length < 9) ranks[rank].push(page);
    }
    // A page of its own comes before a part of another page.
    const own = ranks[0].length || shortcuts.has(phrase) || exact.length;
    // "crypt achievement" asks for one of them.
    const about = words.filter((w) => !/^achievements?$/.test(w));
    const named = details.filter(
      (d) => d.key === about.join(" ") && !(d.hidden && own),
    );
    const partly =
      about.join("").length < 3
        ? []
        : details.filter(
            (d) =>
              !d.hidden &&
              !named.includes(d) &&
              matchesAlias(words.length > 1 ? d.words : d.tokens, about),
          );
    const results: Page[] = [];
    function collect(groups: Page[][]) {
      for (const rank of groups)
        for (const page of rank) {
          if (!results.some((r) => r.path === page.path)) results.push(page);
          if (results.length === 9) return;
        }
    }
    if (!own) collect([named.map((d) => d.page)]);
    collect(ranks.slice(0, 1));
    collect([ranks[1], named.map((d) => d.page), ranks[2]]);
    if (results.length === 9) return results;
    // Prefer a phrase typed in order to its appearance inside a longer
    // question. Keep looser word matches behind actual page names.
    const partial: Page[][] = [];
    const prefixes = [...words].sort((a, b) => b.length - a.length);
    if (
      phrase.length >= 3 &&
      !/^(?:the|how|where|with|for|and|can|you|get|find|more|your)$/.test(
        phrase,
      )
    ) {
      for (const { key, tokens, links } of aliases) {
        if (!matchesAlias(tokens, prefixes)) continue;
        if (words.length > 1 && key.startsWith(phrase)) collect([links]);
        else partial.push(links);
        if (results.length === 9) return results;
      }
    }
    collect([
      ranks[3],
      ...partial,
      ranks[4],
      ranks[5],
      partly.map((d) => d.page),
    ]);
    if (results.length === 9) return results;
    for (const record of records) {
      const { page, name } = record;
      const terms = description(record);
      if (
        !words.every(
          (w) =>
            terms.includes(" " + w + " ") ||
            terms.includes(" " + w + "s ") ||
            (w.endsWith("e") && terms.includes(" " + w + "d ")),
        ) ||
        words.every((w) => name.includes(w))
      )
        continue;
      const rank =
        effect &&
        page.section === "Skills" &&
        matchesSkillEffect(items[page.id], effect)
          ? 6
          : terms.includes(" " + phrase + " ")
            ? 7
            : 8;
      if (ranks[rank].length < 9) ranks[rank].push(page);
    }
    collect(ranks.slice(6));
    return results;
  }
  return { searchPages, findPages, prepare };
}
