import { fmt, value, type Item } from "./rules.ts";
type Trigger = NonNullable<Item["procs"]>[number];
export const categories: Record<string, string> = {
  buffFamily: "Party buff",
  selfBuff: "Personal buff",
  healRandomRaider: "Healing",
  resetRandomCooldown: "Cooldown reset",
  killVictim: "Instant kill",
  extraDamage: "Extra damage",
  summonMinion: "Summon",
  effectOnVictim: "Visual effect",
};
export const selectedTrigger = (query: string) => {
  const v = new URLSearchParams(query).get("trigger");
  return v && (v === "any" || Object.hasOwn(categories, v)) ? v : "";
};
export const hasTrigger = (item: Item, key: string) =>
  !key || !!item.procs?.some((e) => key === "any" || e.kind === key);
const percent = (n: number) => fmt(100 * n) + "%";
function describe(e: Trigger, rank: number) {
  switch (e.kind) {
    case "killVictim":
      return "Instantly kills the target. Bosses are immune.";
    case "effectOnVictim":
      return "Fire sparks appear on the target. This effect deals no damage.";
    case "summonMinion":
      return (
        "Summons a fire elemental with 10 damage for " +
        e.duration +
        " seconds."
      );
    case "extraDamage":
      return "Deals 100 extra damage to the target.";
    case "resetRandomCooldown":
      return "Resets the cooldown of a random active ability.";
    case "healRandomRaider":
      return (
        "Heals a random living raider for " +
        percent(e.ratio!) +
        " of the triggering amount."
      );
    case "selfBuff":
      return (
        "The wearer gains " +
        fmt(value(["DAMAGE", e.value!, "ADD"], rank)) +
        " damage for " +
        e.duration +
        " seconds at WAIR " +
        fmt(rank) +
        "."
      );
    case "buffFamily": {
      const n = e.value!;
      const text: Record<string, string> = {
        attackSpeed: "attack " + percent(n) + " faster",
        cooldownModifier: "have " + percent(-n) + " shorter skill cooldowns",
        energyRegenerationModifier:
          "regenerate " + fmt(n) + " extra energy per tick",
        allDamageModifier: "deal " + percent(n) + " more damage",
        critChance:
          "gain " + fmt(n * 100) + " percentage points of critical hit chance",
      };
      return (
        "All raiders " + text[e.attribute!] + " for " + e.duration + " seconds."
      );
    }
    default:
      return "Unknown effect";
  }
}
export function triggerDescription(e: Trigger, rank: number) {
  const chance =
    e.probability === 1 ? "Always" : percent(e.probability) + " chance";
  return chance + " · " + describe(e, rank);
}
export function triggerTerms(i: Item) {
  return (
    i.procs
      ?.map((e) => [categories[e.kind], e.buff, describe(e, 0)].join(" "))
      .join(" ") ?? ""
  );
}
