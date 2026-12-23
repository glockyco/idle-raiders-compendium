import { sets, pieces, setBonuses, type Party } from "./rules.ts";

export const grantedSkills = Object.entries(sets).flatMap(([key, set]) =>
  setBonuses(set).flatMap((effect) =>
    effect.kind === "bonusSkillbookForRaiderType" && effect.stat
      ? [
          {
            key,
            set,
            need: effect.need,
            role: effect.who,
            id: effect.stat,
            autohit: effect.autohit,
          },
        ]
      : [],
  ),
);
export function activeGrants(p: Party, role: string) {
  return grantedSkills.filter(
    (g) => g.role === role && pieces(p, g.set) >= g.need,
  );
}
