import { construction } from "./buildingRequirements.ts";
import { type Page } from "./index.ts";
import { useSite } from "./ui";
import { hireLabel } from "./hiring.ts";
import { data } from "./rules.ts";
import { guildCost } from "./guild.ts";
import { raidAccess, farmAccess } from "./save-progress.ts";
import { recipeStatus } from "./crafting.ts";

export function statusFor(
  { section, id, name }: Page,
  stock: ReturnType<typeof useSite>["stock"],
  quantity = 1,
) {
  if (!stock) return;
  if (section === "Mercenaries") return hireLabel(stock, id);
  if (section === "Raider Upgrades")
    return stock.ai.includes(id) ? "Unlocked" : "Locked";
  const snapshot = stock.progress;
  if (!snapshot) return;
  switch (section) {
    case "Guild": {
      const level = snapshot.guild?.[id];
      if (level === undefined) return;
      const g = data.guild.find((g) => g.key === id)!;
      if (level === g.levels) return "Level " + level + " · Max";
      return (
        "Level " +
        level +
        (guildCost(g, level, level + 1, stock).every((v) => v.missing === 0)
          ? " · Next level affordable"
          : "")
      );
    }
    case "Quests":
      return snapshot.quests?.[id];
    case "Raids":
      return raidAccess(snapshot, id);
    case "Farms":
      return farmAccess(
        snapshot,
        data.farms.findIndex((f) => f.mapKey === id) + 1,
      );
    case "Buildings":
      if (snapshot.placed?.includes(name)) return "Built";
      return construction(id, stock).unlocked ? "Unlocked" : undefined;
    case "Recipes":
      return recipeStatus(id, stock, quantity).join(" · ");
  }
}
export function SaveStatus({ page }: { page: Page }) {
  const { stock } = useSite();
  const status = statusFor(page, stock);
  if (!status) return null;
  return (
    <small className="saveStatus">
      {status === "Halloween event"
        ? "Halloween event · Toggle at the Graveyard"
        : "Imported save · " + status}
    </small>
  );
}
