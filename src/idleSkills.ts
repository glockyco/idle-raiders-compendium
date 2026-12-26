import { items, type Party } from "./rules.ts";

// Skills that can't do anything, by the conditions in the game's code. Only
// list a skill here if the game never uses it or it can never hit.
export type Idle = {
  skill: string;
  reason: "partner" | "three" | "others" | "charm";
  slots: { index: number; slot: number }[];
};
type Fight = { count: number; enrages: boolean; summons: boolean };

export function idleSkills(party: Pick<Party, "roster">, fight?: Fight) {
  const worn = new Map<string, Idle["slots"]>();
  party.roster.forEach(({ skills }, index) =>
    skills.forEach((id, slot) => {
      const skill = items[id]?.skill;
      if (skill) worn.set(skill, [...(worn.get(skill) ?? []), { index, slot }]);
    }),
  );
  const found: Idle[] = [];
  const add = (skill: string, reason: Idle["reason"], idle: boolean) => {
    const slots = worn.get(skill);
    if (slots && idle) found.push({ skill, reason, slots });
  };
  const hail = new Set(worn.get("RainOfArrows")?.map((s) => s.index));
  // Summoned enemies count too, so a fight that has them is never listed.
  const most = fight && !fight.summons ? fight.count : Infinity;
  add("RainOfArrows", "partner", hail.size === 1);
  add("RainOfArrows", "three", hail.size > 1 && most < 3);
  add("MultipleProjectilesPassive", "others", most < 2);
  // Only bosses get Boss Enrage. The other fights consist of guards.
  add("CharmingShot", "charm", most < Infinity && fight!.enrages);
  return found;
}
