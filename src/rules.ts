import { ownedCopies, reservedCopies } from "./inventory.ts";
import {
  grants,
  grantLimit,
  draftCopies,
  plainCopies,
} from "./upgradeBooks.ts";
import routing from "./routing.json" with { type: "json" };
import raw from "./catalog.json" with { type: "json" };
export type Mod = [string, number, string, boolean?];
export type Item = {
  name: string;
  variantOf?: string;
  procs?: {
    probability: number;
    side: string;
    kind: string;
    attribute?: string;
    duration?: number;
    value?: number;
    ratio?: number;
    buff?: string;
  }[];
  price?: number;
  description?: string;
  icon: string;
  kind: "Skills" | "Equipment";
  allowed: string[];
  unique?: boolean;
  rarity: string;
  weapon?: string;
  set?: string;
  mods: Mod[];
  skill?: string;
  options: Record<string, number>;
};
export type SetRule = {
  name: string;
  ids: string[];
  thresholds: number[];
  effects: {
    kind: string;
    action?: string;
    need: number;
    who?: string;
    stat?: string;
    op?: string;
    value?: number;
  }[];
};
export type Spawn = {
  x: number;
  y: number;
  kind: string;
  type: string;
  maxHp: number;
  damage: number;
  draws: number;
  loot: { id: string; p: number }[];
  active: string[];
  passives: string[];
};
export type Raid = {
  id: string;
  name: string;
  tier: number;
  groups: string[][];
  width: number;
  height: number;
  spawns: Spawn[];
};
// The catalog groups skill variants. Only regular Tower stock expands by level.
import tower from "./tower.json" with { type: "json" };
if (tower.build !== raw.build) throw Error("Tower version mismatch");
export const gameVersion = raw.version.replace(/-steam$/, "");
export const data = {
  ...raw,
  traders: raw.traders.map((t) =>
    t.id === "ScholarsTower"
      ? { ...t, ids: [...tower.normal.flat(), ...tower.extra] }
      : t,
  ),
} as unknown as Omit<
  typeof raw,
  "cards" | "items" | "sets" | "raids" | "resources" | "rarities"
> & {
  cards: Record<
    string,
    {
      text: string;
      color: string;
      part: string;
      size: number;
      plate?: string;
      label?: string;
      value?: string;
    }[]
  >;
  items: Record<string, Item>;
  rarities: Record<string, string>;
  sets: Record<string, SetRule>;
  raids: Raid[];
  resources: Record<
    string,
    { name: string; tier?: number; price?: number; description?: string }
  >;
};
export const { items, sets, raids } = data;
export const classes = ["Warrior", "Priest", "Archer", "Mage"];
export const limits = [3, 3, 2, 2];
export const ai = [
  "ChallengingCryUpgrade",
  "RainOfArrowsUpgrade",
  "AvoidEnemyContactUpgrade",
  "RemoveBuffsActive",
  "OverHealUpgrade",
  "BulwarkUpgrade",
  "SavingThrowUpgrade",
  "ConcentrateAttackUpgrade",
  "TankAheadUpgrade",
  "GroupTauntUpgrade",
  "AvoidAOEUpgrade",
  "HealingEnergyUpgrade",
  "GroupUpUpgrade",
  "HealingPotionUpgrade",
  "SmartRejuvenationUpgrade",
  "SmartCleanseUpgrade",
  "AlwaysWellRestedUpgrade",
];
export const mercs = data.kits.map((kit) => kit.id);
export const fields = {
  level: 100000,
  wair: 1000000,
  slots: 4,
  inn: 5,
  forge: 10,
  armor: 10,
  warrior: 3,
  archer: 2,
  priest: 3,
  mage: 2,
  obelisk: 1,
  well: 5,
  monument: 1,
  energy: 1000,
  speed: 1000,
  mercSlots: mercs.length,
  aiSlots: 13,
  armory: 3,
};
export type Variant = { options: Record<string, number>; enchants: string[] };
export type Actor = {
  role: string;
  gear: string[];
  skills: string[];
  variants: Variant[];
};
export const blank = (): Variant => ({ options: {}, enchants: [] });
// New Adventures omits Ritual when naming an applied buff-duration effect.
// Keep both source items in the catalog and preserve explicit build choices.
export function appliedEnchant(id: string) {
  return id === "EnchantmentRitual" ? "EnchantmentBlessing" : id;
}
export function bookKey(id: string, enchants: string[]) {
  return [id, ...enchants.map(appliedEnchant)].join("/");
}
export function bookPool(stock: Stock, party?: Party) {
  const pool = new Map<string, number>();
  for (const [key, n] of Object.entries(stock.enchanted)) {
    const [id, ...enchants] = key.split("/");
    if (party && grants[id] && !grantLimit(party, id)) continue;
    const canonical = bookKey(id, enchants);
    pool.set(canonical, (pool.get(canonical) ?? 0) + n);
  }
  if (party)
    for (const id of Object.keys(grants))
      pool.set(id, plainCopies(party, stock, id));
  return pool;
}
export function variant(id: string, v: Variant = blank()) {
  check(
    Array.isArray(v.enchants) &&
      v.enchants.length <= 1 &&
      v.enchants.every((k) =>
        data.enchants.some((e) => e.id === k && e.allowed.includes(id)),
      ),
    "Unknown or incompatible enchantment",
  );
  const options: Record<string, number> = {};
  for (const key of Object.keys(items[id].options)) {
    const n = v.options[key];
    if (n == null || n === items[id].options[key]) continue;
    check(Number.isFinite(n) && Math.abs(n) < 1e12, "Invalid skill option");
    options[key] = n;
  }
  return { options, enchants: [...v.enchants] };
}
export type GuildKit = { level: number; books: string[] };
export function guildKit(owner: string, input?: GuildKit): GuildKit {
  const { level, books } = input ?? { level: 1, books: [] };
  check(
    mercs.includes(owner) &&
      Number.isSafeInteger(level) &&
      level >= 1 &&
      level <= 100000,
    "Invalid expertise",
  );
  check(
    Array.isArray(books) && books.length <= 2,
    "Invalid mercenary book slots",
  );
  const families = new Set<string>();
  for (const id of books) {
    const rule = data.mercBooks.find((b) => b.id === id && b.owner === owner);
    check(
      rule && !families.has(rule.family),
      "Choose two different skills this mercenary can use",
    );
    families.add(rule.family);
  }
  return { level, books: [...books] };
}
export type Party = Record<keyof typeof fields, number> & {
  roster: Actor[];
  // The set pieces on God's Finger. Its other gear only raises click damage.
  towerPieces?: string[];
  kits: Record<string, GuildKit>;
  mercs: string[];
  ai: string[];
};
export const actor = (role: string): Actor => ({
  role,
  gear: ["", "", "", ""],
  skills: [],
  variants: [],
});
export function fillRoster(roster: Actor[]) {
  return [
    ...roster,
    ...classes.flatMap((role, i) =>
      Array.from(
        { length: limits[i] - roster.filter((a) => a.role === role).length },
        () => actor(role),
      ),
    ),
  ];
}
export function fresh(): Party {
  return {
    ...Object.fromEntries(Object.keys(fields).map((k) => [k, 0])),
    level: 12,
    slots: 4,
    mercSlots: 1,
    aiSlots: 3,
    roster: classes.map(actor),
    kits: {},
    ai: [],
    mercs: [],
  } as unknown as Party;
}
export const fmt = (n: number) =>
  n.toLocaleString("en-US", { maximumFractionDigits: 4 });
const rewardLists: Record<string, string> = {
  globals: "Global rewards",
  rareGlobals: "Rare global rewards",
  recipeDrops: "Recipes",
  rareRecipeDrops: "Rare recipes",
  artifact: "Artifacts",
  common: "Common rewards",
  uncommon: "Uncommon rewards",
  rare: "Rare rewards",
};
export function rewardListName(key: string) {
  return rewardLists[key] ?? pretty(key);
}
export const capitalized = (s: string) =>
  s.charAt(0).toUpperCase() + s.slice(1);
export const pretty = (s: string) =>
  s
    .replace(/([a-z])([A-Z])/g, "$1 $2")
    .replaceAll("_", " ")
    .replace(/^./, (x) => x.toUpperCase());
export const damageTakenFloor = 0.1;
export function researchModifier([key, n, , fixed]: Mod, wair: number) {
  if (fixed || key === "COOLDOWN_MODIFIER" || key === "MIN_ENERGY") return n;
  return n + (key === "ALL_DEFENSE_MODIFIER" ? n - 1 : n) * wair * 0.1;
}
// A standalone preview includes the character floor. While stacking, the
// engine first bounds each EXP defense factor, then clamps the final stat.
export function value(mod: Mod, wair: number) {
  const n = researchModifier(mod, wair);
  return mod[0] === "ALL_DEFENSE_MODIFIER" ? Math.max(damageTakenFloor, n) : n;
}
export { cost } from "./researchCost.ts";
export const worn = (p: Party) =>
  p.roster.flatMap((a) => [...a.gear, ...a.skills]).filter(Boolean);
// Set definitions are intentionally omitted from the import worker.
const isSetPiece = (id: string) => typeof id === "string" && !!items[id]?.set;
export function withTower(p: Party, stock: Stock): Party {
  const ids = [...new Set(stock.reserved.filter(isSetPiece))];
  const next = { ...p };
  if (ids.length) next.towerPieces = ids;
  else delete next.towerPieces;
  return next;
}
// Set pieces can move between raiders and God's Finger in the planner. The
// save's other God's Finger gear stays there.
export function gearCopies(p: Party, stock: Stock, id: string) {
  return (
    draftCopies(p, stock, id) + (isSetPiece(id) ? reservedCopies(stock, id) : 0)
  );
}
export function setEquipment(p: Party) {
  return new Set([...worn(p), ...(p.towerPieces ?? [])]);
}
function countPieces(equipped: Set<string>, s: SetRule) {
  return s.ids.filter((id) => equipped.has(id)).length;
}
export const pieces = (p: Party, s: SetRule) => countPieces(setEquipment(p), s);

export function setChanges(old: Party, next: Party) {
  const before = setEquipment(old),
    after = setEquipment(next);
  return Object.entries(sets).flatMap(([id, set]) => {
    const from = countPieces(before, set),
      to = countPieces(after, set);
    if (from === to) return [];
    const bonuses = setBonuses(set).filter(
      (b) => from >= b.need !== to >= b.need,
    );
    return [{ id, set, from, to, bonuses }];
  });
}
// Rank contributions before equipment and set bonuses. Keep the legacy
// serialization bounds in fields so older experimental drafts still open.
export const upgrades = {
  inn: [0.02, "Max HP", true],
  forge: [0.02, "Damage", true],
  armor: [-0.01, "Damage taken", true],
  well: [0.02, "Energy regeneration", true],
  obelisk: [0.03, "Critical hit chance", true],
  warrior: [50, "Warrior max HP", false],
  archer: [2, "Archer damage", false],
  mage: [15, "Mage max mana", false],
  priest: [0.075, "Priest mana regeneration", false],
  monument: [0.1, "Warrior movement speed", true],
  energy: [10, "Max energy", false],
  speed: [0.05, "Movement speed", true],
} as const;
export type Upgrade = keyof typeof upgrades;
export function rankLimit(key: Upgrade) {
  return key === "energy" ? 2 : key === "speed" ? 10 : fields[key];
}
export function rankBonus(key: Upgrade, rank: number) {
  return upgrades[key][0] * rank;
}
export function stats(p: Party, a: Actor, town = false) {
  const index = classes.indexOf(a.role),
    period = [5, 5, 4, 4][index],
    level = p.level;
  let hp = Math.min(level, 50) - 2,
    dmg = Math.floor((Math.min(level, 50) - 1) / period);
  if (level > 50) {
    hp += 4 * (level - 50);
    dmg += 4 * Math.round((level - 52) / period);
    for (let i = 1; i <= 3; i++)
      dmg +=
        i *
        (Number((50 + i) % period === 0) +
          Number((level + 4 - i) % period === 0));
  }
  const out: Record<string, number> = {
    MAX_HP:
      (100 + hp * [30, 20, 15, 20][index]) * (1 + rankBonus("inn", p.inn)) +
      (index === 0 ? rankBonus("warrior", p.warrior) : 0),
    DAMAGE:
      (4 + dmg) * (1 + rankBonus("forge", p.forge)) +
      (index === 2 ? rankBonus("archer", p.archer) : 0),
    CRITICAL_HIT_CHANCE: 0.01 + rankBonus("obelisk", p.obelisk),
    CRITICAL_HIT_DAMAGE_BONUS: 1,
    ATTACK_SPEED: 1,
    COOLDOWN_MODIFIER: 1,
    ALL_DEFENSE_MODIFIER: 1 + rankBonus("armor", p.armor),
    HEALING_MODIFIER: 1,
    RECEIVE_HEALING_MODIFIER: 1,
    MIN_ENERGY: 0,
    SELF_HEAL: 1,
    ENERGY_GAIN: 1,
    MAX_ENERGY:
      100 +
      rankBonus("energy", p.energy) +
      (index === 3 ? rankBonus("mage", p.mage) : 0),
    ENERGY_REGENERATION:
      (index === 2 ? 10 : 1) * (1 + rankBonus("well", p.well)) +
      (index === 1 ? rankBonus("priest", p.priest) : 0),
    MOVEMENT_SPEED:
      45 *
      (1 -
        (town ? 0.5 : 0) +
        rankBonus("speed", p.speed) +
        (index === 0 ? rankBonus("monument", p.monument) : 0)),
  };
  // The game sums MUL bonuses, multiplies EXP factors, then adds flat
  // bonuses. Group by operation before applying so slot order is irrelevant.
  const factors = new Map<
    string,
    { percent: number; product: number; flat: number }
  >();
  function apply(key: string, n: number, op: string) {
    if (!Object.hasOwn(out, key)) return;
    const group = factors.get(key) ?? { percent: 0, product: 1, flat: 0 };
    if (op === "MUL") group.percent += n;
    else if (op === "EXP") group.product *= n;
    else if (op === "ADD") group.flat += n;
    factors.set(key, group);
  }
  const equipped = setEquipment(p);
  for (const s of Object.values(sets)) {
    const count = countPieces(equipped, s);
    if (!count) continue;
    for (const e of s.effects)
      if (
        e.stat &&
        e.op &&
        e.value &&
        [a.role, "raiders"].includes(e.who ?? "") &&
        count >= e.need
      )
        apply(e.stat, e.value, e.op);
  }
  for (const id of a.gear.filter(Boolean))
    for (const m of items[id].mods) {
      const n = researchModifier(m, p.wair);
      apply(
        m[0],
        m[0] === "ALL_DEFENSE_MODIFIER" && m[2] === "EXP"
          ? Math.max(0.001, n)
          : n,
        m[2],
      );
    }
  for (const [key, { percent, product, flat }] of factors)
    out[key] = out[key] * (1 + percent) * product + flat;
  out.DAMAGE = Math.max(1, out.DAMAGE);
  out.ALL_DEFENSE_MODIFIER = Math.max(
    damageTakenFloor,
    out.ALL_DEFENSE_MODIFIER,
  );
  return out;
}
export type Stock = {
  extractionStock?: import("./extractionStock.ts").ExtractionStock;
  dropCopies?: Record<string, { physical: number; looks: number }>;
  pendingArtifacts?: number;
  bookOrder?: import("./book-order.ts").BookOrder;
  progress?: import("./save-progress.ts").Progress;
  discoveries?: import("./wisdom.ts").Discoveries;
  kits?: Record<string, GuildKit>;
  gold: number;
  wisdom: number;
  counts: Record<string, number>;
  reserved: string[];
  mercs: string[];
  ai: string[];
  slots: number;
  armory: number;
  aiSlots: number;
  mercSlots: number;
  enchanted: Record<string, number>;
};
export function raiderLabel(p: Party, i: number) {
  const role = p.roster[i].role;
  return (
    role + " " + p.roster.slice(0, i + 1).filter((a) => a.role === role).length
  );
}
export function enchantLabel(ids: string[]) {
  return ids.length
    ? ids.map((id) => data.resources[id].name).join(" + ")
    : "Unenchanted";
}
const capacityLabels = {
  slots: "Equipment slots",
  armory: "Armory tier",
  aiSlots: "Raider Upgrade slots",
  mercSlots: "Mercenary slots",
};
// The problems an edit causes. A party can already have others, such as a book
// whose Raider Upgrade is off, and those must not block unrelated edits.
export function newConflicts(
  before: Party,
  after: Party,
  stock?: Stock,
  options: { edited?: number; slot?: number } = {},
) {
  const old = new Set(conflicts(before, stock, options));
  return conflicts(after, stock, options).filter((issue) => !old.has(issue));
}
export function conflicts(
  p: Party,
  stock?: Stock,
  {
    checkGrants = true,
    edited,
    slot,
  }: { checkGrants?: boolean; edited?: number; slot?: number } = {},
) {
  const issues: string[] = [],
    used: Record<string, number> = {},
    req: Record<string, number> = {};
  let pool: ReturnType<typeof bookPool> | undefined;
  // Reserve unchanged slots before the proposed edit, including exact book variants.
  const roster = [...p.roster.entries()];
  if (edited !== undefined) roster.push(...roster.splice(edited, 1));
  for (const [index, a] of roster) {
    const slots = [...[...a.gear, ...a.skills].entries()];
    if (index === edited && slot !== undefined)
      slots.push(...slots.splice(slot, 1));
    for (const [pos, id] of slots) {
      if (!id) continue;
      const item = items[id],
        n = (used[id] = (used[id] ?? 0) + 1);
      const skill = pos - a.gear.length;
      const where = () =>
        raiderLabel(p, index) +
        (skill < 0 ? " · Equipment " + (pos + 1) : " · Skill " + (skill + 1)) +
        " · ";
      const reserved = !isSetPiece(id) && stock?.reserved.includes(id);
      if (checkGrants && grants[id] && n > grantLimit(p, id)) {
        const upgrade = data.automation.find((a) => a.id === grants[id])!.title;
        issues.push(
          where() +
            (grantLimit(p, id)
              ? upgrade +
                " grants only " +
                grantLimit(p, id) +
                " " +
                (grantLimit(p, id) === 1 ? "copy." : "copies.")
              : "Activate " +
                upgrade +
                " under Raider Upgrades to use " +
                item.name +
                "."),
        );
      } else if (item.unique && n > 1)
        issues.push(where() + item.name + " is unique and already equipped.");
      else if (
        stock &&
        (n > gearCopies(p, stock, id) || (item.unique && reserved))
      )
        issues.push(
          where() +
            (reserved
              ? "No spare " +
                item.name +
                ". Unequip it from God’s Finger in the game and import your updated save."
              : "Missing copy of " + item.name + "."),
        );
      else if (stock && skill >= 0) {
        const enchants = a.variants[skill]?.enchants ?? [],
          key = bookKey(id, enchants);
        req[key] = (req[key] ?? 0) + 1;
        const count = enchants.length
          ? (pool ??= bookPool(stock, p)).get(key)
          : plainCopies(p, stock, id);
        if (req[key] > (count ?? 0))
          issues.push(
            where() +
              "Missing " +
              item.name +
              " (" +
              enchantLabel(enchants) +
              ").",
          );
      }
    }
  }
  for (const id of p.towerPieces ?? []) {
    const n = (used[id] = (used[id] ?? 0) + 1);
    if (items[id].unique && n > 1)
      issues.push(
        "God’s Finger · " + items[id].name + " is unique and already equipped.",
      );
    else if (stock && n > gearCopies(p, stock, id))
      issues.push("God’s Finger · Missing copy of " + items[id].name + ".");
  }
  if (stock) {
    for (const key of ["slots", "armory", "aiSlots", "mercSlots"] as const)
      if (p[key] > stock[key])
        issues.push(
          capacityLabels[key] +
            " · " +
            p[key] +
            " required, " +
            stock[key] +
            " unlocked.",
        );
    for (const id of p.mercs) {
      const name = (data.mercNames as Record<string, string>)[id];
      if (!stock.mercs.includes(id)) issues.push(name + " is locked.");
      const kit = p.kits?.[id];
      if (!kit) continue;
      if (kit.level > (stock.kits?.[id]?.level ?? 1))
        issues.push(name + " needs Expertise " + kit.level + ".");
      for (const book of kit.books) {
        used[book] = (used[book] ?? 0) + 1;
        if (used[book] > (stock.counts[book] ?? 0))
          issues.push(name + " · Missing " + data.resources[book].name);
      }
    }
    for (const id of p.ai)
      if (!stock.ai.includes(id))
        issues.push(
          (data.automation.find((a) => a.id === id)?.title ?? pretty(id)) +
            " is locked.",
        );
  }
  return issues;
}
export function check(ok: unknown, msg = "Invalid build"): asserts ok {
  if (!ok) throw Error(msg);
}
function projectSlots(p: Party): Party {
  const q = fresh();
  if (p.towerPieces !== undefined) {
    check(
      Array.isArray(p.towerPieces) &&
        p.towerPieces.length <= 4 &&
        p.towerPieces.every(isSetPiece),
      "Invalid God’s Finger set pieces",
    );
    if (p.towerPieces.length) q.towerPieces = [...new Set(p.towerPieces)];
  }
  for (const k of Object.keys(fields) as (keyof typeof fields)[]) {
    const n = p[k];
    check(
      Number.isSafeInteger(n) &&
        n >= Number(k === "level" || k === "slots") &&
        n <= fields[k],
      "Invalid " + k,
    );
    q[k] = n;
  }
  check(
    Array.isArray(p.roster) && p.roster.length > 0 && p.roster.length <= 10,
  );
  q.roster = p.roster.map(({ role, gear, skills, variants }) => {
    check(
      classes.includes(role) &&
        p.roster.filter((a) => a.role === role).length <=
          limits[classes.indexOf(role)],
      "Invalid roster",
    );
    check(
      Array.isArray(gear) &&
        gear.length === 4 &&
        Array.isArray(skills) &&
        skills.length <= 4,
      "Invalid slots",
    );
    for (const [i, id] of gear.entries())
      check(
        id === "" ||
          (typeof id === "string" &&
            i < q.slots &&
            items[id]?.kind === "Equipment" &&
            items[id].allowed.includes(role)),
        "Incompatible equipment",
      );
    for (const id of skills)
      check(
        typeof id === "string" &&
          items[id]?.kind === "Skills" &&
          items[id].allowed.includes(role),
        "Incompatible skillbook",
      );
    return {
      role,
      gear: [...gear],
      skills: [...skills],
      variants: skills.map((id, i) => variant(id, variants?.[i])),
    };
  });
  for (const k of ["mercs", "ai"] as const) {
    const a = p[k];
    check(
      Array.isArray(a) &&
        a.length <= q[k === "ai" ? "aiSlots" : "mercSlots"] &&
        new Set(a).size === a.length &&
        a.every((id) => (k === "ai" ? ai : mercs).includes(id)),
      k === "ai" ? "Check Raider Upgrade slots" : "Check mercenary slots",
    );
    q[k] = [...a];
  }
  for (const id of q.mercs) q.kits[id] = guildKit(id, p.kits?.[id]);
  return q;
}
export function project(p: Party): Party {
  const q = projectSlots(p);
  // Stored assignments and older drafts may reference an inactive grant.
  // Keep them readable and report the dependency when editing or applying.
  const errors = conflicts(q, undefined, { checkGrants: false });
  check(!errors.length, errors[0]);
  return q;
}
export function offline(seconds: number, level: number) {
  let budget = 0;
  for (let l = 1; l <= 50; l++)
    budget +=
      l <= 7
        ? [10, 20, 24, 28, 34, 40, 45][l - 1]
        : l <= 15
          ? l * 12
          : l < 50
            ? 5 * (21 + Math.floor(l ** 1.35))
            : 50000;
  const time = seconds < 30 ? 0 : Math.min(seconds, 604800),
    early = level < 50 ? Math.min(time, 72000) : 0;
  return {
    gold: Math.floor(time * (1000 / 3600)),
    xp: Math.floor(
      (early === 72000 ? budget : (early * budget * 0.05) / 3600) +
        (time - early) * (5000 / 3600),
    ),
  };
}

export function enemyName(type: string) {
  return (data.enemyNames as Record<string, string>)[type] ?? pretty(type);
}
export function skillType(i: Item) {
  return i.rarity === "ACTIVE"
    ? "Active"
    : i.rarity === "PASSIVE"
      ? "Passive"
      : pretty((i.rarity ?? i.kind).toLowerCase());
}
// Direct interactions named by the game's skill descriptions. Keys are ability
// IDs, so the relationship applies to every level and works in both directions.
export const modifies: Record<string, string> = {
  ArcaneBarrage: "MagicMissiles",
  ArcaneBombardment: "MagicMissiles",
  ArcaneFrenzy: "MagicMissiles",
  Ignite: "FireballProjectile",
  InnerCombustion: "FireballProjectile",
  ColdFocus: "FrostShardProjectile",
  Chill: "FrostShardProjectile",
  DivineIntervention: "SacredRite",
  UnrelentingAssault: "PrimalRage",
};
if (routing.build !== data.build) throw Error("Bag routing version mismatch");
export const itemRouting: Record<
  string,
  {
    tier: number;
    rarity: number;
    level: number;
    weapon?: string;
  }
> = routing.items;
export const bookLevel = (id: string) => itemRouting[id].level;
export const bookFamilies = new Map<string, string[]>();
for (const [id, i] of Object.entries(items))
  if (i.skill) {
    const family = bookFamilies.get(i.skill) ?? [];
    family.push(id);
    bookFamilies.set(i.skill, family);
  }
for (const ids of bookFamilies.values())
  ids.sort((a, b) => bookLevel(a) - bookLevel(b));
export function skillSource(p: Party, index: number, ability: string) {
  const actor = p.roster[index];
  const book = actor.skills.find((k) => items[k]?.skill === ability);
  if (book) return items[book].name;
  return Object.values(sets).find((s) =>
    s.effects.some(
      (e) =>
        e.kind === "bonusSkillbookForRaiderType" &&
        e.who === actor.role &&
        e.stat &&
        items[e.stat]?.skill === ability &&
        pieces(p, s) >= e.need,
    ),
  )?.name;
}
export function skillSummary(i: Item) {
  const o = i.options;
  const pct = (n: number) => fmt(n * 100) + "%";
  const specific: Record<string, () => string> = {
    StunCry: () =>
      `Stuns all enemies within ${o.range} pixels of the Warrior for ${o.stunDuration} seconds, including bosses`,
    CleanseActive: () => "Clears all removable debuffs from one ally",
    RemoveBuffsActive: () =>
      "Removes all removable buffs from one enemy and deals " +
      fmt(o.multiplier) +
      "× the Archer's damage",
    TauntActive: () => "Makes the Warrior's current target attack the Warrior",
    SavingThrow: () =>
      `If an enemy targets a Priest, Mage, Archer or mercenary, the Warrior throws an axe that pulls it back and stuns it for ${o.stunDuration} seconds`,
    CharmingShot: () =>
      `Makes one enemy fight for your party for ${o.buffDuration} seconds. Bosses and training dummies are immune`,
    WarCry: () =>
      `All allies deal ${pct(o.value)} more damage for ${o.buffDuration} seconds. Repeated casts don’t stack`,
    FocusedShot: () =>
      "Deals " + fmt(o.damageModifier) + "× damage to one target",
    HealStreakPassive: () =>
      pct(o.probability) + " chance to repeat Basic Heal immediately for free",
    TimePressure: () =>
      `${pct(o.probability)} chance on attack to reduce your active skill cooldowns by ${o.value} second`,
    Chill: () =>
      `Frost Shard has a ${pct(o.probability)} chance to deal ${fmt(o.damageModifier)}× damage and slow combat speed by ${pct(-o.value)} for ${o.buffDuration} s`,
    UnrelentingAssault: () =>
      `When Primal Rage triggers, heal yourself for ${pct(o.healModifier)} of your damage each second for ${o.buffDuration} s`,
    ArcaneFrenzy: () =>
      `Each Magic Missiles projectile has a ${pct(o.probability)} chance to increase casting speed by ${pct(o.value)} for ${o.buffDuration} s. Stacks up to ${o.maxStacks} times`,
    ArcaneBombardment: () =>
      `If you have more than ${o.cost} mana left after casting Magic Missiles, you spend ${o.cost} mana to fire ${o.bonusProjectiles} extra missiles`,
    ColdFocus: () =>
      `Frost Shard has a ${pct(o.probability)} chance to increase damage by ${pct(o.damageModifier || o.value)} for ${o.buffDuration} s. Stacks up to ${o.maxStacks} times`,
    LifeStealMissiles: () =>
      `Two missiles deal ${pct(o.damageModifier)} damage each. The most wounded ally recovers ${pct(o.healModifier)} of the combined damage dealt as HP`,
    ShieldBlock: () =>
      `Reduces incoming damage by ${pct(1 - o.value)} for ${o.buffDuration} s`,
    ProtectiveShield: () =>
      `Reduces damage taken by an ally by ${pct(-o.buffValue)} for ${o.buffDuration} s`,
    DisarmActive: () =>
      `Reduces the target’s damage by ${pct(1 - o.buffValue)} for ${o.buffDuration} s`,
    CripplingShotActive: () =>
      `Slows the target’s combat speed by ${pct(1 - o.buffValue)} for ${o.buffDuration} s`,
    EarthShakerAOE: () =>
      `Slows enemies’ combat speed by ${pct(-o.buffValue)} within a radius of ${o.radius} for ${o.buffDuration} s`,
  };
  if (i.skill && specific[i.skill]) return specific[i.skill]();
  const info: Record<string, string> = {
    GreatHeal: "Heals an ally.",
    RainOfArrows: "Hits all enemies in the current encounter or farm map.",
  };
  return (
    [
      (i.description?.trim() || info[i.skill ?? ""])?.replace(/\.$/, ""),
      i.rarity === "ACTIVE" && o.damageModifier != null && o.damageModifier > 0
        ? fmt(o.damageModifier) + "× damage"
        : null,
      o.healModifier != null ? fmt(o.healModifier) + "× healing" : null,
      o.probability != null ? fmt(o.probability * 100) + "% chance" : null,
      o.buffDuration ? fmt(o.buffDuration) + " s duration" : null,
    ]
      .filter(Boolean)
      .join(" · ") || skillType(i) + " skill"
  );
}

export function parameterLabel(key: string) {
  const labels: Record<string, string> = {
    advGoldPct: "Adventure gold",
    advXpPct: "Adventure XP",
    advGoldRolls: "Adventure gold rolls",
    advDiceRerolls: "Adventure rerolls",
    advSpeedPct: "Adventure speed",
    advGoldBrotherPct: "Adventure gold with brother",
    damageTakenLessPct: "Damage reduction",
    healModifier: "Healing multiplier",
    damageModifier: "Damage multiplier",
    buffDuration: "Effect duration",
    probability: "Chance",
    maxStacks: "Maximum stacks",
    static_cooldown: "Fixed cooldown",
    critBonus: "Critical hit bonus",
  };
  return (
    labels[key] ??
    pretty(
      key
        .replace(/^adv(?=[A-Z])/, "adventure")
        .replace(/Pct$/, "")
        .replace(/Mult$/, "Multiplier"),
    )
  );
}
export function parameterValue(key: string, v: number) {
  if (key.endsWith("Pct")) return fmt(v) + "%";
  if (key === "probability") return fmt(v * 100) + "%";
  if (
    [
      "duration",
      "cooldown",
      "buffDuration",
      "stunDuration",
      "slowDuration",
      "arrowSlowDuration",
    ].includes(key)
  )
    return fmt(v) + " s";
  if (["damageModifier", "healModifier"].includes(key) || key.endsWith("Mult"))
    return fmt(v) + "×";
  return fmt(v);
}

// Captured book stats use German number separators even in English text.
export function bookStatValue(value: string) {
  return value.replace(
    /(\d)([.,])(?=\d)/g,
    (_, digit, separator) => digit + (separator === "." ? "," : "."),
  );
}

// Copy slot contents only. A raider keeps their class and position.
export function previewTransfer(
  p: Party,
  from: number,
  to: number,
  swap: boolean,
  stock?: Stock,
) {
  const source = p.roster[from],
    destination = p.roster[to];
  check(source && destination && from !== to, "Choose another raider.");
  const roster = p.roster.slice();
  roster[to] = { ...source, role: destination.role };
  if (swap) roster[from] = { ...destination, role: source.role };
  const next = projectSlots({ ...p, roster });
  const issues = conflicts(next, stock, { edited: to });
  return { party: issues.length ? undefined : next, issues };
}

const timedSetEffects: Record<string, string> = {
  startBlizzard:
    "Outside town, a blizzard has a 10% chance to start about every 12 seconds. It hits 10 times for 300 damage each, once per second. It hits the whole farm, or the current fight in a raid.",
  startMightyLog:
    "Every 10 seconds, the Mighty Log hits each enemy for 20% of its maximum HP. You must be watching the farm map your raiders are fighting on.",
  startElementalGolem:
    "Summons an earth, ice or lava golem. Every 30 seconds a new golem replaces it. Which one you get is random.",
  startUndyingZombie:
    "Summons a zombie every 10 seconds. Each lasts 20–40 seconds unless it dies. Enemies it hits deal 10% less damage for 10 seconds. This doesn't stack, but every hit restarts the timer.",
};
function setModifier(e: SetRule["effects"][number]) {
  const n = e.value;
  if (n === undefined) return;
  switch (e.stat) {
    case "MAX_ENERGY":
      return e.who === "Warrior"
        ? "Warriors · +" + fmt(n) + " max Rage"
        : "All raiders · +" + fmt(n) + " max Rage, Focus or Mana";
    case "DAMAGE":
      return "All raiders · +" + fmt(n) + " damage";
    case "MOVEMENT_SPEED":
      return "All raiders · +" + fmt(n) + " movement speed";
    case "ALL_DEFENSE_MODIFIER":
      return "All raiders · " + fmt((1 - n) * 100) + "% less damage taken";
    case "COOLDOWN_MODIFIER":
      return "All raiders · " + fmt(-n * 100) + "% shorter cooldowns";
    case "ATTACK_SPEED":
      return "All raiders · +" + fmt((n - 1) * 100) + "% combat speed";
    case "ENERGY_GAIN":
      return "Warriors · +" + fmt(n * 100) + "% Rage generation";
    case "ENERGY_REGENERATION":
      return "Priests · +" + fmt(n) + " Mana per second";
  }
}
// In the Steam set definitions these two grants use isAutohit.
// The same set can also grant a regular passive.
const autoSkills = new Set([
  "SkillbookMagicMissilesLevel1",
  "SkillbookQuickShot",
]);
export function setBonuses(s: SetRule) {
  const rows = data.cards[s.ids[0]].filter((t) => t.part === "bonus");
  return s.effects.map((effect, index) => {
    const raw = rows[index].text.replace(/^Inactive: \(\d+\) /, "");
    const skillName =
      effect.kind === "bonusSkillbookForRaiderType" && effect.stat
        ? items[effect.stat].name.replace(/^Skillbook: /, "")
        : undefined;
    const autohit = !!skillName && autoSkills.has(effect.stat!);
    const text = skillName
      ? effect.who +
        "s gain " +
        skillName +
        " without using a skill slot." +
        (autohit
          ? " This Autohit costs no resources and can fire alongside other skills."
          : "")
      : (effect.action && timedSetEffects[effect.action]) ||
        setModifier(effect) ||
        raw;
    return { ...effect, skillName, autohit, text };
  });
}

export function setProgress(p: Party, s: SetRule, stock?: Stock) {
  const equipped = pieces(p, s);
  const next = s.thresholds.find((n) => n > equipped);
  const owned = stock
    ? s.ids.filter((k) => ownedCopies(stock, k) > 0).length
    : undefined;
  return {
    equipped,
    owned,
    next,
    needed: next === undefined ? 0 : next - equipped,
  };
}
