import { gearKeys, statName } from "./equipment.ts";
import { items, sets, setBonuses, type Upgrade } from "./rules.ts";

export const statKeys = [...gearKeys, "MOVEMENT_SPEED"].sort((a, b) =>
  statName(a).localeCompare(statName(b), "en"),
);
export function statUrl(key: string) {
  return "/mechanics/Stats/?stat=" + encodeURIComponent(key);
}
export const statNotes: Record<string, string> = {
  MAX_HP:
    "Each Inn rank adds 2% of level-based HP. The Warrior Tent then adds 50 HP per rank to Warriors.",
  DAMAGE:
    "The Weapon Smith adds 2% of level-based damage per rank. The Archer Tent adds 2 damage per rank to Archers.",
  ALL_DEFENSE_MODIFIER:
    "A multiplier of ×0.9 means you take 90% of the damage. Two ×0.9 items multiply to ×0.81, a 19% reduction. This stat stops at ×0.1 (90% less damage).",
  CRITICAL_HIT_CHANCE:
    "Raiders start at 1%. Each Obelisk rank adds 3 percentage points. Chance can exceed 100%.",
  CRITICAL_HIT_DAMAGE_BONUS:
    "Raiders start with a 100% critical damage bonus. A single critical hit at that bonus deals double damage.",
  ATTACK_SPEED:
    "At 150% combat speed, a 3-second cast takes 2 seconds. Abilities that scale with speed also divide their cooldown by 1.5. Movement speed only affects travel.",
  MAX_ENERGY:
    "Raiders start with 100 Rage, Focus or Mana. Increased energy points adds 10 per rank. The Mage Tent adds 15 Mana per rank to Mages.",
  ENERGY_GAIN:
    "At 150% energy gain, a gain of 2 becomes 3, up to your maximum. Regular regeneration uses a separate stat. The two Might of the Sealer sets add 100% and 120% to Warrior Rage gain. Together they give 320% including the base, before gear bonuses.",
  ENERGY_REGENERATION:
    "The Well adds 2% of base regeneration per rank. The Priest Tent adds 0.075 per rank to Priests.",
  HEALING_MODIFIER: "Healing done starts at 100% and applies to the healer.",
  RECEIVE_HEALING_MODIFIER:
    "Healing received starts at 100% and applies to the recipient.",
  SELF_HEAL:
    "The Brutal Axe adds 10% at WAIR 0. A 100 HP self-heal then restores 110 HP, or just enough to reach full health. This bonus only applies to self-healing.",
  MIN_ENERGY:
    "A cast can spend your last point of Rage, Mana or Focus. When energy regenerates, you get the usual amount on top of your minimum if you were below it. With a minimum of 4 and regeneration of 1, you go from 0 to 5. WAIR leaves the minimum unchanged.",
  COOLDOWN_MODIFIER:
    "Lower is faster. Two items that each cut cooldown by 5% leave 90% of the original time. Set reductions add to those savings. WAIR leaves cooldown bonuses unchanged.",
  MOVEMENT_SPEED:
    "Raiders start at 45 movement speed in raids and 22.5 in town. Increased movement speed adds 5% of base speed per rank and the Warrior Monument adds 10% for Warriors.",
};
export const rankSources: Record<string, Upgrade[]> = {
  MAX_HP: ["inn", "warrior"],
  DAMAGE: ["forge", "archer"],
  ALL_DEFENSE_MODIFIER: ["armor"],
  ENERGY_REGENERATION: ["well", "priest"],
  CRITICAL_HIT_CHANCE: ["obelisk"],
  MAX_ENERGY: ["mage", "energy"],
  MOVEMENT_SPEED: ["speed", "monument"],
};
export const relatedSkills: Record<string, string[]> = {
  ALL_DEFENSE_MODIFIER: ["Damage reduction"],
  ATTACK_SPEED: ["Combat speed", "Slow"],
  DAMAGE: ["Damage increase"],
  CRITICAL_HIT_CHANCE: ["Critical hits"],
  COOLDOWN_MODIFIER: ["Cooldown reduction"],
  ENERGY_GAIN: ["Resource recovery", "Free casts"],
  HEALING_MODIFIER: ["Healing over time", "Area healing"],
};
export function sourcesFor(stat: string) {
  const gear = Object.keys(items).filter((id) =>
    items[id].mods.some((m) => m[0] === stat),
  );
  const bonuses = Object.entries(sets).flatMap(([id, set]) =>
    setBonuses(set)
      .filter((b) => b.stat === stat)
      .map((b) => ({ id, ...b })),
  );
  return { gear, bonuses, upgrades: rankSources[stat] ?? [] };
}

// Multipliers for a normal hit before defenses and conditional effects.
export function criticalOutcome(chance: number, bonus: number) {
  const count = Math.floor(chance);
  const fraction = chance - count;
  const base = 1 + count * bonus;
  return {
    base,
    extraChance: bonus ? fraction : 0,
    upper: fraction ? 1 + (count + 1) * bonus : base,
  };
}
