import { activeAssignment, encounterRoute } from "./encounterRoute.ts";
import { armoryTier, previewAssignment } from "./assignmentRules.ts";
import { cleaver } from "./index.ts";
import { raiderLabel, type Stock } from "./rules.ts";
import type { Plan } from "./io.ts";

export const pharao = encounterRoute("TombOfThePharao-pharao")!;
export function brianPreparation(plan: Plan, stock?: Stock) {
  const assignment = activeAssignment(pharao.key!, plan);
  const preview = assignment
    ? previewAssignment(plan.party, plan.loadouts[assignment], stock)
    : undefined;
  const party = preview ? preview.party : plan.party;
  const blocked =
    !!preview?.issues.length ||
    !!(assignment && stock && stock.armory < armoryTier(assignment));
  const warriors =
    party?.roster.flatMap((actor, i) =>
      actor.role === "Warrior" && actor.gear.includes(cleaver)
        ? [raiderLabel(party, i)]
        : [],
    ) ?? [];
  return { assignment, blocked, warriors };
}
