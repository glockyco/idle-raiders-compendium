import { upgradeBudget } from "./raiderUpgrades.ts";
import { ritualUnavailable } from "./crafting.ts";
import { encounterRoute } from "./encounterRoute.ts";
import { raidOpen } from "./save-progress.ts";
import { ownedCopies } from "./inventory.ts";
import { hasSavedSource, sourceStep } from "./productSources.ts";
import { accessStep, goalStep as step } from "./raidSources.ts";
import { recipeNeeds, sacredRite } from "./crafting.ts";
import {
  construction,
  buildingRaids,
  buildingLevels,
  templeId,
  templeBudget,
} from "./buildingRequirements.ts";
import { finding } from "./acquisition.ts";
import { directPlans, resetCost, recruitment, grants } from "./progression.ts";
import {
  product,
  sources,
  holy,
  cleaver,
  paths,
  get,
  brian,
  type Page,
} from "./index.ts";
import {
  items,
  raiderLabel,
  data,
  fmt,
  sets,
  setProgress,
  type Stock,
  type Party,
} from "./rules.ts";
import { draftCopies } from "./upgradeBooks.ts";

export function canPreviewGoal(
  page: Page,
  p: Party,
  stock?: Stock,
  quantity = 1,
) {
  if (!stock || !["Equipment", "Skills"].includes(page.section)) return false;
  const id = page.id;
  return (
    draftCopies(p, stock, id) >= quantity &&
    p.roster.some((a) => items[id]?.allowed.includes(a.role)) &&
    !p.roster.some((a) => a.gear.includes(id) || a.skills.includes(id))
  );
}
export const brianPath = get("Mercenaries", brian).path;
const actions: Record<string, string> = {
  Raids: "Unlock",
  Mercenaries: "Recruit",
  Equipment: "Find",
  Skills: "Find",
  Sets: "Collect",
  Buildings: "Build",
  Enemies: "Prepare for",
  Guild: "Upgrade",
  "Raider Upgrades": "Unlock",
  Items: "Find",
  Recipes: "Craft",
  Quests: "Complete",
  "Mercenary books": "Find",
};
export function goalLabel(page: Page) {
  if (page.section === "Mechanics")
    return (
      {
        Reset: "Plan a soft reset",
        WAIR: "Plan WAIR costs",
        Wisdom: "Plan Ancient Wisdom upgrades",
      } as Record<string, string>
    )[page.id];
  if (finding(page.id)) return undefined;
  const verb = actions[page.section];
  return verb
    ? verb + " " + page.name + (page.context ? " · " + page.context : "")
    : undefined;
}
// Persist a known local route only. Resolve old Brian goals on read.
export function readGoal(raw: string | null) {
  const page = paths.get(raw === brian ? brianPath : (raw ?? ""));
  return page && goalLabel(page) ? page : undefined;
}
export function goalProgress(
  page: Page,
  p: Party,
  stock?: Stock,
  quantity = 1,
) {
  if (quantity > 1 && page.section !== "Recipes" && stock) {
    const owned = ownedCopies(stock, page.id);
    return (
      fmt(owned) +
      " of " +
      fmt(quantity) +
      " owned · " +
      (owned >= quantity
        ? "Target reached"
        : fmt(quantity - owned) + " more needed")
    );
  }
  if (page.id === "KeyToCrypt" && stock) {
    if (raidOpen(stock.progress, "Crypt")) return "Crypt already unlocked";
    if (stock.counts[page.id])
      return "Use the key in your inventory to open the Crypt";
  }
  if (page.section === "Mechanics" && page.id === "Reset" && stock) {
    const { built, unlocked, buildCost } = templeBudget(stock);
    if (built === undefined) return "Check whether your Temple is built.";
    if (!built && !unlocked) return "Temple locked in your save";
    const n = stock.pendingArtifacts;
    if (n === undefined) return "Check your unclaimed Artifacts.";
    const missing = buildCost + resetCost(n) - stock.gold;
    if (!n) return "Earn at least one Ancient Artifact.";
    if (missing > 0)
      return (
        fmt(missing) +
        (built ? " more gold needed" : " more gold for the Temple and reset")
      );
    if (built)
      return fmt(n) + " Wisdom available · Check the cooldown in game.";
  }
  if (page.section === "Buildings" && stock?.progress) {
    const { built, unlocked, structure } = construction(page.id, stock);
    const level = buildingLevels[page.id];
    if (
      !unlocked &&
      level &&
      stock.progress.raiderLevel !== undefined &&
      stock.progress.raiderLevel < level
    )
      return "Reach raider level " + level;
    if (!built && unlocked && structure?.cost && built === false)
      return "Build for " + fmt(structure.cost) + " gold";
  }
  if (page.section === "Items" && stock?.discoveries?.[page.id]?.discovered)
    return "Already discovered in your save";
  if (
    page.id === "RecipeSkillbookSacredRite" &&
    stock?.progress?.recipes.includes(sacredRite)
  )
    return "Already learned in your save";
  if (page.section === "Recipes") {
    if (ritualUnavailable(page.id, stock))
      return "No confirmed source for the Ritual recipe";
    const { known, held, left, missing } = recipeNeeds(
      data.recipes.find((r) => r.id === page.id)!,
      stock,
      quantity,
    );
    if (!known && !held && left !== undefined)
      return left === 0
        ? "Extract another item or reload in game to relearn the recipe."
        : fmt(left) +
            " more " +
            (left === 1 ? "item" : "items") +
            " to extract";
    const currency = missing.find(
      (v) => v.item === "Gold" || v.item === "Wisdom",
    );
    if (currency)
      return (
        fmt(currency.missing!) +
        " more " +
        (currency.item === "Gold" ? "gold" : "Wisdom") +
        " needed"
      );
  }
  if (page.section === "Mercenary books") {
    const owner = p.mercs.find((id) => p.kits?.[id]?.books.includes(page.id));
    if (owner)
      return (
        "Equipped in draft · " +
        get("Mercenaries", owner).name +
        (stock && !stock.counts[page.id] ? " · None in imported save" : "")
      );
  }
  if (page.section === "Sets") {
    const s = sets[page.id],
      progress = setProgress(p, s, stock);
    return (
      progress.equipped +
      " of " +
      s.ids.length +
      " equipped" +
      (progress.owned == null ? "" : " · " + progress.owned + " owned")
    );
  }
  if (page.section === "Raider Upgrades") {
    const { cost, status, unlocked } = upgradeBudget(page.id, stock);
    return [
      p.ai.includes(page.id) ? "Active in draft" : null,
      unlocked ? status : fmt(cost) + " Ancient Artifacts",
      !unlocked && status,
    ]
      .filter(Boolean)
      .join(" · ");
  }
  if (["Equipment", "Skills"].includes(page.section)) {
    const wearers = p.roster.flatMap((a, i) =>
      a.gear.includes(page.id) || a.skills.includes(page.id) ? [i] : [],
    );
    const count = wearers.length;
    if (stock?.reserved.includes(page.id) && !stock.counts[page.id])
      return (
        (count ? "Equipped in draft · " : "") + "On God’s Finger in your save"
      );
    if (count && stock && !stock.counts[page.id] && !grants[page.id])
      return "Equipped in draft · None in imported save";
    if (count)
      return (
        "Equipped in draft · " +
        (count === 1 ? raiderLabel(p, wearers[0]) : count + " raiders")
      );
  }
  if (
    stock &&
    ["Equipment", "Skills", "Items", "Mercenary books"].includes(page.section)
  )
    return ownedCopies(stock, page.id) + " owned in imported save";
}

type NextStep = {
  href?: string;
  label: string;
  page: Page;
  prerequisite?: string;
  source?: string;
};
function buildingStep(id: string, stock?: Stock) {
  const { built, unlocked, raid, structure } = construction(id, stock);
  if (built || unlocked) return;
  if (raid) {
    if (stock?.progress?.cleared.includes(raid)) return;
    return (
      (unlocked === false ? accessStep(raid, stock) : undefined) ??
      step(
        unlocked === undefined ? "Requires a clear of" : "Clear",
        get("Raids", raid),
      )
    );
  }
  if (structure && !directPlans.has(structure.id)) {
    const plan = product(structure.id);
    if (plan) return step(stock?.counts[plan.id] ? "Use" : "Find", plan);
  }
}
export function templeStep(stock?: Stock) {
  const { built, unlocked } = templeBudget(stock);
  if (built) return;
  if (!stock?.progress) {
    const raid = get("Raids", buildingRaids[templeId]);
    return { ...step("Clear", raid), href: raid.path + "#progression" };
  }
  if (!unlocked) {
    const action = buildingStep(templeId, stock);
    if (action) return action;
  }
  return step(built === false ? "Build" : "Check", get("Buildings", templeId));
}
export function nextStep(
  goal: Page,
  p: Party,
  stock?: Stock,
  quantity = 1,
): NextStep | undefined {
  const { id, section } = goal;
  if (section === "Raider Upgrades") {
    const { unlocked, short } = upgradeBudget(id, stock);
    if (unlocked) return;
    if (!stock?.progress) return step("Unlock at", get("Buildings", templeId));
    const action = templeStep(stock);
    if (action && action.page.id !== templeId) {
      const raid = get("Raids", buildingRaids[templeId]);
      return {
        ...action,
        label:
          "To unlock the Temple, clear " +
          raid.name +
          ". Next step · " +
          action.label,
      };
    }
    return (
      action ??
      (short
        ? step("Check", get("Mechanics", "Reset"))
        : step("Unlock at", get("Buildings", templeId)))
    );
  }
  if (section === "Buildings") return buildingStep(id, stock);
  if (section === "Mechanics" && id === "Reset") return templeStep(stock);
  if (section === "Recipes") {
    if (ritualUnavailable(id, stock))
      return step("Same effect ·", get("Recipes", "EnchantmentBlessing"));
    const { known, held, scroll, left, missing } = recipeNeeds(
      data.recipes.find((r) => r.id === id)!,
      stock,
      quantity,
    );
    const shop = get("Buildings", "CraftersShop");
    if (!known && held) return step("Use", product(scroll));
    if (stock?.progress?.placed && !stock.progress.placed.includes(shop.name))
      return step(
        stock.progress.buildings.includes(shop.name) ? "Build" : "Unlock",
        shop,
      );
    if (!known) {
      if (id === sacredRite)
        return step(left === 0 ? "Relearn at" : "Extract items at", shop);
      if (!finding(scroll) && product(scroll))
        return step("Find", product(scroll));
      return;
    }
    const material = missing.find(
      (r) => product(r.item) && r.item !== "Wisdom" && r.item !== "Gold",
    );
    if (material)
      return step(
        "Find " + fmt(material.missing!) + " ×",
        product(material.item),
      );
    if (missing.some((r) => r.item === "Wisdom"))
      return step("Check", get("Mechanics", "Reset"));
    if (!missing.length) return step(stock ? "Craft at" : "Check", shop);
    return;
  }
  if (section === "Raids") return accessStep(id, stock);
  if (section === "Enemies") {
    const route = encounterRoute(id);
    if (route)
      return (
        (stock?.progress && accessStep(route.map.id, stock)) ?? {
          ...step("View map ·", route.map),
          href: route.mapUrl,
        }
      );
  }
  if (section === "Mercenaries") {
    if (stock?.mercs.includes(id)) return;
    const rule = recruitment[id];
    if (!rule) return;
    if (rule.raid)
      return (
        (stock?.progress && accessStep(rule.raid, stock)) ??
        step(rule.action, get("Raids", rule.raid))
      );
    if (rule.topic)
      return { label: rule.action, page: get("Mechanics", rule.topic) };
    if (rule.item) {
      const count = stock?.counts[rule.item] ?? 0;
      if (id === brian && !count) {
        const state = stock?.progress?.quests?.[holy];
        if (state === "Active" && !stock?.counts[cleaver])
          return step("Find", product(cleaver));
        if (state === "Active") {
          const route = encounterRoute("TombOfThePharao-pharao")!;
          return (
            accessStep(route.map.id, stock) ??
            step("Check the loadout for", route.guide)
          );
        }
        if (!state || state === "Hidden" || state === "Unavailable")
          return step("Check prophecy ·", get("Quests", holy));
      }
      if (rule.quantity && count < rule.quantity)
        return step(
          "Collect " + (rule.quantity - count) + (count ? " more" : "") + " ×",
          product(rule.item),
        );
      return step(count ? "Use" : "Find", product(rule.item));
    }
  }
  if (section === "Sets" && stock) {
    const missing = sets[id].ids.find((k) => !ownedCopies(stock, k));
    if (missing) return step("Missing piece ·", product(missing));
    const reserved = sets[id].ids.find(
      (k) => !stock.counts[k] && stock.reserved.includes(k),
    );
    if (reserved) return step("On God’s Finger ·", product(reserved));
  }
  const collection = section === "Items" && id === recruitment.Ninja.item;
  if (collection && stock?.mercs.includes("Ninja")) return;
  if (
    (section === "Mercenary books" ||
      section === "Equipment" ||
      section === "Skills" ||
      (section === "Items" &&
        ((sources.get(id)?.length ?? 0) > 1 || hasSavedSource(id)))) &&
    (stock ? ownedCopies(stock, id) : 0) <
      (collection ? recruitment.Ninja.quantity! : quantity) &&
    (stock ||
      quantity > 1 ||
      !p.roster.some((r) => r.gear.includes(id) || r.skills.includes(id)))
  ) {
    const upgrade = grants[id];
    if (upgrade)
      return p.ai.includes(upgrade)
        ? undefined
        : step("Activate", get("Raider Upgrades", upgrade));
    return sourceStep(id, stock);
  }
}
