import { combatDescriptions, testedEffects } from "./encounterEffects.ts";
import raw from "./enemyGuide.json" with { type: "json" };
import type { Raid, Spawn } from "./rules.ts";
export interface Ability {
  secondPhase?: { amount: number; cooldown: number };
  title: string;
  icon?: string;
  passive: boolean;
  basic: boolean;
  cooldown: number | null;
  first: number | null;
  description: string;
  stats: { label: string; value: string }[];
  damage: { share: number; unit: string; amount: number } | null;
  summons: {
    name: string;
    hp?: number;
    damage?: number;
    abilities: string[];
  }[];
  selectedAtCast?: string;
  zone?: string;
  ticks?: number;
  // Firebomb uses a fractional divisor and stops after the next whole hit.
  divisor?: number;
  drain?: number;
}
export const guide: Record<string, Ability[]> = raw;
function effectDescription(type: string, a: Ability) {
  if (a.title === "Focus on the Weakest")
    return "When the boss lands a hit, it can switch to the party member with the fewest HP left.";
  if (a.title === "Command")
    return "Other enemies already in combat switch to the boss's target.";
  const key = type + "/" + a.title;
  return (
    combatDescriptions[key] ?? testedEffects[key]?.description ?? a.description
  );
}
export function abilityTerms(type: string) {
  return guide[type]
    .flatMap((a) => [
      a.title,
      effectDescription(type, a),
      ...a.summons.flatMap((s) => [s.name, ...s.abilities]),
    ])
    .join(" ");
}
export function encounterAbilities(s: Spawn) {
  return guide[s.type]
    .map((a) => {
      const effect = testedEffects[s.type + "/" + a.title];
      return {
        ...a,
        description: effectDescription(s.type, a),
        // Pumpkin clones scale with their caster and are absent from the guide's wave list.
        summons:
          s.type === "LordPumpkin" && a.title === "Pumpkin Special"
            ? [
                {
                  name: "Raider clone",
                  hp: s.maxHp / 2,
                  damage: s.damage / 10,
                  abilities: ["Basic Melee Attack"],
                },
              ]
            : a.summons,
        stats: effect?.durationOverride
          ? a.stats.map((stat) =>
              stat.label === "Duration"
                ? { ...stat, value: effect.seconds + " seconds" }
                : stat,
            )
          : a.stats,
        amount: a.damage
          ? a.selectedAtCast && a.ticks
            ? s.damage * a.damage.share * a.ticks
            : a.divisor && a.ticks
              ? ((s.damage * a.damage.share) / a.divisor) * a.ticks
              : Math.round(s.damage * a.damage.share)
          : null,
      };
    })
    .sort((a, b) => Number(a.basic) - Number(b.basic));
}

// The game reuses the wood log's runtime type for its replacement.
// Both forms remain in the catalog for loot and stat lookups.
export function encounterLayout(spawns: Spawn[]) {
  const log = spawns.filter((s) => s.type === "raid_woodLog");
  const replacement = log[1];
  return { markers: spawns.filter((s) => s !== replacement), replacement };
}

// These are the only raid pairs with a damage link. Shared encounter groups
// alone do not imply shared damage, including the Icy Caverns witch variant.
const pairs = [
  ["CovensSeat", "blue_witch", "green_witch"],
  ["BanishedWarriors", "banishedOrc1", "banishedOrc2"],
];
export function linkedBoss(raid: string, type: string) {
  for (const [id, a, b] of pairs) {
    if (raid !== id) continue;
    if (type === a) return b;
    if (type === b) return a;
  }
}

// The game rolls each member's table once the whole encounter is dead.
// The linked pairs each have a single table. Never merge unrelated bosses.
export function pairTable(raid: Raid, spawn: Spawn) {
  const partner = linkedBoss(raid.id, spawn.type);
  if (
    !partner ||
    !raid.groups.some((g) => g.includes(partner) && g.includes(spawn.type))
  )
    return;
  const other = raid.spawns.find((s) => s.type === partner);
  if (!other || Boolean(other.loot.length) === Boolean(spawn.loot.length))
    return;
  return spawn.loot.length ? spawn : other;
}
