import { availabilityLabel } from "./acquisition.ts";
import { itemSummary, bookDescription } from "./ItemSummary.ts";
import { questRewards, rewardTarget } from "./questRewardData.ts";
import { encounterAbilities } from "./enemyGuide.ts";
import { bossTypes } from "./fightOrder.ts";
import { paths, title, questObjective, sources, type Page } from "./index.ts";
import {
  data,
  items,
  raids,
  enemyName,
  skillSummary,
  bookStatValue,
  sets,
} from "./rules.ts";
import { topics } from "./topics.ts";
import { upgradeEffects } from "./raiderUpgrades.ts";

const sections: Record<string, string> = {
  "/": "Find skillbooks and equipment in New Adventures. Explore raid maps, check boss abilities and drop rates, and look up crafting materials and upgrade costs.",
  "/party/":
    "Compare raider stats, equipment, skills and Armory assignments. Share a build without sharing your inventory.",
  "/goals/":
    "Review your goals, plan crafting costs and find shared farming locations.",
  "/library/":
    "Import your New Adventures party, save drafts in this browser and download private backups.",
  "/about/":
    "Check which game version the compendium covers, how mechanics are verified and what happens to imported saves.",
  "/quests/":
    "Find quest objectives and rewards in Idle Raiders: Second Run. Check prerequisites and see when you have to choose between rewards.",
  "/raids/":
    "Browse New Adventures raids by tier. Open a map to locate bosses, check loot and follow the unlock path.",
  "/enemies/":
    "Find raid bosses and guards in Idle Raiders. Check their abilities, damage, loot and locations on raid maps.",
  "/farms/":
    "Explore farm maps by level, find enemy spawns and check map rewards and mine worker locations.",
  "/equipment/":
    "Filter Idle Raiders equipment by class, source or effect. Compare bonuses on up to three items at your chosen WAIR rank.",
  "/loot/":
    "When world drops of each tier drop, which items they are and how likely each one is per kill.",
  "/skills/":
    "Find skillbooks by class and effect. Compare levels, check enchantments and see where books drop.",
  "/mercenary-books/":
    "Find books for each mercenary, compare ranks and check Expertise requirements before equipping them.",
  "/mercenaries/":
    "Learn how to recruit each mercenary. Check Expertise milestones, compatible books and adventure talents.",
  "/sets/":
    "Find equipment sets and check which bonuses activate as you equip more pieces.",
  "/guild/":
    "Compare Mercenary Guild research effects, rank costs and material requirements.",
  "/items/":
    "Look up materials, consumables, building plans and Ancient Wisdom upgrades in New Adventures.",
  "/classes/":
    "Explore the raider classes in New Adventures, their stats, equipment and skills.",
  "/recipes/":
    "Check crafting ingredients and costs for New Adventures recipes. Follow materials to their sources.",
  "/mechanics/":
    "Calculate soft reset and WAIR costs, compare Wisdom upgrades and look up mine workers, adventures and offline rewards.",
  "/traders/":
    "Check what the Market, Merchant and Scholar's Tower sell and how their stock changes.",
  "/buildings/":
    "Look up town buildings, construction costs, building plans and upgrade effects in New Adventures.",
  "/automation/":
    "Compare Raider Upgrades and their Ancient Artifact costs. Check how each setting changes your party's behavior.",
};

function details({ section, id, name }: Page): string {
  switch (section) {
    case "Raids": {
      const raid = raids.find((r) => r.id === id)!;
      return (
        "Tier " +
        raid.tier +
        " map, loot and encounters with " +
        bossTypes(raid).map(enemyName).slice(0, 4).join(", ") +
        "."
      );
    }
    case "Mechanics":
      return topics.find((t) => t.id === id)!.summary;
    case "Quests": {
      const q = data.quests.find((q) => q.id === id)!;
      const { gold, fixed, choice } = questRewards(q);
      return (
        [
          questObjective(q),
          ...fixed.map((id) => rewardTarget(id).name),
          gold && gold.toLocaleString("en-US") + " gold",
          choice.length &&
            "Choose one reward from " + choice.length + " options.",
        ]
          .filter(Boolean)
          .join(" · ") ||
        "Check quest rewards and requirements in New Adventures."
      );
    }
    case "Buildings":
      return (
        data.structures.find((b) => b.name === name)?.description ||
        data.smiths.find((b) => b.id === id)?.description ||
        "Check construction and upgrade costs for this town building."
      );
    case "Guild":
      return data.guild.find((g) => g.key === id)!.desc;
    case "Raider Upgrades":
      return upgradeEffects[id];
    case "Classes":
      return "Browse class skills, equipment and stats in New Adventures.";
    case "Mercenaries":
      return "Check recruitment, Expertise milestones, compatible books and adventures.";
    case "Traders":
      return "Check stock and item sources in Idle Raiders: Second Run.";
    case "Loot":
      return id === "0"
        ? "Items that enemies drop at every loot tier, and how likely each one is per kill."
        : "Items that every enemy drops at this loot tier, and how likely each one is per kill.";
    case "Farms": {
      const level = data.farms.findIndex((f) => f.mapKey === id) + 1;
      const farm = data.farms[level - 1];
      return [
        "Level " + level + " farm map",
        id === "woods2" && "Spiked Slimes event",
        ...farm.monsterTypes.slice(0, 4).map(enemyName),
      ]
        .filter(Boolean)
        .join(" · ");
    }
    case "Sets":
      return (
        "Set bonuses and pieces including " +
        sets[id].ids
          .slice(0, 3)
          .map((i) => items[i].name)
          .join(", ") +
        "."
      );
    case "Recipes": {
      const recipe = data.recipes.find((r) => r.id === id)!;
      return [
        "Crafting recipe",
        ...recipe.items.map(
          (i) =>
            i.count + " × " + (items[i.item] ?? data.resources[i.item]).name,
        ),
        recipe.gold && recipe.gold.toLocaleString("en-US") + " gold",
        recipe.artifacts && recipe.artifacts + " Ancient Artifacts",
      ]
        .filter(Boolean)
        .join(" · ");
    }
    case "Mercenary books": {
      const book = data.mercBooks.find((b) => b.id === id)!;
      return [
        book.first && "Expertise " + book.first,
        bookDescription(id) || "Check compatible mercenaries and book effects.",
      ]
        .filter(Boolean)
        .join(" · ");
    }
    case "Items":
    case "Skills":
    case "Equipment": {
      const item = items[id];
      const drop = sources.get(id)?.[0];
      const effect =
        section === "Skills"
          ? skillSummary(item)
          : section === "Items"
            ? itemSummary(id)
            : data.cards[id]
                ?.filter((r) => r.part === "stat")
                .map((r) => bookStatValue(r.text))
                .join(" · ") || item?.description;
      return (
        [
          availabilityLabel(id),
          item?.allowed.join(", "),
          drop && "Drops from " + drop.boss.name + " in " + drop.area.name,
          effect !== name && effect,
        ]
          .filter(Boolean)
          .join(" · ") || "Item details and known sources in New Adventures."
      );
    }
    default:
      throw Error("Missing search description for " + section);
  }
}

export function metadata(path: string) {
  const page = paths.get(path);
  const label = [title(path), page?.context].filter(Boolean).join(" · ");
  let name = page ? label + " · " + page.section : label;
  let text = sections[path];
  if (page?.section === "Enemies") {
    const area = raids.find((r) => page.id.startsWith(r.id + "-"))!;
    const spawn = area.spawns.find((s) => area.id + "-" + s.type === page.id)!;
    name = label + (page.context ? "" : " · " + area.name);
    const moves = encounterAbilities(spawn)
      .slice(0, 3)
      .map((a) => a.title);
    text =
      [
        name + " (Tier " + area.tier + ")",
        moves.join(", "),
        "Check ability timing, damage and drops",
      ]
        .filter(Boolean)
        .join(". ") + ".";
  } else if (page) text = label + " · " + details(page);
  const summary = text
    .replace(/[‘’]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/\s+/g, " ")
    .trim();
  return {
    title:
      path === "/"
        ? "Idle Raiders: Second Run Wiki | New Adventures Compendium"
        : name + " · Idle Raiders",
    description:
      summary.length > 170
        ? summary.slice(0, 167).replace(/\s+\S*$/, "") + "…"
        : summary,
  };
}
export function indexable(route: string) {
  return route !== "/library/" && route !== "/goals/";
}
