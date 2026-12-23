import { classes, mercs, data } from "./rules.ts";
import { directory } from "./directories.ts";
import { rarities, tierOptions } from "./equipment.ts";
type Filters = {
  farmFilter: string;
  role: string;
  filter: string;
  rarity: string;
  tier?: string;
  minTier: string;
  maxTier: string;
  enchantment: string;
};
export function catalogUrl(
  section: string,
  state: Partial<Filters>,
  base = directory(section),
) {
  const url = new URL(base, "https://example.invalid");
  const q = url.searchParams;
  if (section === "Farms" && state.farmFilter)
    q.set("reward", state.farmFilter);
  if (state.role)
    q.set(section === "Mercenary books" ? "mercenary" : "class", state.role);
  if (state.filter) q.set("q", state.filter);
  if (state.enchantment) q.set("enchantment", state.enchantment);
  if (section === "Equipment" && state.rarity) q.set("rarity", state.rarity);
  if (
    section === "Equipment" &&
    state.tier === "none" &&
    !state.minTier &&
    !state.maxTier
  )
    q.set("tier", "none");
  if (state.minTier) q.set("minTier", state.minTier);
  if (state.maxTier) q.set("maxTier", state.maxTier);
  return url.pathname + url.search;
}
export function catalogFilters(section: string, search: string): Filters {
  const q = new URLSearchParams(search);
  const role =
    q.get(section === "Mercenary books" ? "mercenary" : "class") ?? "";
  const roles =
    section === "Mercenary books"
      ? mercs
      : section === "Skills" || section === "Equipment"
        ? classes
        : [];
  const tier = (key: string) =>
    section === "Equipment"
      ? (tierOptions.find((n) => String(n) === q.get(key))?.toString() ?? "")
      : "";
  const minTier = tier("minTier"),
    maxTier = tier("maxTier");
  return {
    farmFilter:
      section === "Farms"
        ? (["artifacts", "workers", "first", "drop"].find(
            (v) => v === q.get("reward"),
          ) ?? "")
        : "",
    role: roles.includes(role) ? role : "",
    filter: roles.length ? (q.get("q") ?? "") : "",
    rarity:
      section === "Equipment"
        ? (rarities
            .find((r) => r.toLowerCase() === q.get("rarity"))
            ?.toLowerCase() ?? "")
        : "",
    ...(section === "Equipment" &&
    !minTier &&
    !maxTier &&
    q.get("tier") === "none"
      ? { tier: "none" }
      : {}),
    minTier,
    maxTier: maxTier && Number(maxTier) < Number(minTier) ? minTier : maxTier,
    enchantment:
      section === "Skills"
        ? (data.enchants.find((e) => e.id === q.get("enchantment"))?.id ?? "")
        : "",
  };
}
