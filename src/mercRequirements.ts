import { data, type GuildKit } from "./rules.ts";

export function mercRequirement(owner: string, kit: GuildKit, id: string) {
  const choices = data.mercBooks.filter((b) => b.owner === owner);
  const selected = choices.find((b) => b.id === id);
  if (!selected) return;
  const missing: string[] = [];
  let rule = selected;
  const visited = new Set<string>();
  while (rule.requires) {
    const family = rule.requires;
    if (visited.has(family)) throw Error("Circular mercenary book dependency");
    visited.add(family);
    const options = choices.filter((b) => b.family === family);
    const equipped = options.find((b) => kit.books.includes(b.id));
    if (!equipped)
      missing.push(
        data.cards[family][0].text.replace(/ I{1,3}$/, "") + " (any rank)",
      );
    rule = equipped ?? options[0];
  }
  if (rule.first != null && rule.first > kit.level)
    missing.push("Expertise " + rule.first);
  return missing.length ? "Needs " + missing.join(" and ") : undefined;
}

// Internal combat IDs can name a different player skill (e.g. MightyBlow).
export const mercSkillTitles: Record<string, string> = {
  DisarmActive: "Disarm",
  HitStreakPassive: "Hit Streak",
  EarthShatterAOE: "Earth Shatter",
  AOEDamagePassive: "Cleave",
  ExplosionArrow: "Explosion Arrow",
  MultipleProjectilesPassive: "Multiple Shots",
  HolyWarriorRage: "Holy Warrior Rage",
  MightyBlow: "Smite",
  AOEHealPassive: "Heal Propagation",
  SpawnMonsterWave: "Raise Skeleton Archer",
  "SpawnMonsterWave:skeletonMage": "Raise Skeleton Mage",
  Teleport: "Teleport",
  HattoriPoison: "Poison",
  FocusedShot: "Focused Shot",
  MarkEnemy: "Mark Enemy",
};
