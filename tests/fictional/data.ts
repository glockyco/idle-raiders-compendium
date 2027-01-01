// A tiny invented game with the structure of the generated data. GitHub tests
// the site's code with it, because the real data isn't in Git.
// Rules load after the data, so this list repeats their settings.
const settings =
  "level wair slots inn forge armor warrior archer priest mage obelisk well monument energy speed mercSlots aiSlots armory".split(
    " ",
  );
type Data<T extends { default: unknown }> = T["default"];
const version = "9.9.9-steam",
  build = "1";
const mod = (stat: string, n: number): [string, number, string] => [
  stat,
  n,
  "ADD",
];
const gear = (name: string, allowed: string[], tier = 1) => ({
  name,
  icon: "invented",
  kind: "Equipment",
  allowed,
  unique: false,
  rarity: "COMMON",
  mods: [mod("DAMAGE", tier * 10)],
  options: {},
  price: 10,
});
const skill = (name: string, allowed: string[]) => ({
  name: "Skillbook: " + name,
  icon: "invented",
  kind: "Skills",
  allowed,
  rarity: "ACTIVE",
  mods: [],
  skill: name.replaceAll(" ", ""),
  options: { duration: 5, cooldown: 10 },
  price: 100,
});
const everyone = ["Warrior", "Archer", "Mage", "Priest"];
const spawn = (kind: string, type: string, x: number) => ({
  x,
  y: 2,
  kind,
  type,
  maxHp: 100,
  damage: 5,
  draws: 1,
  loot: [{ id: "MossBlade", p: 0.5 }],
  active: ["BasicMelee"],
  passives: [],
});
const farm = (name: string, mapKey: string, type: string) => ({
  width: 10,
  height: 10,
  spawns: [[1, 1]],
  entrances: [[0, 0]],
  cap: 3,
  maxHp: 10,
  damage: 1,
  xpBounty: 1,
  goldBounty: 2,
  respawn: 5,
  name,
  mapKey,
  monsterTypes: [type],
});

const resource = (name: string) => ({
  name,
  tier: null,
  sources: [],
  icon: "invented",
  price: 1,
});
// The search links these pages by their ID, so they have to exist.
const linked = {
  structures:
    "Armory WarTent ScoutTower RedChurchCathedral TownHall MercenaryGuild MiningCave EternalArchive TempleoftheAncients GodsFingerTower Leatherworker Graveyard",
  smiths: "WeaponForge ArmorForge",
  resources:
    "KeyToCrypt MysteryStone PermanentUpgradeItem2 PermanentUpgradeItem13 BuildingPlanMiningCave HalloweenSoulOfGirl",
  skills:
    "SkillbookExplosionArrow SkillbookAttackAOEPassive SkillbookInnerCombustion SkillbookFireballActiveLevel1 SkillbookCalmingShot SkillbookCleanse SkillbookTauntActive SkillbookSavingThrow",
};
const each = <T>(ids: string, make: (id: string, n: number) => T) =>
  Object.fromEntries(ids.split(" ").map((id, n) => [id, make(id, n)]));
const kit = (id: string) => ({
  id,
  levels: [
    {
      active: ["BasicMelee"],
      passive: [],
      auto: [],
      maxHp: 50,
      damage: 3,
      maxEnergy: 100,
    },
  ],
});

const catalog: Data<typeof import("../../src/catalog.json")> = {
  version,
  build,
  format: 4,
  mapSprites: {
    mossling: { icon: "enemy-mossling", w: 10, h: 10 },
    bogKing: { icon: "enemy-bogKing", w: 20, h: 20 },
  },
  sprites: ["mossling", "bogKing"],
  enemyNames: { mossling: "Mossling", bogKing: "Bog King" },
  abilities: { mossling: [], bogKing: [] },
  mercNames: {
    Tinker: "Odda the Tinker",
    Necromancer: "Pale Wim",
    Bandit: "Quick Jossa",
  },
  mercBooks: [],
  kits: ["Tinker", "Necromancer", "Bandit"].map(kit),
  smiths: linked.smiths.split(" ").map((id, n) => ({
    id,
    name: "Smithy " + n,
    description: "Works metal.",
    cost: 10,
    max: 10,
  })),
  traders: [{ id: "ScholarsTower", ids: ["SkillbookThornGuard"] }],
  buckets: [],
  scoutTower: {},
  tierRoutes: [
    { id: "SunkenMill", chainTier: 1, lootTier: 1, eligible: true },
    { id: "BogThrone", chainTier: 2, lootTier: 2, eligible: true },
  ],
  enchants: [
    {
      id: "EnchantmentLong",
      allowed: ["SkillbookThornGuard"],
      mods: [{ attribute: "duration", value: 0.5, operation: 1 }],
    },
  ],
  resources: {
    ...each(linked.resources, (_, n) => resource("Keepsake " + n)),
    ReedBundle: {
      ...resource("Reed Bundle"),
      sources: [{ creature: "mossling", farms: [1], raids: [] }],
    },
  },
  rarities: {},
  structures: linked.structures.split(" ").map((id, n) => ({
    id: "BuildingPlan" + id,
    name: "Townhouse " + n,
    max: 1,
  })),
  automation: [
    {
      id: "AvoidAOEUpgrade",
      title: "Nimble Feet",
      description: "Raiders step out of puddles.",
      cost: 100,
    },
    {
      id: "PatienceUpgrade",
      title: "Patience",
      description: "Raiders wait for each other.",
      cost: 100,
    },
  ],
  farmLoot: [],
  workers: [],
  chain: [
    {
      raid: "SunkenMill",
      firstClearSlot: false,
      artifacts: 20,
      unlocks: ["BogThrone"],
      quests: [],
    },
    {
      raid: "BogThrone",
      firstClearSlot: true,
      artifacts: 30,
      unlocks: [],
      quests: [],
    },
  ],
  items: {
    MossBlade: gear("Moss Blade", ["Warrior"]),
    ReedBow: gear("Reed Bow", ["Archer"]),
    LanternStaff: gear("Lantern Staff", ["Mage", "Priest"], 2),
    MillersCharm: gear("Miller's Charm", everyone),
    LeadApron: { ...gear("Lead Apron", everyone), mods: [mod("DAMAGE", -500)] },
    SkillbookThornGuard: skill("Thorn Guard", ["Warrior"]),
    SkillbookSootheRain: skill("Soothe Rain", ["Priest"]),
    ...each(linked.skills, (_, n) => skill("Spark " + n, ["Mage"])),
  },
  raids: [
    {
      id: "SunkenMill",
      name: "Sunken Mill",
      tier: 1,
      width: 20,
      height: 10,
      groups: [["mossling"]],
      spawns: [spawn("boss", "mossling", 5)],
    },
    {
      id: "BogThrone",
      name: "Bog Throne",
      tier: 2,
      width: 20,
      height: 10,
      groups: [["bogKing"]],
      spawns: [spawn("guard", "mossling", 5), spawn("boss", "bogKing", 12)],
    },
    {
      id: "HalloweenSpecial",
      name: "Turnip Night",
      tier: 1,
      width: 20,
      height: 10,
      groups: [["bogKing"]],
      spawns: [spawn("boss", "bogKing", 5)],
    },
  ],
  sets: {},
  farms: [
    farm("Reed Bank", "reedBank", "mossling"),
    farm("Old Ferry", "oldFerry", "mossling"),
    farm("Quiet Pines", "woods2", "mossling"),
  ],
  quests: [],
  recipes: [],
  buildings: [],
  guild: [],
  cards: {},
};
catalog.cards = Object.fromEntries(
  Object.entries(catalog.items).map(([id, item]) => [
    id,
    [
      { text: item.name, size: 18, color: "#fff", part: "title" },
      { text: "Raid Tier 1 Item", size: 14, color: "#fff", part: "text" },
    ],
  ]),
);
const routing: Data<typeof import("../../src/routing.json")> = {
  build,
  items: Object.fromEntries(
    ["MossBlade", "ReedBow", "LanternStaff", "MillersCharm", "LeadApron"].map(
      (id) => [id, { tier: 1, rarity: 0, level: 1 }],
    ),
  ),
};
const tower: Data<typeof import("../../src/tower.json")> = {
  build,
  normal: [["SkillbookThornGuard"], ["SkillbookSootheRain"]],
  extra: [],
  required: {},
  levels: [],
};
const verified: Data<typeof import("../../src/verified.json")> = {
  build,
  adventurePlans: [],
  pelts: [],
  plans: [],
  extra: [],
  summon: [],
  config: {
    ownPct: 50,
    priceCommon: 1,
    priceUncommon: 2,
    priceRare: 3,
    priceArtifact: 4,
    tierCommon: 1,
    tierUncommon: 1,
    tierRare: 1,
    tierPerLevelPct: 1,
  },
  cooldown: 60,
  // The code corrects milestones of these mercenaries by name.
  milestones: {
    Tinker: [],
    Bandit: [],
    BlackKnight: [],
    Druid: [],
    ExperiencedBandit: [],
    HolyWarrior: [],
    Monk: [],
    Necromancer: [],
    Ninja: [],
    Ranger: [],
  },
  achievements: [
    {
      id: "GOLD_OWNED_100000",
      title: "Jar of Buttons",
      text: "Own 100,000 buttons.",
      icon: "ach-jar",
      stat: "GOLD_OWNED",
      max: 100000,
    },
    {
      id: "GOLD_OWNED_1000000",
      title: "Cellar of Buttons",
      text: "Own 1,000,000 buttons.",
      icon: "ach-jar",
      stat: "GOLD_OWNED",
      max: 1000000,
    },
    {
      id: "TOWN_NAMED",
      title: "Signpost",
      text: "Name the village.",
      icon: "ach-sign",
    },
  ],
};
const index: Data<typeof import("../../src/build-index.json")> = {
  versions: ["9.9.8-steam", version],
  ids: [
    "",
    ...Object.keys(catalog.items),
    ...Object.keys(catalog.mercNames),
    "PatienceUpgrade",
  ],
  keys: settings,
};
const upgrade = (name: string, base: number) => ({
  name,
  known: true,
  description: name + ".",
  base,
  step: base,
  quadratic: 0,
});

export const data: Record<string, unknown> = {
  catalog,
  routing,
  tower,
  verified,
  "build-index": index,
  dropRequirements: {},
  extraction: [],
  enemyGuide: { mossling: [], bogKing: [] },
  fightOrder: {
    raidOrder: ["SunkenMill", "BogThrone", "HalloweenSpecial"],
    groups: { SunkenMill: [0], BogThrone: [0], HalloweenSpecial: [0] },
  },
  wisdom: {
    PermanentUpgradeItem0: upgrade("Quicker Lessons", 300),
    PermanentUpgradeItem1: upgrade("Heavier Purses", 500),
  },
};
