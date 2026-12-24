import {
  readExtractionStock,
  validateExtractionStock,
} from "./extractionStock.ts";
import { readDropCopies, validateDropCopies } from "./inventory.ts";
import { saveLength } from "./save-size.ts";
import { readBookOrder, restoreBookOrder } from "./book-order.ts";
import { readProgress, restoreProgress } from "./save-progress.ts";
import { parseDiscoveries, wisdom as wisdomRules } from "./wisdom.ts";
import { grants } from "./upgradeBooks.ts";
import {
  check,
  project,
  gameVersion,
  pretty,
  variant,
  guildKit,
  data,
  items,
  worn,
  withTower,
  ai,
  mercs,
  fields,
  conflicts,
  appliedEnchant,
  bookKey,
  type Party,
  type Stock,
} from "./rules.ts";
import { builds } from "./build-versions.ts";
import { keepKnownParty, keepKnownStock } from "./keepKnown.ts";
import lz from "lz-string";
export type Plan = {
  originalVersion?: string;
  party: Party;
  loadouts: Record<string, Party>;
  // Names of things this version doesn't have.
  skipped?: string[];
};
export type Entry = Plan & {
  savedAt?: number;
  stock?: Stock;
  name: string;
  version: string;
  id: string;
  snapshot: boolean;
};
export const targets = [
  "Generic",
  ...data.raids.flatMap((r) => [
    r.id,
    ...r.groups.map((g) => r.id + "/" + g[0]),
  ]),
];
export const keys = builds.forVersion(data.version).keys;
export const supportsBuild = builds.supports;
type BuildTable = ReturnType<typeof builds.forVersion>;
export {
  armoryTier,
  applyAssignment,
  previewAssignment,
  inventoryReport,
} from "./assignmentRules.ts";
function pack(p: Party, { keys, code }: BuildTable) {
  const q = project(p);
  return [
    keys.map((k) => q[k]),
    q.roster.map((a) => [
      a.role,
      a.gear.map(code),
      a.skills.map(code),
      ...(a.variants.some(
        (v) => v.enchants.length || Object.keys(v.options).length,
      )
        ? [a.variants]
        : []),
    ]),
    q.mercs,
    q.ai,
    q.kits,
    ...(q.towerPieces ? [q.towerPieces.map(code)] : []),
  ];
}
function unpack(
  tuple: unknown[],
  compact: boolean,
  { keys, resolve }: BuildTable,
  removed: Set<string>,
) {
  const [values, actors, mercs, ai, kits, tower] = tuple;
  check(
    tower === undefined ||
      (compact && Array.isArray(tower) && tower.length <= 4),
  );
  check(
    Array.isArray(values) &&
      values.length === keys.length &&
      Array.isArray(actors),
  );
  const party = {
    ...Object.fromEntries(keys.map((k, i) => [k, values[i]])),
    roster: actors.map(([role, gear, skills, variants]) => ({
      role,
      gear: compact ? gear.map(resolve) : gear,
      skills: compact ? skills.map(resolve) : skills,
      // Older planners appended choices in click order. Replay those choices
      // as replacements only when reading a build, never when importing game stock.
      variants: variants?.map((v: any, i: number) => {
        if (!Array.isArray(v?.enchants) || v.enchants.length < 2) return v;
        check(v.enchants.length <= 32, "Too many legacy enchantments");
        const id = compact ? resolve(skills[i]) : skills[i];
        if (!Object.hasOwn(items, id)) return v;
        for (const enchant of v.enchants)
          variant(id, { options: {}, enchants: [enchant] });
        return { ...v, enchants: v.enchants.slice(-1) };
      }),
    })),
    mercs,
    ai,
    kits,
    towerPieces: tower?.map(resolve),
  } as Party;
  return project(keepKnownParty(party, removed));
}
export function syncTower(plan: Plan, stock: Stock): Plan {
  return {
    party: withTower(plan.party, stock),
    loadouts: Object.fromEntries(
      Object.entries(plan.loadouts).map(([k, p]) => [k, withTower(p, stock)]),
    ),
  };
}
export function encode(plan: Plan) {
  return serialize(plan, data.version);
}
function serialize(plan: Plan, version: string) {
  const table = builds.forVersion(version);
  const list = Object.entries(plan.loadouts).map(([k, p]) => {
    check(targets.includes(k));
    return [k, pack(p, table)];
  });
  const result = JSON.stringify([
    "IR-build",
    2,
    version,
    pack(plan.party, table),
    list,
  ]);
  check(result.length <= 250000, "Build exceeds file size limit");
  return result;
}
export function fragment(plan: Plan) {
  const text = btoa(
    Array.from(new TextEncoder().encode(encode(plan)), (b) =>
      String.fromCharCode(b),
    ).join(""),
  )
    .replaceAll("+", "-")
    .replaceAll("/", "_")
    .replace(/=+$/, "");
  return "#build=" + text;
}
export function decode(text: string): Plan {
  check(text.length <= 250000, "Build is too large");
  if (text.startsWith("#build="))
    text = new TextDecoder().decode(
      Uint8Array.from(
        atob(text.slice(7).replaceAll("-", "+").replaceAll("_", "/")),
        (c) => c.charCodeAt(0),
      ),
    );
  const [type, format, version, party, list] = JSON.parse(text);
  check(
    type === "IR-build" &&
      (format === 1 || format === 2) &&
      supportsBuild(version),
    "Unsupported build version",
  );
  const table = builds.forVersion(version);
  check(Array.isArray(list) && list.length <= targets.length);
  const loadouts: Record<string, Party> = {},
    removed = new Set<string>();
  for (const [k, p] of list) {
    check(typeof k === "string", "Invalid raid assignment");
    if (!targets.includes(k)) {
      removed.add("Loadout for " + pretty(k.slice(0, 80)));
      continue;
    }
    check(!Object.hasOwn(loadouts, k), "Repeated raid assignment");
    loadouts[k] = unpack(p, format === 2, table, removed);
  }
  const active = unpack(party, format === 2, table, removed);
  return {
    party: active,
    loadouts,
    ...(removed.size && { skipped: [...removed] }),
    ...(version === data.version ? {} : { originalVersion: version }),
  };
}
function checkArtifacts(value: unknown) {
  if (value !== undefined)
    check(
      typeof value === "number" &&
        Number.isSafeInteger(value) &&
        value >= 0 &&
        Number.isSafeInteger(value * 10),
      "Invalid Ancient Artifact balance",
    );
}
// Steam and the browser version write the same saves. A hotfix can add a suffix.
const saveVersion = /^(\d+\.\d+\.\d+)-(?:steam|web)(?:\.\d+)*$/;
export type SavedGame = Plan & {
  stock: Stock;
  // Names of records this catalog doesn't know or has no room for.
  skipped: string[];
};
export function fromSave(s: any): SavedGame {
  check(
    s?.s_ruleset === "adventures" && !s.s_demo && !s.s_beta,
    "Only New Adventures saves from the full game are supported.",
  );
  const release = saveVersion.exec(s.s_gameVersion)?.[1];
  check(
    release,
    "Unknown game version. Export the save again from the Steam or browser version.",
  );
  const skipped = new Set<string>();
  const skip = (kind: string, id: unknown) => {
    skipped.add(kind + ": " + pretty(String(id).slice(0, 80)));
  };
  // The game raises this number when it changes the layout of its saves.
  check(
    s.s_version === data.format,
    s.s_version > data.format
      ? "This save comes from a newer game version that the planner can’t read yet."
      : "This save is too old. Load it in the current game and export it again.",
  );
  const d = s.s_subsystems,
    m = d.meta,
    b = d.buildings,
    skills = d.learnedSkills,
    slots = s.s_unlockedEquipmentSlots;
  check(
    Array.isArray(d.party) &&
      d.party.length <= 10 &&
      d.party.length === d.equipment.length &&
      Array.isArray(skills) &&
      skills.length <= d.party.length,
  );
  // buildings.Armory counts structures. The placed record carries the
  // upgrade tier used by the game when it enables raid and boss loadouts.
  const armories = (d.placedBuildings ?? []).filter(
    (v: any) => v.name === "Armory",
  );
  // Game version 2.2 also lets players build spare copies as decoration.
  const armory = Math.max(
    0,
    ...armories.map(({ tier }: any) =>
      Number.isInteger(tier) && tier >= 1 ? Math.min(tier, fields.armory) : 1,
    ),
  );
  function row(x: any) {
    check(Array.isArray(x) && x.length <= 4);
    return Array.from({ length: 4 }, (_, i) => {
      const id = x[i];
      if (id == null) return "";
      check(i < slots && typeof id === "string", "Locked equipment slot");
      if (Object.hasOwn(items, id)) {
        check(items[id].kind === "Equipment", "Invalid equipment");
        return id;
      }
      skip("Equipment", id);
      return "";
    });
  }
  function knownBook(id: unknown) {
    check(typeof id === "string", "Invalid skillbook");
    if (Object.hasOwn(items, id)) {
      check(items[id].kind === "Skills", "Invalid skillbook");
      return true;
    }
    skip("Skillbook", id.replace(/^Skillbook/, ""));
    return false;
  }
  // A patch can change an enchantment's strength. Keep the book without it.
  function enchantment(
    id: string,
    matches: (mod: (typeof data.enchants)[number]["mods"][number]) => boolean,
  ) {
    const e = data.enchants.find(
      (e) => e.allowed.includes(id) && e.mods.some(matches),
    );
    if (e) return [appliedEnchant(e.id)];
    skipped.add("Enchantment on " + items[id].name);
    return [];
  }
  const enchanted: Record<string, number> = {};
  function modifiers(id: string, v: any) {
    check(!v.enh?.length, "Additional item modifiers require review.");
    check(
      (v.ench?.length ?? 0) <= 1,
      "A skillbook can hold only one enchantment.",
    );
    const enchants = (v.ench ?? []).flatMap((m: any) =>
      enchantment(
        id,
        (t) =>
          t.attribute === m.attribute &&
          t.value === m.value &&
          t.operation === m.operation,
      ),
    );
    return enchants;
  }
  function recordBook(id: string, v: any, n: number) {
    const enchants = modifiers(id, v);
    const key = bookKey(id, enchants);
    enchanted[key] = (enchanted[key] ?? 0) + n;
    return { options: v.options ?? {}, enchants };
  }
  const roster = d.party.map((role: string, i: number) => {
    const books = (skills[i] ?? []).filter((v: any) => v && knownBook(v.book));
    return {
      role,
      gear: row(d.equipment[i]),
      skills: books.map((v: any) => v.book),
      variants: books.map((v: any) => recordBook(v.book, v, 1)),
    };
  });
  const permanent = JSON.parse(d.permUpgrades);
  const up = permanent.s_unlockedUpgrades;
  const discoveries = parseDiscoveries(up);
  function rank(id: number) {
    const x = up.find((u: any) => u.s_id === id)?.s_data;
    return x?.isActive ? x.unlockCount : 0;
  }
  const mc = m.mercenaries,
    auto = d.aiUpgrades;
  for (const [id, v] of Object.entries<any>(mc.mercs))
    if (!mercs.includes(id) && v?.currentlyActive) skip("Mercenary", id);
  for (const id of Object.keys(auto.s_upgrades))
    if (!ai.includes(id)) skip("Raider Upgrade", id.replace(/Upgrade$/, ""));
  const wisdom = permanent.s_points;
  checkArtifacts(permanent.s_earnedPoints);
  check(
    [s.s_gold, wisdom].every((n) => Number.isFinite(n) && n >= 0),
    "Invalid currency balance",
  );
  const kits = Object.fromEntries(
    mercs.map((id) => {
      const v = m.mercExpertise?.[id];
      return [
        id,
        guildKit(
          id,
          v
            ? {
                level: v.level,
                books: (v.books ?? []).filter((book: unknown) => {
                  if (!book) return false;
                  if (data.mercBooks.some((b) => b.id === book)) return true;
                  skip("Mercenary book", String(book).replace(/^MercBook/, ""));
                  return false;
                }),
              }
            : undefined,
        ),
      ];
    }),
  );
  // Newer versions can allow more slots and buildings than the planner.
  const atMost = (n: number, key: keyof typeof fields) =>
    Math.min(n, fields[key]);
  const built = (name: string, key: keyof typeof fields) =>
    atMost(b[name] ?? 0, key);
  const aiSlots = atMost(auto.s_maxActiveUpgrades, "aiSlots"),
    mercSlots = atMost(mc.maximumAllowedMercenaries, "mercSlots");
  const stock: Stock = {
    progress: readProgress(d, s.s_raiderLevel),
    kits,
    gold: s.s_gold,
    ...(permanent.s_earnedPoints === undefined
      ? {}
      : { pendingArtifacts: permanent.s_earnedPoints }),
    wisdom,
    discoveries,
    slots,
    armory,
    aiSlots,
    mercSlots,
    enchanted,
    counts: {},
    reserved: [],
    mercs: mercs.filter((k) => mc.mercs[k]?.locked === false),
    ai: ai.filter((k) => auto.s_upgrades[k]?.s_unlocked),
  };
  // Keep upgrades that supply equipped books when there are too many to fit.
  const granting = new Set(Object.values(grants));
  const activeAi = stock.ai
    .filter((k) => auto.s_upgrades[k].s_activated)
    .sort((x, y) => Number(granting.has(y)) - Number(granting.has(x)));
  if (auto.s_maxActiveUpgrades > aiSlots)
    for (const id of activeAi.splice(aiSlots))
      skipped.add(
        "Raider Upgrade: " +
          data.automation.find((a) => a.id === id)!.title +
          " (only " +
          aiSlots +
          " slots in the planner)",
      );
  const party = project({
    level: s.s_raiderLevel,
    kits,
    wair: m.crafting.unlockedEquipmentStatImprovements,
    slots,
    roster,
    inn: built("Inn", "inn"),
    warrior: built("Warrior Tent", "warrior"),
    archer: built("Archer Tent", "archer"),
    priest: built("Priest Tent", "priest"),
    mage: built("Mage Tent", "mage"),
    obelisk: built("Obelisk", "obelisk"),
    well: built("Well", "well"),
    monument: built("Warrior Monument", "monument"),
    armory,
    forge: b["Weapon Forge"] ? atMost(m.smiths.levels.weapon, "forge") : 0,
    armor: b["Armor Forge"] ? atMost(m.smiths.levels.armor, "armor") : 0,
    speed: rank(3),
    energy: rank(5),
    mercSlots,
    aiSlots,
    mercs: stock.mercs.filter((k) => mc.mercs[k].currentlyActive),
    ai: activeAi,
  });
  const add = (id: string, n: number) => {
    const next = (stock.counts[id] ?? 0) + n;
    check(
      Number.isSafeInteger(next) && Number.isSafeInteger(n) && n >= 0,
      "Invalid quantity",
    );
    stock.counts[id] = next;
  };
  for (const id of worn(party)) add(id, 1);
  for (const kit of Object.values(kits)) for (const id of kit.books) add(id, 1);
  for (const id of row(d.clickerEquipment).reverse().filter(Boolean)) {
    if (
      items[id].unique &&
      (worn(party).includes(id) || stock.reserved.includes(id))
    )
      add(id, 1);
    else stock.reserved.push(id);
  }
  const inventory = d.inventory.filter((v: any) => {
    check(typeof v.name === "string", "Invalid inventory entry");
    if (Object.hasOwn(items, v.name) || Object.hasOwn(data.resources, v.name))
      return true;
    skip("Item", v.name);
    return false;
  });
  for (const v of inventory) {
    add(v.name, v.count);
    if (items[v.name]?.kind === "Skills") recordBook(v.name, v, v.count);
  }
  Object.assign(party, withTower(party, stock));
  stock.extractionStock = readExtractionStock(inventory, party, m);
  stock.dropCopies = readDropCopies(
    inventory,
    worn(party),
    d.transmogs ?? [],
    Object.values(mc.mercs),
  );
  validateDropCopies(stock);
  stock.bookOrder = readBookOrder({ ...d, inventory }, party, (v) =>
    bookKey(v.name, modifiers(v.name, v)),
  );
  check(!conflicts(party, stock).length);
  const loadouts: Record<string, Party> = {};
  function assigned(target: string, name: unknown) {
    if (!name || name === "@boss") return;
    check(
      typeof name === "string" && targets.includes(target),
      "Unknown assignment",
    );
    const set = m.equipmentSets?.find((v: any) => v.name === name);
    check(
      Array.isArray(set?.snapshots) &&
        set.snapshots.length <= party.roster.length,
      "Incomplete equipment set",
    );
    const next = structuredClone(party);
    next.roster = next.roster.slice(0, set.snapshots.length);
    for (const [j, snapshot] of set.snapshots.entries()) {
      const a = next.roster[j];
      check(
        Array.isArray(snapshot.equipmentItems) &&
          snapshot.equipmentItems.length <= 4 &&
          Array.isArray(snapshot.skillItems) &&
          snapshot.skillItems.length <= 4,
      );
      a.gear = row(
        snapshot.equipmentItems.map((v: string) => (v === "" ? null : v)),
      );
      const books = snapshot.skillItems.flatMap((id: string, i: number) => {
        if (!knownBook(id)) return [];
        const v = snapshot.skillVariants?.[i] ?? id;
        check(
          typeof v === "string" && v.length <= 2048,
          "Invalid skill variant",
        );
        const [base, extra, ench] = v.split("\0");
        check(base === id && !extra, "Unrecognized loadout variant");
        const enchants = ench
          ? ench
              .split(",")
              .flatMap((text) =>
                enchantment(
                  id,
                  (m) => [m.attribute, m.operation, m.value].join(":") === text,
                ),
              )
          : [];
        return { id, enchants };
      });
      const ordered = [];
      for (const key of snapshot.priorityList ?? []) {
        const index = books.findIndex(
          (v: { id: string }) => items[v.id].skill === key,
        );
        if (index >= 0) ordered.push(books.splice(index, 1)[0]);
      }
      ordered.push(...books);
      a.skills = ordered.map((v) => v.id);
      a.variants = ordered.map((v) => ({ options: {}, enchants: v.enchants }));
    }
    loadouts[target] = project(next);
  }
  if (m.loadouts) {
    assigned("Generic", m.loadouts.raids);
    for (const r of data.raids) {
      assigned(r.id, m.loadouts.raid?.[r.id]);
      for (const [index, g] of r.groups.entries())
        assigned(r.id + "/" + g[0], m.loadouts.boss?.[r.id]?.[index]);
    }
  }
  return {
    party,
    stock,
    loadouts,
    skipped: [...skipped].sort(),
    ...(release === gameVersion ? {} : { originalVersion: release }),
  };
}
export function parseSave(text: string) {
  const input = text
    .trim()
    .replace(/^IRB1\{[^\n]*\n/, "")
    .trim();
  check(
    input.length > 0 &&
      input.length < 2000000 &&
      /^[a-zA-Z0-9+/]+=*$/.test(input),
    "Invalid save encoding",
  );
  const bytes = Uint8Array.from(atob(input), (c) => c.charCodeAt(0));
  check(bytes.length % 2 === 0, "Truncated save");
  const expected = saveLength(bytes);
  const json = lz.decompressFromUint8Array(bytes);
  check(json && json.length === expected, "Invalid save size");
  return fromSave(JSON.parse(json));
}
export function backup(entry: Entry) {
  return JSON.stringify({
    format: "IR-local-1",
    build: serialize(entry, entry.version),
    stock: entry.stock,
    snapshot: entry.snapshot,
  });
}
export function restore(text: string) {
  check(text.length <= 2100000, "Backup is too large");
  const { format, build, stock: stored, snapshot } = JSON.parse(text);
  let stock = stored;
  const removed = new Set<string>();
  check(
    typeof build === "string" &&
      (stock === undefined ||
        (stock && typeof stock === "object" && !Array.isArray(stock))),
    "Invalid backup",
  );
  check(format === "IR-local-1" && typeof snapshot === "boolean");
  if (stock) {
    for (const table of [stock.counts, stock.enchanted])
      check(
        table && typeof table === "object" && !Array.isArray(table),
        "Invalid inventory",
      );
    stock = keepKnownStock(stock, removed);
    checkArtifacts(stock.pendingArtifacts);
    if (stock.progress !== undefined)
      stock.progress = restoreProgress(stock.progress);
    if (stock.discoveries !== undefined) {
      check(
        stock.discoveries &&
          typeof stock.discoveries === "object" &&
          !Array.isArray(stock.discoveries),
      );
      for (const [key, value] of Object.entries(stock.discoveries)) {
        const v = value as {
          rank: number;
          active: boolean;
          discovered: boolean;
        };
        check(
          Object.hasOwn(wisdomRules, key) &&
            Number.isSafeInteger(v.rank) &&
            v.rank >= 0 &&
            typeof v.active === "boolean" &&
            typeof v.discovered === "boolean",
          "Invalid Wisdom record",
        );
      }
    }
    if (stock.kits)
      for (const id of Object.keys(stock.kits)) guildKit(id, stock.kits[id]);
    check(
      [stock.gold, stock.wisdom].every((n) => Number.isFinite(n) && n >= 0),
    );
    validateDropCopies(stock);
    validateExtractionStock(stock);
    const totals = new Map<string, number>();
    for (const [key, n] of Object.entries(stock.enchanted)) {
      const [id, ...enchants] = key.split("/");
      check(
        Object.hasOwn(items, id) &&
          items[id].kind === "Skills" &&
          Number.isSafeInteger(n) &&
          Number(n) >= 0,
        "Invalid skill quantity",
      );
      variant(id, { enchants, options: {} });
      totals.set(id, (totals.get(id) ?? 0) + Number(n));
    }
    if (stock.bookOrder !== undefined)
      stock.bookOrder = restoreBookOrder(stock.bookOrder, stock.enchanted);
    for (const [id, n] of totals)
      check(stock.counts[id] === n, "Skill copies do not match inventory");
    for (const k of ["slots", "armory", "aiSlots", "mercSlots"] as const)
      check(
        Number.isSafeInteger(stock[k]) &&
          stock[k] >= 0 &&
          stock[k] <= fields[k],
      );
    check(
      Array.isArray(stock.reserved) &&
        stock.reserved.length <= 4 &&
        stock.reserved.every((id: string) => items[id]?.kind === "Equipment"),
    );
    for (const [id, n] of Object.entries(stock.counts)) {
      if (items[id]?.kind === "Skills")
        check((totals.get(id) ?? 0) === n, "Missing skill copies");
      check(
        (Object.hasOwn(items, id) || Object.hasOwn(data.resources, id)) &&
          Number.isSafeInteger(n) &&
          Number(n) >= 0,
      );
    }
    check(
      Array.isArray(stock.ai) &&
        stock.ai.every((id: string) => ai.includes(id)) &&
        Array.isArray(stock.mercs) &&
        stock.mercs.every((id: string) => mercs.includes(id)),
    );
  }
  const plan = decode(build);
  for (const name of plan.skipped ?? []) removed.add(name);
  return {
    ...plan,
    ...(stock ? syncTower(plan, stock) : {}),
    ...(removed.size && { skipped: [...removed] }),
    stock,
    snapshot,
  };
}
