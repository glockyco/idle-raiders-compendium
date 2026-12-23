import verified from "./dropRequirements.json" with { type: "json" };
import type { Progress } from "./save-progress.ts";
import { requiredRaids, tiers } from "./tower.ts";
import { bossTypes, orderedRaids } from "./fightOrder.ts";
import { data, type Stock } from "./rules.ts";

// Unlocking a reward tier requires a permanent raid. The extra boss roll
// only compares raid tier to progression, even during seasonal encounters.
export function rewardRaids(
  level: number,
  purpose: "unlock" | "extra" = "unlock",
) {
  return orderedRaids.filter((raid) =>
    data.tierRoutes.some(
      (r) =>
        r.id === raid.id &&
        r.lootTier === level &&
        (purpose === "extra" || r.eligible),
    ),
  );
}
export function progressionTier(p: Pick<Progress, "cleared">) {
  return Math.min(
    tiers.length,
    ...requiredRaids
      .filter(([id]) => !p.cleared.includes(id))
      .map(([, tier]) => tier),
  );
}

// The extra boss roll follows chain progress even before the first
// qualifying kill switches the ordinary reward pool to that tier.
export function rewardProgress(p: Pick<Progress, "cleared" | "bossKilled">) {
  const progression = progressionTier(p);
  const kills = p.bossKilled;
  const current =
    progression === 1
      ? 1
      : kills === undefined
        ? undefined
        : rewardRaids(progression).some((r) =>
              bossTypes(r).some((id) => kills.includes(id)),
            )
          ? progression
          : progression - 1;
  return { progression, current };
}
export type Reward = (typeof data.buckets)[number];
// Rates per million. The game tests cumulative thresholds on ONE random
// number. A missing rarity falls through, an exhausted list does not.
const globalRates: Record<string, number> = {
  rareGlobals: 2,
  rareRecipeDrops: 5,
  globals: 100,
  recipeDrops: 50,
};
export function rewardRates(level: number, earlierRaid = false) {
  if (!level) return globalRates;
  const available = new Set(
    data.buckets.filter((b) => b.level === level).map((b) => b.rarity),
  );
  const total = earlierRaid ? 4000 : 600;
  const thresholds: [string, number][] = [
    ["artifact", 2],
    ["rare", 20],
    ["uncommon", total / 4],
    ["common", total],
  ];
  const rates: Record<string, number> = {};
  let start = 0;
  for (const [key, end] of thresholds) {
    if (!available.has(key)) continue;
    rates[key] = end - start;
    start = end;
  }
  return rates;
}
export function oneIn(rate: number) {
  const count = 1_000_000 / rate;
  return (
    (Number.isInteger(count) ? "1 in " : "≈1 in ") +
    Math.round(count).toLocaleString("en-US")
  );
}
export function baseOdds(row: Reward, earlierRaid = false) {
  return oneIn(
    (rewardRates(row.level, earlierRaid)[row.rarity] * row.weight) / row.total,
  );
}

const conditions: Readonly<Record<string, number | string>> = verified;
export const dropNeedsShop = (id: string) =>
  conditions[id] === "craftingUnlocked";
function countedCopies({
  physical,
  looks,
}: {
  physical: number;
  looks: number;
}) {
  const copies = physical === 1 ? "copy" : "copies";
  const wearers = looks === 1 ? "character" : "characters";
  return (
    `${physical} ${copies} in your bag or equipped by raiders` +
    (looks ? ` + ${looks} ${wearers} using this appearance` : "") +
    "."
  );
}
export function dropRequirement(id: string, stock?: Stock) {
  switch (conditions[id]) {
    case 1:
      return "Only if you don’t have a copy in your bag or on a raider.";
    case 20:
      if (stock?.dropCopies?.[id]?.looks)
        return (
          "Stops dropping at 20 copies. " + countedCopies(stock.dropCopies[id])
        );
      return "Stops dropping at 20 copies. Count copies in your bag and equipped by raiders. Add one for each raider or mercenary using this appearance.";
    case 3:
      return "Only while you have fewer than 3 Carrots in your bag.";
    case "raidNotUnlocked":
      return id === "OldCane"
        ? "Before you unlock Sanctuary of the Forgotten, while you have no cane."
        : "Until you unlock Dawn Fortress Throne Room.";
    case "mercenaryNotUnlocked":
      return "Enemy drops stop when you unlock Hattori Hanzo.";
    case "mercenaryContract":
      return "Unlock the Mercenary Guild first. Stops dropping once you have the contract or unlock the mercenary.";
    case "terrainNotUnlocked":
      return "Until you unlock water tiles.";
    case "buildingNotUnlocked":
      return "Until you unlock this building.";
    case "permUpgradeNotDiscovered":
      return "After you unlock resets and before you discover this upgrade.";
    case "recipeUnknown":
      if (
        id === "RecipeSkillbookDivineIntervention" ||
        id === "RecipeSkillbookSacredRite"
      )
        return "Only if you haven’t learned or collected the recipe and don’t have the skillbook.";
      if (id === "RecipeBeastslayer")
        return "Only if you haven’t learned or collected the recipe and don’t own Beast Slayer.";
      return "Until you collect or learn this recipe.";
    case "essenceOfRage":
      return "Only while you have fewer than 3 in your bag.";
    case "craftingUnlocked":
      return "Requires a Runesmith’s shop.";
  }
}

const byItem = new Map<string, Reward[]>();
for (const row of data.buckets) {
  const rows = byItem.get(row.id) ?? [];
  rows.push(row);
  byItem.set(row.id, rows);
}
export function rewardsFor(id: string) {
  return byItem.get(id) ?? [];
}
// The Market samples the full tier list, including duplicate entries.
// Unlike a kill, this roll never filters by copy count or unlock condition.
export function marketOffers(id: string) {
  return rewardsFor(id).flatMap(({ level, rarity, weight, total }) =>
    level > 0 && (rarity === "common" || rarity === "uncommon")
      ? [
          {
            level,
            rarity,
            price: rarity === "common" ? 125 : 250,
            chance: (0.025 * weight) / total,
          },
        ]
      : [],
  );
}
export const tierMarketItems = [...byItem.keys()].filter(
  (id) => marketOffers(id).length,
);
export function hasTierReward(id: string) {
  return rewardsFor(id).some((row) => row.level > 0);
}
export function tierAccess(level: number, p?: Progress) {
  if (!p || !level) return;
  const { progression, current } = rewardProgress(p);
  const ordinary = current === level,
    extra = progression > level;
  const note = ordinary
    ? extra
      ? "Every kill can drop these rewards. Bosses in this tier get a second roll."
      : "Every kill can drop these rewards, even outside this tier."
    : extra
      ? current === undefined && progression === level + 1
        ? "Bosses in this tier get an extra roll. Import a fresh save to check your regular drops."
        : "Only bosses in this tier still roll for these rewards."
      : progression === level
        ? current === undefined
          ? "Import a fresh save to check your current rewards."
          : "Defeat a boss in this tier to switch from tier " +
            current +
            " rewards."
        : "Reach tier " +
          level +
          " and defeat a boss there to unlock these rewards.";
  return { ordinary, extra, note };
}

export function rewardBlock(id: string, stock?: Stock) {
  if (!stock) return;
  const limit = conditions[id];
  if (limit === "mercenaryNotUnlocked" && stock.mercs.includes("Ninja"))
    return "No longer drops because you unlocked Hattori Hanzo.";
  if (typeof limit !== "number") return;
  const { physical, looks } = stock.dropCopies?.[id] ?? {
    physical: stock.counts[id] ?? 0,
    looks: 0,
  };
  if (physical + looks >= limit) {
    if (limit === 20)
      return (
        "Drop limit reached (20 copies). " + countedCopies({ physical, looks })
      );
    return limit === 3
      ? "Carrots stop dropping while you have 3 or more in your bag."
      : "You already have the maximum number of copies for this drop.";
  }
}
