import { data, type Stock } from "./rules.ts";
export type Recipe = (typeof data.recipes)[number];
export const batchLimit = (recipe: Recipe) => (recipe.once ? 1 : 999999);
export function craftBudget(
  recipe: Recipe,
  quantity: number,
  stock?: Pick<Stock, "counts" | "gold" | "wisdom">,
) {
  if (
    !Number.isInteger(quantity) ||
    quantity < 1 ||
    quantity > batchLimit(recipe)
  )
    throw Error("Invalid crafting quantity");
  const prices = [
    { item: "Gold", count: recipe.gold },
    { item: "Wisdom", count: recipe.artifacts },
    ...recipe.items,
  ].filter((v) => v.count > 0);
  const rows = prices.map(({ item, count }) => {
    const available = stock
      ? item === "Gold"
        ? stock.gold
        : item === "Wisdom"
          ? stock.wisdom
          : (stock.counts[item] ?? 0)
      : undefined;
    const total = count * quantity;
    return {
      item,
      total,
      available,
      missing: available == null ? undefined : Math.max(0, total - available),
      limit: available == null ? undefined : Math.floor(available / count),
    };
  });
  const maximum = stock
    ? Math.min(batchLimit(recipe), ...rows.map((r) => r.limit!))
    : undefined;
  return { rows, maximum };
}

export function ritualUnavailable(id: string, stock?: Stock) {
  return (
    id === "EnchantmentRitual" &&
    !stock?.progress?.recipes.includes(id) &&
    !stock?.counts.RecipeEnchantmentRitual
  );
}

export function recipeStatus(id: string, stock?: Stock, quantity = 1) {
  if (!stock?.progress) return [];
  if (!stock.progress.recipes.includes(id)) return ["Recipe unknown"];
  const { maximum } = craftBudget(
    data.recipes.find((r) => r.id === id)!,
    quantity,
    stock,
  );
  return ["Recipe known", maximum ? "Affordable" : "Short on resources"];
}

export const sacredRite = "SkillbookSacredRite";
export const extractionThreshold = 100;
export function extractionsLeft(stock?: Stock) {
  const count = stock?.progress?.extracted;
  return count === undefined
    ? undefined
    : Math.max(0, extractionThreshold - count);
}
export function recipeNeeds(recipe: Recipe, stock?: Stock, quantity = 1) {
  const scroll = "Recipe" + recipe.id;
  const known =
    recipe.id === "EnchantmentLuck" ||
    stock?.progress?.recipes.includes(recipe.id);
  const held = !!stock?.counts[scroll];
  const left = recipe.id === sacredRite ? extractionsLeft(stock) : undefined;
  const costs = known && stock ? craftBudget(recipe, quantity, stock).rows : [];
  const missing = costs.filter((r) => r.missing);
  return { known, held, scroll, left, missing };
}
