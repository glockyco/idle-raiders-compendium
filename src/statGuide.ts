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
    "Each Inn rank adds 2% to the HP raiders get from their level. Each Warrior Tent rank adds 50 HP for Warriors.",
  DAMAGE:
    "Each Weapon Smith rank adds 2% to the damage raiders get from their level. Each Archer Tent rank adds 2 damage for Archers.",
  ALL_DEFENSE_MODIFIER:
    "×0.9 means you take 90% of the damage. Two items with ×0.9 multiply to ×0.81, so you take 19% less. The best you can get is ×0.1, or 90% less damage.",
  CRITICAL_HIT_CHANCE:
    "Raiders start at 1%. Each Obelisk rank adds 3 percentage points. You can go above 100%.",
  CRITICAL_HIT_DAMAGE_BONUS:
    "Raiders start at 100%, so a critical hit deals double damage.",
  ATTACK_SPEED:
    "At 150% combat speed, a 3-second cast takes 2 seconds. Some skills also get a shorter cooldown in the same way. How fast raiders walk depends on movement speed instead.",
  MAX_ENERGY:
    "Raiders start with 100 Rage, Focus or Mana. Each rank of Increased energy points adds 10. Each Mage Tent rank adds 15 Mana for Mages.",
  ENERGY_GAIN:
    "At 150% energy gain, raiders get 3 Rage, Focus or Mana where they'd normally get 2. Energy regeneration is a separate stat. The two Might of the Sealer sets add 100% and 120% Rage gain for Warriors, so a Warrior with both has 320%.",
  ENERGY_REGENERATION:
    "Each Well rank adds 2% to base regeneration. Each Priest Tent rank adds 0.075 for Priests.",
  HEALING_MODIFIER: "How much this raider's heals restore. It starts at 100%.",
  RECEIVE_HEALING_MODIFIER:
    "How much this raider gets from every heal. It starts at 100%.",
  SELF_HEAL:
    "Counts for effects that heal the wearer and for the Scroll of Healing, but not for a Priest's heal spells. The Brutal Axe adds 10% at WAIR 0, so a 100 HP self-heal restores 110 HP.",
  MIN_ENERGY:
    "Raiders can still spend all their Rage, Focus or Mana, but they regenerate from this minimum. With a minimum of 4 and regeneration of 1, a raider goes straight from 0 to 5. WAIR doesn't raise the minimum.",
  COOLDOWN_MODIFIER:
    "Lower is better. Two items with -5% each add up to -10%, and set bonuses add to that. WAIR doesn't improve cooldown bonuses.",
  MOVEMENT_SPEED:
    "Raiders start at 45 in raids and 22.5 in town. Each rank of Increased movement speed adds 5%. The Warrior Monument adds 10% for Warriors.",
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
