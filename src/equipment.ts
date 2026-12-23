import { triggerTerms, selectedTrigger } from "./triggers.ts";
import { cardTier } from "./gearTier.ts";
import { data, items, pretty, value, type Item } from "./rules.ts";
export const statName = (key: string) =>
  ({
    SELF_HEAL: "Self-healing received",
    MAX_HP: "Max HP",
    ALL_DEFENSE_MODIFIER: "Damage taken",
    DAMAGE: "Damage",
    RECEIVE_HEALING_MODIFIER: "Healing received",
    HEALING_MODIFIER: "Healing done",
    COOLDOWN_MODIFIER: "Cooldown",
    MIN_ENERGY: "Minimum energy",
  })[key] ?? pretty(key.toLowerCase());

export const lowerBetter = (key: string) =>
  key === "ALL_DEFENSE_MODIFIER" || key === "COOLDOWN_MODIFIER";
export const gearKeys = [
  ...new Set(Object.values(items).flatMap((i) => i.mods.map((m) => m[0]))),
].sort((a, b) => statName(a).localeCompare(statName(b)));
export const statAliases: Record<string, string[]> = {
  ATTACK_SPEED: ["combat speed"],
  MAX_HP: ["health", "hit points", "hp"],
  CRITICAL_HIT_CHANCE: ["crit chance"],
  CRITICAL_HIT_DAMAGE_BONUS: ["crit damage", "crit dmg"],
  RECEIVE_HEALING_MODIFIER: ["incoming healing"],
  HEALING_MODIFIER: ["outgoing healing"],
  ALL_DEFENSE_MODIFIER: ["damage reduction", "defense", "defence"],
  COOLDOWN_MODIFIER: ["cdr", "cooldown reduction"],
  MAX_ENERGY: ["max mana", "max rage", "max focus"],
  MIN_ENERGY: [
    "minimum mana",
    "minimum rage",
    "minimum focus",
    "min mana",
    "min rage",
    "min focus",
    "starting energy",
    "starting mana",
    "starting rage",
    "starting focus",
  ],
  ENERGY_REGENERATION: ["mana regen", "rage regen", "focus regen"],
};
export function statTerms(i: Item) {
  return [
    triggerTerms(i),
    ...i.mods.map(
      ([k]) => statName(k) + " " + (statAliases[k]?.join(" ") ?? ""),
    ),
  ]
    .join(" ")
    .trim()
    .toLowerCase();
}
export const rarities = [
  "Artifact",
  "Rare",
  "Uncommon",
  "Normal",
  "Unrated",
] as const;
export function gearRarity(id: string) {
  return items[id].rarity?.toLowerCase() || "unrated";
}

export const gearTiers = new Map<string, number>();
for (const [id, item] of Object.entries(items)) {
  if (item.kind !== "Equipment") continue;
  for (const row of data.cards[id]) {
    const tier = cardTier(row);
    if (tier !== undefined) gearTiers.set(id, tier);
  }
}
export const tierOptions = [...new Set(gearTiers.values())].sort(
  (a, b) => a - b,
);
export function tierOrder(a: string, b: string) {
  return (
    (gearTiers.get(a) ?? Infinity) - (gearTiers.get(b) ?? Infinity) ||
    items[a].name.localeCompare(items[b].name)
  );
}
export function matchesGear(i: Item, keys: string[]) {
  return keys.every((k) => i.mods.some((m) => m[0] === k));
}
export function gearOrder(a: string, b: string, key: string, rank: number) {
  const score = (id: string) =>
    value(items[id].mods.find((m) => m[0] === key)!, rank);
  return (
    (score(a) - score(b)) * (lowerBetter(key) ? 1 : -1) ||
    items[a].name.localeCompare(items[b].name)
  );
}

export function selectedStats(query: string) {
  const keys = new URLSearchParams(query).getAll("stat");
  return [...new Set(keys.filter((k) => gearKeys.includes(k)))];
}
export function equipmentUrl(keys: string[], trigger = "") {
  const query = new URLSearchParams();
  for (const key of keys) if (gearKeys.includes(key)) query.append("stat", key);
  if (trigger && selectedTrigger(new URLSearchParams({ trigger }).toString()))
    query.set("trigger", trigger);
  return "/equipment/" + (query.size ? "?" + query : "");
}
