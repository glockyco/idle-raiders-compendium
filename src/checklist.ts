import { raidKeys } from "./raidKeys.ts";
import { buildingLevels } from "./buildingRequirements.ts";
import {
  data,
  sets,
  mercs,
  raids,
  setProgress,
  setEquipment,
  type Party,
  type Stock,
} from "./rules.ts";
import { hireLabel, hireState } from "./hiring.ts";
import { recipeStatus } from "./crafting.ts";
import { raidAccess, raidOpen } from "./save-progress.ts";
import { get, product, type Page } from "./index.ts";
import { wisdom, costBetween } from "./wisdom.ts";

export function checklist(p: Party, stock: Stock) {
  const groups = new Map<string, { page: Page; note: string }[]>();
  function add(title: string, page: Page, note: string) {
    const rows = groups.get(title) ?? [];
    rows.push({ page, note });
    groups.set(title, rows);
  }
  const progress = stock.progress;
  if (progress) {
    for (const quest of data.quests)
      if (progress.quests?.[quest.id] === "Ready to claim")
        add("Rewards to claim", get("Quests", quest.id), "Objectives complete");
    for (const [raid, key] of Object.entries(raidKeys)) {
      if (!key || raidOpen(progress, raid) || !stock.counts[key]) continue;
      add(
        "Raid items to use",
        product(key)!,
        "Opens " + get("Raids", raid).name,
      );
    }
    for (const raid of raids)
      if (raidAccess(progress, raid.id) === "Unlocked")
        add(
          "Open raids",
          get("Raids", raid.id),
          "Tier " + raid.tier + " · uncleared this reset",
        );
    for (const [id, level] of Object.entries(buildingLevels)) {
      const page = get("Buildings", id);
      if (
        progress.raiderLevel !== undefined &&
        progress.raiderLevel < level &&
        !progress.buildings.includes(page.name)
      ) {
        const remaining = level - progress.raiderLevel;
        add(
          "Building unlocks",
          page,
          "Raider level " +
            level +
            " · " +
            remaining +
            (remaining === 1 ? " level" : " levels") +
            " to go",
        );
      }
    }
    const gardens = "GardensOfEternity";
    const access = raidAccess(progress, gardens);
    for (const id of ["TempleoftheAncients", "MercenaryGuild"]) {
      const page = get("Buildings", id);
      if (progress.buildings.includes(page.name)) {
        if (id === "MercenaryGuild" && progress.hiring?.guild === false)
          add(
            "Building unlocks",
            page,
            "Unlocked · build it to hire mercenaries",
          );
      } else if (
        access === "Unlocked" &&
        !(id === "MercenaryGuild" && progress.hiring?.guild)
      ) {
        add("Building unlocks", page, "Clear " + get("Raids", gardens).name);
      }
    }
    for (const id of mercs)
      if (["Can hire", "Can rehire"].includes(hireState(stock, id).status))
        add(
          "Available mercenaries",
          get("Mercenaries", id),
          hireLabel(stock, id),
        );
    for (const recipe of data.recipes)
      if (recipeStatus(recipe.id, stock).includes("Affordable"))
        add(
          "Affordable recipes",
          get("Recipes", recipe.id),
          "Recipe known · enough for one",
        );
  }
  for (const [id, d] of Object.entries(stock.discoveries ?? {})) {
    if (!d.discovered || !wisdom[id]) continue;
    const price = costBetween(wisdom[id], d.rank, d.rank + 1);
    if (price !== undefined && price <= stock.wisdom)
      add(
        "Affordable Wisdom ranks",
        product(id),
        "Rank " +
          (d.rank + 1) +
          " · " +
          price.toLocaleString("en-US") +
          " Wisdom",
      );
  }
  const equipped = setEquipment(p);
  for (const [id, set] of Object.entries(sets)) {
    const state = setProgress(p, set, stock);
    if (state.equipped > 0 && state.needed === 1) {
      const spare = set.ids.some(
        (k) => !equipped.has(k) && stock.counts[k] > 0,
      );
      add(
        "One piece from a bonus",
        get("Sets", id),
        state.equipped +
          " of " +
          state.next +
          " equipped · " +
          (spare ? "another piece owned" : "find one more piece"),
      );
    }
  }
  return groups;
}
