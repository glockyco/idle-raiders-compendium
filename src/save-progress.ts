import {
  readAchievements,
  restoreAchievements,
  type Saved as Achievements,
} from "./achievementSave.ts";
import { mineLevels, workerLimit, type Mine } from "./mine.ts";
import { guildRanks, type GuildRanks } from "./guild.ts";
import { readHiring, restoreHiring, type Hiring } from "./hiring.ts";
import { check, data, raids, fields } from "./rules.ts";

export const questStates = [
  "Active",
  "Ready to claim",
  "Claimed",
  "Completed",
  "Unavailable",
  "Hidden",
] as const;
type QuestState = (typeof questStates)[number];
type QuestLog = Partial<Record<string, QuestState>>;
export type Progress = {
  raiderLevel?: number;
  achievements?: Achievements;
  guild?: GuildRanks;
  mine?: Mine;
  hiring?: Hiring;
  quests?: QuestLog;
  // Legacy library entries do not record trader offers or paid farm rewards.
  offers?: Partial<Record<string, string[]>>;
  farmItemsPaidThrough?: number;
  frontier: number;
  highest: number;
  unlocked: string[];
  cleared: string[];
  bossKilled?: string[];
  everCleared?: string[];
  extracted?: number;
  armorKillsLeft?: number;
  buildings: string[];
  // Older private backups recorded unlocks only.
  placed?: string[];
  recipes: string[];
};

const bossIds = [...new Set(raids.flatMap((r) => r.groups.flat()))];
const raidIds = raids.map((r) => r.id);
const buildingNames = [
  ...new Set([...data.buildings, ...data.structures].map((b) => b.name)),
];
// This structure is serialized under its internal name in both building lists.
const shopKey = "Crafter's Shop";
const shopName = "Runesmith's shop";
function importedBuildings(keys: unknown) {
  return subset(keys, [...buildingNames, shopKey])
    .map((k) => (k === shopKey ? shopName : k))
    .filter((k, i, list) => list.indexOf(k) === i);
}
const recipeIds = data.recipes.map((r) => r.id);
const roots = new Set(["DawnFortress", "ForgottenSanctuary"]);
const parents = new Map(
  data.chain.flatMap((r) => r.unlocks.map((id) => [id, r.raid] as const)),
);

function subset(list: unknown, keys: string[]) {
  check(
    Array.isArray(list) && list.every((k) => typeof k === "string"),
    "Invalid list in save progress",
  );
  const ids = new Set(list);
  return keys.filter((k) => ids.has(k));
}
const traders = ["Market", "ScholarsTower", "Merchant"];
function savedOffers(rows: unknown): Progress["offers"] {
  if (!Array.isArray(rows)) return;
  const result: NonNullable<Progress["offers"]> = {};
  for (const row of rows) {
    if (!traders.includes(row?.type) || !Array.isArray(row.data?.offered))
      continue;
    const ids = new Set<string>();
    for (const offer of row.data.offered) {
      if (typeof offer?.name === "string" && offer.count > 0)
        ids.add(offer.name);
    }
    result[row.type] = [...ids];
  }
  return result;
}
function restoreOffers(value: Progress["offers"]) {
  if (value === undefined) return;
  check(
    !!value && typeof value === "object" && !Array.isArray(value),
    "Invalid trader stock",
  );
  const result: NonNullable<Progress["offers"]> = {};
  for (const key of traders) {
    const ids = value[key];
    if (ids === undefined) continue;
    check(
      Array.isArray(ids) && ids.every((id) => typeof id === "string"),
      "Invalid trader offers",
    );
    result[key] = [...new Set(ids)];
  }
  return result;
}

function questLog(meta: any): QuestLog | undefined {
  const states = meta.prophecies,
    log = meta.quests;
  if (!states || !log) return;
  const ids = data.quests.map((q) => q.id);
  const hidden = subset(log.hidden ?? [], ids),
    claimed = subset(log.claimed ?? [], ids);
  const result: QuestLog = {};
  for (const q of data.quests) {
    const state = states[q.id];
    if (state === undefined) continue;
    check(state === 1 || state === 2 || state === 3, "Invalid quest state");
    // Only the explicit quest log rewards have a claim action. Some
    // finished prophecies grant their rewards immediately.
    const manual = !!(q.gold || q.pick?.length || q.claimItems?.length);
    result[q.id] = hidden.includes(q.id)
      ? "Hidden"
      : state === 3
        ? "Unavailable"
        : state === 2
          ? "Active"
          : claimed.includes(q.id)
            ? "Claimed"
            : manual
              ? "Ready to claim"
              : "Completed";
  }
  return result;
}
function restoreQuests(log: QuestLog | undefined) {
  if (log === undefined) return;
  check(
    log && typeof log === "object" && !Array.isArray(log),
    "Invalid quest log",
  );
  const result: QuestLog = {};
  for (const { id } of data.quests) {
    const value = log[id];
    if (value === undefined) continue;
    check(questStates.includes(value), "Invalid quest state");
    result[id] = value;
  }
  return result;
}
function rank(n: unknown, min: number) {
  check(
    typeof n === "number" && Number.isSafeInteger(n) && n >= min,
    "Invalid farm level",
  );
  return n;
}
function savedLevel(n: unknown) {
  if (n === undefined) return undefined;
  check(
    typeof n === "number" &&
      Number.isSafeInteger(n) &&
      n >= 1 &&
      n <= fields.level,
    "Invalid saved raider level",
  );
  return n;
}
function extractionCount(n: unknown) {
  if (n === undefined) return;
  check(
    typeof n === "number" && Number.isSafeInteger(n) && n >= 0,
    "Invalid number of extracted items",
  );
  return n;
}
function validateRemaining(n: number) {
  check(
    Number.isSafeInteger(n) && n >= 1 && n <= 20,
    "Invalid new game kill count",
  );
  return n;
}
function armorRemaining(state?: { kills: number; given: string[] }) {
  if (
    !state ||
    !Array.isArray(state.given) ||
    state.given.includes("LeatherArmor") ||
    !Number.isSafeInteger(state.kills) ||
    state.kills < 0 ||
    state.kills >= 20
  )
    return;
  return 20 - state.kills;
}
function positiveCounts(counts: unknown, names: string[]) {
  if (counts === undefined) return;
  check(
    !!counts && typeof counts === "object" && !Array.isArray(counts),
    "Invalid saved counts",
  );
  return names.filter((name) => {
    if (!Object.hasOwn(counts as object, name)) return false;
    const value = (counts as Record<string, number>)[name];
    check(Number.isSafeInteger(value) && value >= 0, "Invalid saved count");
    return value > 0;
  });
}
function savedMine(rows: Partial<Record<string, unknown>>, workers: unknown) {
  const levels = mineLevels(rows);
  return {
    ...levels,
    workers: Number.isInteger(workers)
      ? Math.min(Math.max(workers as number, 0), workerLimit(levels.shafts))
      : 0,
  };
}
// A newer game version can add levels to a guild upgrade.
function savedRanks(levels: GuildRanks): GuildRanks {
  return Object.fromEntries(
    data.guild
      .filter(({ key }) => Object.hasOwn(levels, key))
      .map(({ key, levels: max }) => [key, Math.min(levels[key], max)]),
  );
}
export function readProgress(d: any, level?: number): Progress | undefined {
  // Older local backups and partial fixtures have no progress snapshot.
  if (d.maxFarmUnlocked === undefined) return;
  const chain = subset(d.chainFinishedRaids ?? [], raidIds);
  const specific = subset(d.specificRaidUnlocks ?? [], raidIds);
  const unlocked = raidIds.filter((id) => {
    if (id === "HalloweenSpecial") return false; // Requires a live event check.
    if (id === "Crypt") return d.softResetCount > 0 || specific.includes(id);
    if (roots.has(id)) return specific.includes(id);
    const after = parents.get(id);
    return !!after && chain.includes(after);
  });
  const stats =
    typeof d.meta.statSystem === "string"
      ? JSON.parse(d.meta.statSystem)
      : undefined;
  const recipes = subset(d.meta.crafting.recipes ?? [], recipeIds);
  if (!recipes.includes("EnchantmentLuck")) recipes.push("EnchantmentLuck");
  return {
    raiderLevel: savedLevel(level),
    achievements: readAchievements(d, level, stats),
    guild: d.meta.mercAdventures
      ? guildRanks(savedRanks(d.meta.mercAdventures.upgrades?.levels ?? {}))
      : undefined,
    mine: d.meta.mining
      ? savedMine(d.meta.mining.upgrades ?? {}, d.meta.mining.miners?.length)
      : undefined,
    hiring: readHiring(d),
    quests: questLog(d.meta),
    offers: savedOffers(d.meta.trading?.traders),
    // Native deserialize falls back to the highest level for older exports.
    farmItemsPaidThrough: rank(
      d.farmItemsPaidThrough ?? d.maxFarmLevelReached ?? 0,
      0,
    ),
    frontier: rank(d.maxFarmUnlocked, 1),
    highest: rank(d.maxFarmLevelReached ?? 0, 0),
    unlocked,
    cleared: chain,
    bossKilled:
      d.bossKilled === undefined ? undefined : subset(d.bossKilled, bossIds),
    everCleared: positiveCounts(stats?.totalFinishedRaids, raidIds),
    armorKillsLeft: armorRemaining(d.meta.newGameDrops),
    extracted: extractionCount(stats?._totalDismemberedItems),
    recipes,
    placed:
      d.buildings === undefined
        ? undefined
        : importedBuildings(
            positiveCounts(d.buildings, [...buildingNames, shopKey]),
          ),
    buildings: importedBuildings(d.unlockedBuildings ?? []),
  };
}
export function restoreProgress(p: Progress): Progress {
  check(!!p, "Invalid progress");
  return {
    raiderLevel: savedLevel(p.raiderLevel),
    achievements: restoreAchievements(p.achievements),
    guild: p.guild === undefined ? undefined : guildRanks(p.guild),
    mine: p.mine === undefined ? undefined : savedMine(p.mine, p.mine.workers),
    hiring: restoreHiring(p.hiring),
    quests: restoreQuests(p.quests),
    offers: restoreOffers(p.offers),
    farmItemsPaidThrough:
      p.farmItemsPaidThrough === undefined
        ? undefined
        : rank(p.farmItemsPaidThrough, 0),
    frontier: rank(p.frontier, 1),
    highest: rank(p.highest, 0),
    unlocked: subset(p.unlocked, raidIds),
    cleared: subset(p.cleared, raidIds),
    bossKilled:
      p.bossKilled === undefined ? undefined : subset(p.bossKilled, bossIds),
    everCleared:
      p.everCleared === undefined ? undefined : subset(p.everCleared, raidIds),
    armorKillsLeft:
      p.armorKillsLeft === undefined
        ? undefined
        : validateRemaining(p.armorKillsLeft),
    extracted: extractionCount(p.extracted),
    recipes: subset(p.recipes, recipeIds),
    placed:
      p.placed === undefined ? undefined : subset(p.placed, buildingNames),
    buildings: subset(p.buildings, buildingNames),
  };
}
export function raidOpen(p: Progress | undefined, id: string) {
  return p && (p.unlocked.includes(id) || p.cleared.includes(id));
}
export function raidAccess(p: Progress, id: string) {
  if (id === "HalloweenSpecial") return "Halloween event";
  if (p.cleared.includes(id)) return "Cleared this reset";
  return raidOpen(p, id) ? "Unlocked" : "Locked";
}
export function farmAccess(p: Progress, n: number) {
  if (n === p.frontier) return "Highest unlocked";
  if (n < p.frontier) return "Unlocked";
  return n <= p.highest ? "Reached before reset" : "Locked";
}
