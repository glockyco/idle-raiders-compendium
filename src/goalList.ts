import { batchLimit } from "./crafting.ts";
import { data, items } from "./rules.ts";
import { dropRequirement } from "./rewardOdds.ts";
import { grants, pelts } from "./progression.ts";
import { readGoal } from "./goals.ts";
import { sources, type Page } from "./index.ts";

export const listKey = "idle-raiders:goals:v1";
export const legacyKey = "idle-raiders:goal";
export type GoalList = {
  active: Page[];
  done: Page[];
  quantities?: Record<string, number>;
};
const materials = new Set([
  ...data.recipes.flatMap((r) => r.items.map((i) => i.item)),
  ...pelts.map((p) => p.item),
  "Leather",
]);
export function targetLimit(page: Page) {
  if (page.section === "Recipes")
    return batchLimit(data.recipes.find((r) => r.id === page.id)!);
  if (page.section === "Items" && materials.has(page.id)) return 999999;
  if (
    ((page.section === "Equipment" && items[page.id]?.unique === false) ||
      (page.section === "Skills" &&
        sources.has(page.id) &&
        !items[page.id]?.unique)) &&
    !grants[page.id] &&
    !dropRequirement(page.id)
  )
    return 999999;
  return 1;
}
function validated(
  active: Page[],
  done: Page[],
  raw?: Record<string, number>,
): GoalList {
  const quantities: Record<string, number> = {};
  for (const page of [...active, ...done]) {
    const n = raw?.[page.path];
    if (
      n !== undefined &&
      Number.isInteger(n) &&
      n > 1 &&
      n <= targetLimit(page)
    )
      quantities[page.path] = n;
  }
  return Object.keys(quantities).length
    ? { active, done, quantities }
    : { active, done };
}
export type GoalAction =
  | { quantity: number }
  | "add"
  | "first"
  | "finish"
  | "remove";

export function readList(
  raw: string | null,
  legacy: string | null = null,
): GoalList {
  const seen = new Set<string>();
  function resolve(values: unknown) {
    const pages: Page[] = [];
    if (Array.isArray(values))
      for (const value of values) {
        const page = typeof value === "string" && readGoal(value);
        if (page && !seen.has(page.path)) {
          seen.add(page.path);
          pages.push(page);
        }
      }
    return pages;
  }
  let saved;
  try {
    saved = JSON.parse(raw ?? "null");
  } catch {
    /* Invalid local data. */
  }
  const active = resolve(saved?.active);
  const done = resolve(saved?.done);
  return validated(active.concat(resolve([legacy])), done, saved?.quantities);
}
export function writeList({ active, done, quantities }: GoalList) {
  return JSON.stringify({
    quantities,
    active: active.map((p) => p.path),
    done: done.map((p) => p.path),
  });
}
export function changeGoal(
  list: GoalList,
  page: Page,
  action: GoalAction,
): GoalList {
  if (typeof action === "object") {
    const n = action.quantity;
    if (!Number.isInteger(n) || n < 1 || n > targetLimit(page)) return list;
    return validated(
      list.active.includes(page) ? list.active : [...list.active, page],
      list.done.filter((p) => p.path !== page.path),
      { ...list.quantities, [page.path]: n },
    );
  }
  const other = (p: Page) => p.path !== page.path;
  const active = list.active.filter(other),
    done = list.done.filter(other);
  if (action === "add") active.push(page);
  if (action === "first") active.unshift(page);
  if (action === "finish") done.unshift(page);
  return validated(active, done, list.quantities);
}
