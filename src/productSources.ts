import { hireState } from "./hiring.ts";
import { questRewards } from "./questRewardData.ts";
import {
  construction,
  buildingLevels,
  templeId,
} from "./buildingRequirements.ts";
import { books, bonus, bonusReaders, pelts } from "./progression.ts";
import { enemy, get, sources } from "./index.ts";
import { accessStep, goalStep, raidSources } from "./raidSources.ts";
import { data, type Stock } from "./rules.ts";
import { raidOpen, farmAccess, type Progress } from "./save-progress.ts";
import {
  progressionTier,
  marketOffers,
  tierMarketItems,
  hasTierReward,
  rewardBlock,
  rewardsFor,
  rewardProgress,
  rewardRaids,
} from "./rewardOdds.ts";
import { offers, tiers } from "./tower.ts";
import { shopMaterials } from "./traderStock.ts";

// Index definitions once. Never cache decisions about a player's save.
function indexByItem<T>(
  rows: T[],
  keys: (row: T) => (string | undefined | null)[],
) {
  const index = new Map<string, T[]>();
  for (const row of rows)
    for (const key of new Set(keys(row))) {
      if (!key) continue;
      const entries = index.get(key) ?? [];
      entries.push(row);
      index.set(key, entries);
    }
  return (key: string) => index.get(key) ?? [];
}
const tradersFor = indexByItem(data.traders, (t) =>
  t.id === "Market" ? [...t.ids, ...tierMarketItems] : t.ids,
);
const questsFor = indexByItem(data.quests, (q) => [
  ...(q.pick ?? []),
  ...questRewards(q).fixed,
]);
// Unknown progress cannot establish whether a one-time choice is still open.
export function unconfirmedChoices(id: string, stock?: Stock) {
  return questsFor(id).filter(
    (q) =>
      q.pick?.includes(id) && stock?.progress?.quests?.[q.id] === undefined,
  );
}
const farmsFor = indexByItem(
  data.farms.map((farm, i) => ({
    farm,
    level: i + 1,
    loot: data.farmLoot.filter((l) => l.level === i + 1),
  })),
  ({ farm, loot }) => [farm.rewardItem, farm.drop, ...loot.map((l) => l.id)],
);

export function mixedSource(id: string) {
  return (
    !!sources.get(id)?.length &&
    !!(tradersFor(id).length || questsFor(id).length || farmsFor(id).length)
  );
}

// Limit advice to source types with saved evidence. The public catalog also
// lists global drops, adventures and one-off grants with different conditions.
function hasFarmGuidance(id: string) {
  return id === "KeyToCrypt" || id === "SkillbookGreatHeal";
}
const adventureHides = new Set(
  pelts.filter((b) => b.events.length).map((b) => b.item),
);
const recipeProducts = new Set(data.recipes.map((r) => r.id));
const bonusFor = indexByItem(bonus, (b) => [b.id]);
const farmScroll = (id: string) =>
  id === "PermanentUpgradeItem5" || id === "PermanentUpgradeItem8";
export function hasSavedSource(id: string) {
  return (
    id === "RecipeSkillbookSacredRite" ||
    id === "LeatherArmor" ||
    adventureHides.has(id) ||
    recipeProducts.has(id) ||
    farmScroll(id) ||
    books.has(id) ||
    bonusFor(id).length > 0 ||
    hasFarmGuidance(id) ||
    hasTierReward(id) ||
    mixedSource(id) ||
    shopMaterials.has(id) ||
    tradersFor(id).some((t) => t.id === "Market" || t.id === "ScholarsTower") ||
    farmsFor(id).some(({ farm }) => farm.rewardItem === id)
  );
}

export function farmReward(level: number, p?: Progress) {
  if (!p) return;
  if (
    level < p.highest ||
    (p.farmItemsPaidThrough !== undefined && level <= p.farmItemsPaidThrough)
  )
    return false;
  if (p.farmItemsPaidThrough !== undefined) return true;
}
// The visit ends independently of the Merchant's saved offer list.
export function confirmedOffer(trader: string, id: string, p?: Progress) {
  return trader !== "Merchant" && !!p?.offers?.[trader]?.includes(id);
}
export function offerStatus(trader: string, id: string, p?: Progress) {
  const list = p?.offers?.[trader];
  if (trader === "Merchant")
    return list?.includes(id)
      ? "Saved offer · Check whether the Merchant is in town"
      : undefined;
  if (list)
    return confirmedOffer(trader, id, p)
      ? "In stock in your save"
      : "Out of stock in your save";
}
export function farmGuidance(id: string, stock?: Stock) {
  if (!hasFarmGuidance(id)) return;
  if (rewardBlock(id, stock)) return { note: rewardBlock(id, stock) };
  const p = stock?.progress;
  if (id === "KeyToCrypt") {
    if (raidOpen(p, "Crypt"))
      return { note: "The Crypt is open. The key can no longer drop." };
    if (stock?.counts[id])
      return {
        note: "You have the key. Use it in your inventory to open the Crypt.",
      };
  }
  const first = farmsFor(id)[0];
  const page = get("Farms", first.farm.mapKey);
  if (id === "SkillbookGreatHeal" && p && p.frontier < first.level)
    return {
      note: "Non-boss enemies can drop Great Heal. Farm levels 36–39 add a separate chance once you reach them.",
      step: {
        label: "Non-boss drops · Global rewards",
        page: get("Loot", "0"),
      },
    };
  return {
    note:
      id === "KeyToCrypt"
        ? "Defeat enemies on farm levels 3 or 4. Finding the key completes the quest."
        : "Farm levels 36–39 give a separate chance to find Great Heal on top of the rare global drop from non-boss enemies.",
    step: goalStep(
      (p && p.frontier < first.level ? "Reach farm" : "Farm") +
        " level " +
        first.level +
        " ·",
      page,
    ),
  };
}
function traderPage(trader: string, id: string) {
  const page = get("Traders", trader);
  return trader === "ScholarsTower" && offers.has(id)
    ? {
        ...page,
        path: page.path + "?book=" + encodeURIComponent(id) + "#raider-books",
      }
    : page;
}
export function productSources(id: string, stock?: Stock) {
  const p = stock?.progress;
  const quests = questsFor(id).map((q) => {
    const choices = q.pick?.includes(id) ? q.pick.length : 0;
    const state = p?.quests?.[q.id];
    return { id: q.id, choices, state };
  });
  const farms = farmsFor(id).map(({ farm, level, loot }) => {
    const first = farm.rewardItem === id;
    const eligible = first ? farmReward(level, p) : undefined;
    const access = p && farmAccess(p, level);
    return {
      farm,
      level,
      first,
      eligible,
      access,
      rolls: loot.filter((l) => l.id === id),
    };
  });
  const traders = tradersFor(id).map((t) => {
    const tower = t.id === "ScholarsTower";
    const building = tower || t.id === "Market";
    const unlocked = building ? construction(t.id, stock).unlocked : undefined;
    const status = unlocked === false ? undefined : offerStatus(t.id, id, p);
    const offer = tower ? offers.get(id) : undefined;
    const shipment = t.id === "Market" ? marketOffers(id) : [];
    const tier = p && tower ? progressionTier(p) : undefined;
    const current =
      shipment.length && p ? rewardProgress(p).current : undefined;
    const eligible =
      current !== undefined
        ? shipment.some((r) => r.level === current)
        : tier
          ? offer?.tiers.includes(tier)
          : undefined;
    const condition =
      unlocked === false ||
      ((tower || shipment.length > 0) && unlocked === undefined)
        ? "Unlock at raider level " + buildingLevels[t.id] + "."
        : current !== undefined
          ? eligible
            ? "Can appear in shipments at your current reward tier."
            : "No new shipments of this item at your current reward tier (" +
              current +
              ")."
          : tier && offer?.tiers.length !== tiers.length
            ? eligible
              ? "Can appear at your current tier (" + tier + ")."
              : "New copies can appear at " +
                offer!.condition.toLowerCase() +
                ". Your current tier is " +
                tier +
                "."
            : undefined;
    return {
      id: t.id,
      shipment,
      page: traderPage(t.id, id),
      status,
      condition,
      unlocked,
      eligible,
      range:
        tier && unlocked !== false && !eligible ? undefined : offer?.condition,
    };
  });
  const readyChoices = quests.filter(
    (q) => q.choices && q.state === "Ready to claim",
  );
  return { quests, readyChoices, farms, traders };
}

export function armorReward(p?: Progress) {
  const n = p?.armorKillsLeft;
  return n
    ? "Defeat " +
        n +
        " more " +
        (n === 1 ? "enemy" : "enemies") +
        " for the new game reward"
    : "New game reward · 20 kills";
}
export function towerBook(id: string, stock?: Stock) {
  const readers = data.mercBooks.filter((b) => b.id === id);
  const owner = readers.length === 1 ? readers[0].owner : undefined;
  const unlocked = construction("ScholarsTower", stock).unlocked;
  const available =
    unlocked !== false && confirmedOffer("ScholarsTower", id, stock?.progress);
  const status =
    unlocked === false
      ? "Unlock at raider level " + buildingLevels.ScholarsTower
      : offerStatus("ScholarsTower", id, stock?.progress);
  const readerStatus =
    owner && stock ? hireState(stock, owner).status : undefined;
  return { owner, unlocked, available, status, readerStatus };
}

export function sourceStep(id: string, stock?: Stock) {
  const guidance = farmGuidance(id, stock);
  if (guidance) return guidance.step;
  const [route] = rewardBlock(id, stock) ? [] : raidSources(id, stock);
  const p = stock?.progress;
  if (id === "LeatherArmor" && p?.armorKillsLeft)
    return goalStep(
      armorReward(p) + " · Try",
      get("Farms", data.farms[0].mapKey),
    );
  if (id === "RecipeSkillbookSacredRite") {
    if (p?.recipes.includes("SkillbookSacredRite"))
      return goalStep(
        "Already learned ·",
        get("Recipes", "SkillbookSacredRite"),
      );
    return goalStep(
      "Learn by extraction ·",
      get("Recipes", "SkillbookSacredRite"),
    );
  }
  if (recipeProducts.has(id)) {
    const recipe = get("Recipes", id);
    if (p?.recipes.includes(id) || id === "EnchantmentLuck")
      return goalStep("Craft", recipe);
    if (stock?.counts["Recipe" + id])
      return goalStep("Learn the recipe for", recipe);
    if (id === "EnchantmentBlessing" || id === "EnchantmentGreaterHealing")
      return goalStep("Non-boss drops ·", get("Loot", "0"));
    return goalStep("Check recipe ·", recipe);
  }
  if (farmScroll(id)) {
    if (stock?.discoveries?.[id]?.discovered)
      return goalStep("Already discovered ·", get("Mechanics", "Wisdom"));
    if (
      p &&
      !construction(templeId, stock).unlocked &&
      !p.cleared.includes("GardensOfEternity")
    )
      return goalStep(
        "Unlock soft resets · Clear",
        get("Raids", "GardensOfEternity"),
      );
    const first = farmsFor(id)[0];
    if (p && p.frontier < first.level && p.offers?.Merchant?.includes(id))
      return goalStep(
        "Check whether the Merchant is in town ·",
        get("Traders", "Merchant"),
      );
    return goalStep(
      (p && p.frontier < first.level ? "Reach farm level " : "Farm level ") +
        first.level +
        " ·",
      get("Farms", first.farm.mapKey),
    );
  }
  if (books.has(id)) {
    const { owner, unlocked, available, readerStatus } = towerBook(id, stock);
    const tower = get("Traders", "ScholarsTower");
    if (available) return goalStep("In stock at", tower);
    if (!bonusReaders.has(id)) {
      if (owner && readerStatus === "Locked")
        return goalStep("Unlock", get("Mercenaries", owner));
      if (unlocked === false)
        return goalStep("Unlock", get("Buildings", "ScholarsTower"));
      if (owner)
        return goalStep(
          readerStatus === "Hired"
            ? "After the contract ends ·"
            : readerStatus === "On adventure"
              ? "Already on an adventure ·"
              : "Adventure with",
          get("Mercenaries", owner),
        );
      return goalStep("Adventure rewards ·", tower);
    }
  }
  const reader = bonusReaders.get(id);
  if (reader && stock && !stock.mercs.includes(reader))
    return goalStep("Unlock for raid drops ·", get("Mercenaries", reader));
  const drops = bonusFor(id);
  const available = drops.find((b) => raidOpen(p, b.raid));
  if (available || (!route && drops.length)) {
    const b = available ?? drops[0];
    const required = p && accessStep(b.raid, stock);
    if (required)
      return {
        ...required,
        label: get("Raids", b.raid).name + " bonus drop · " + required.label,
        source: get("Raids", b.raid).name,
        prerequisite: required.label,
      };
    return goalStep("Bonus drop from", enemy(b.raid, b.type));
  }
  const tiered = hasTierReward(id);
  // An existing offer remains purchasable after the tier or drop limit changes.
  if (
    tiered &&
    confirmedOffer("Market", id, p) &&
    marketOffers(id).length &&
    construction("Market", stock).unlocked !== false
  )
    return goalStep("In stock at", get("Traders", "Market"));
  if (tiered && rewardBlock(id, stock)) return;
  if (p && hasSavedSource(id)) {
    const { quests, readyChoices, farms, traders } = productSources(id, stock);
    const [ready] = readyChoices;
    if (ready) return goalStep("Choose one book ·", get("Quests", ready.id));
    const sale = traders.find(
      (t) => confirmedOffer(t.id, id, p) && t.unlocked !== false,
    );
    if (sale) return goalStep("In stock at", sale.page);
    const first = farms.find((f) => f.eligible && f.level === p.frontier);
    if (first) return goalStep("Clear", get("Farms", first.farm.mapKey));
    if (shopMaterials.has(id)) {
      const shop = construction("CraftersShop", stock);
      if (shop.built === false)
        return goalStep(
          shop.unlocked ? "Build" : "Unlock",
          get("Buildings", "CraftersShop"),
        );
    }
    if (!route || route.open === false) {
      const quest = quests.find((q) => q.choices && q.state === "Active");
      if (quest) return goalStep("Finish quest ·", get("Quests", quest.id));
      const farm = farms.find((f) => !f.first && f.level <= p.frontier);
      if (farm) return goalStep("Can drop in", get("Farms", farm.farm.mapKey));
      if (tiered) {
        const { current, progression } = rewardProgress(p);
        const levels = rewardsFor(id)
          .map((b) => b.level)
          .filter(Boolean);
        if (current && levels.includes(current))
          return goalStep("Any kill can give", get("Loot", String(current)));
        const previous = levels.find((level) => level < progression);
        if (previous)
          return goalStep("Revisit bosses for", get("Loot", String(previous)));
        const raid =
          levels.includes(progression) &&
          current !== undefined &&
          rewardRaids(progression).find((r) => p.unlocked.includes(r.id));
        if (raid) return goalStep("Defeat a boss in", get("Raids", raid.id));
      }
      const shop = traders.find(
        (t) => !t.shipment.length && t.unlocked && t.eligible !== false,
      );
      if (shop) return goalStep("Check restocks at", shop.page);
    }
  }
  if ((!route || route.open === false) && adventureHides.has(id))
    return goalStep("Possible reward from", get("Mechanics", "Adventures"));
  if (!route && tiered) {
    const first = rewardsFor(id)
      .filter((r) => r.level > 0)
      .sort((a, b) => a.level - b.level)[0];
    return goalStep("Check requirements for", get("Loot", String(first.level)));
  }
  if (!route) return;
  if (route.open === false && route.step) {
    return {
      ...route.step,
      prerequisite: route.step.label,
      source: route.area.name,
      label: mixedSource(id)
        ? route.area.name + " drop · " + route.step.label
        : route.step.label,
    };
  }
  return goalStep("Can drop from", route.drops[0].boss);
}
