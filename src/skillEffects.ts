import {
  bookFamilies,
  items,
  modifies,
  skillSummary,
  type Item,
} from "./rules.ts";

// Index by ability, so all levels and every picker use the same classification.
// These describe the purpose of the effect, not its trigger or its resource cost.
export const skillEffects: Record<string, string[]> = {
  "Direct damage": [
    "BasicMelee",
    "BasicRanged",
    "LifeStealMissiles",
    "MightyBlow",
    "QuickShot",
    "FireballProjectile",
    "FrostShardProjectile",
    "MagicMissiles",
    "Chill",
    "FocusedShot",
    "RemoveBuffsActive",
    "ExplosionArrow",
    "RainOfArrows",
  ],
  "Area damage": ["RainOfArrows", "AOEDamagePassive", "ExplosionArrow"],
  "Damage over time": ["Ignite"],
  "Damage increase": ["ColdFocus", "WarCry", "MarkEnemy"],
  "Critical hits": ["Ignite", "InnerCombustion"],
  "Extra attacks or projectiles": [
    "MultipleProjectilesPassive",
    "HitStreakPassive",
    "ArcaneBombardment",
  ],
  Healing: [
    "BasicHeal",
    "LifeStealMissiles",
    "GreatHeal",
    "FlashHeal",
    "HealStreakPassive",
    "AOEHealPassive",
    "HealAOEActive",
    "RejuvenationActive",
    "SacredRite",
    "UnrelentingAssault",
  ],
  "Area healing": ["AOEHealPassive", "HealAOEActive"],
  "Healing over time": ["RejuvenationActive", "UnrelentingAssault"],
  "Damage reduction": [
    "Bulwark",
    "ShieldBlock",
    "ProtectiveShield",
    "DisarmActive",
  ],
  "Combat speed": ["PrimalRage", "ArcaneFrenzy"],
  Slow: ["Chill", "CripplingShotActive", "EarthShakerAOE"],
  "Stun or charm": ["StunCry", "SavingThrow", "CharmingShot"],
  "Taunt or focus fire": [
    "TauntActive",
    "ChallengingCry",
    "SavingThrow",
    "ConcentrateAttack",
  ],
  "Remove buffs or debuffs": ["RemoveBuffsActive", "CleanseActive"],
  "Cooldown reduction": [
    "ArcaneBarrage",
    "InnerCombustion",
    "TimePressure",
    "HealStreakPassive",
  ],
  "Resource recovery": ["RallyingCry", "Prayer", "DivineIntervention"],
  "Free casts": ["InnerCombustion", "DivineIntervention", "HealStreakPassive"],
};
export function matchesSkillEffect(item: Item, effect: string) {
  return !effect || !!skillEffects[effect]?.includes(item.skill!);
}
export function skillTerms(item: Item) {
  if (!item.skill) return "";
  const ability = item.skill;
  const pairs = modifies[ability]
    ? [modifies[ability]]
    : Object.keys(modifies).filter((k) => modifies[k] === ability);
  return [
    skillSummary(item),
    ...Object.keys(skillEffects).filter((key) => matchesSkillEffect(item, key)),
    ...pairs.map((k) => items[bookFamilies.get(k)![0]].name),
  ].join(" ");
}
