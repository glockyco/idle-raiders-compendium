import { tierMarketItems } from "./rewardOdds.ts";
import { questRewards } from "./questRewardData.ts";
import { extractionSources } from "./extraction.ts";
import { sources } from "./index.ts";
import { data, items } from "./rules.ts";
import {
  adventurePlans,
  pelts,
  books,
  specialSources,
  plans,
  bonus,
  summon,
  grants,
  starting,
} from "./progression.ts";

// A single product can be in several pools. These are possible sources,
// independent of which encounters or traders a player has unlocked.
const ids = new Set([...Object.keys(items), ...Object.keys(data.resources)]);
const channels = new Map<string, Set<string>>();
function add(id: string | null | undefined, source: string) {
  if (!id || !ids.has(id)) return;
  const set = channels.get(id) ?? new Set<string>();
  set.add(source);
  channels.set(id, set);
}
for (const [id, rows] of sources) if (rows.length) add(id, "Raid enemies");
for (const r of [...plans, ...bonus, ...summon]) add(r.id, "Raid enemies");
for (const f of data.farms) {
  add(f.drop, "Farm drops");
  add(f.rewardItem, "First farm clears");
}
for (const f of data.farmLoot) add(f.id, "Farm drops");
for (const q of data.quests) {
  for (const id of [...(q.pick ?? []), ...questRewards(q).fixed])
    add(id, "Quest rewards");
  if (q.scroll) add("ProphecyScroll" + q.id, "Global drops");
}
for (const t of data.traders) for (const id of t.ids) add(id, "Traders");
for (const b of data.buckets) add(b.id, "Raid tier pools");
for (const id of tierMarketItems) add(id, "Traders");
for (const r of data.recipes) add(r.id, "Crafting");
for (const id of Object.keys(specialSources)) add(id, "Special sources");
for (const b of adventurePlans) add(b.id, "Adventures");
for (const b of pelts) if (b.events.length) add(b.item, "Adventures");
for (const id of extractionSources.keys()) add(id, "Runesmith extraction");
add("Leather", "Leatherworker");
add("EquipmentStatUpgrade", "Crafting");
for (const id of books) {
  add(id, "Scholar's Tower");
}
for (const id of Object.keys(grants)) add(id, "Raider Upgrades");
for (const id of Object.keys(starting)) add(id, "Starting skills");
add("EquipmentBag", "Traders");
add("LeatherArmor", "New game rewards");
add("HealingPotion", "New game rewards");
export const acquisition: ReadonlyMap<string, ReadonlySet<string>> = channels;

// These are findings about definitions without a confirmed acquisition route.
// Do not count them as drops. The coverage audit requires review on any change.
export const availability = {
  SkillbookProtectiveShield: "skill",
  SkillbookEarthShaker: "skill",
  SkillbookFocusedShotLevel3: "higherRank",
  SkillbookMarkEnemyLevel2: "higherRank",
  SkillbookRallyingCryLevel2: "higherRank",
  SkillbookRejuvenationLevel3: "higherRank",
  GoldExchangeToken1: "exchange",
  GoldExchangeToken2: "exchange",
  GoldExchangeToken3: "exchange",
  FarmMapSkipToken: "skip",
  GoldBoostNormal: "boost",
  GoldBoostRare: "boost",
  GoldBoostArtifact: "boost",
  XPBoostNormal: "boost",
  XPBoostRare: "boost",
  XPBoostArtifact: "boost",
  RecipeEnchantmentLuck: "defaultRecipe",
  RecipeEnchantmentRitual: "ritual",
  MercenaryContractDruid: "raidUnlock",
  MercenaryContractDruidLevel2: "hiddenContract",
  MercenaryContractHolyWarriorLevel2: "hiddenContract",
  MercenaryContractNecromancerLevel2: "hiddenContract",
} as const;
export function finding(id: string) {
  return Object.hasOwn(availability, id)
    ? availability[id as keyof typeof availability]
    : undefined;
}
export function availabilityLabel(id: string) {
  const kind = finding(id);
  if (!kind) return;
  if (kind === "hiddenContract") return "Outside the hiring roster";
  if (kind === "defaultRecipe") return "Recipe known from the start";
  if (kind === "raidUnlock") return "Raid unlock available";
  return "Source unconfirmed";
}
