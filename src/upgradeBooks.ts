import type { Party, Stock } from "./rules.ts";

// Activation grants these copies. Deactivation destroys every equipped and
// bagged copy of that book, without rewriting stored Armory assignments.
export const grants: Record<string, string> = {
  SkillbookHailOfArrows: "RainOfArrowsUpgrade",
  SkillbookSavingThrow: "SavingThrowUpgrade",
  SkillbookConcentrateAttack: "ConcentrateAttackUpgrade",
};
export const grantCounts: Record<string, number> = {
  SkillbookHailOfArrows: 2,
  SkillbookSavingThrow: 3,
  SkillbookConcentrateAttack: 1,
};
export function grantLimit(p: Party, id: string) {
  return p.ai.includes(grants[id]) ? grantCounts[id] : 0;
}
export function draftCopies(p: Party, stock: Stock, id: string) {
  return grants[id] ? grantLimit(p, id) : (stock.counts[id] ?? 0);
}
// A newly activated grant supplies plain books. Existing enchanted variants
// already count toward the grant and must never be duplicated.
export function plainCopies(p: Party, stock: Stock, id: string) {
  if (!grants[id]) return stock.enchanted[id] ?? 0;
  return Math.max(
    0,
    grantLimit(p, id) - ((stock.counts[id] ?? 0) - (stock.enchanted[id] ?? 0)),
  );
}
export function reconcileGrants(p: Party, onlyBook?: string) {
  const used = new Map<string, number>();
  const removed: { id: string; index: number; slot: number }[] = [];
  const roster = p.roster.map((actor, index) => {
    const variants: typeof actor.variants = [];
    const skills = actor.skills.filter((id, slot) => {
      const count = (used.get(id) ?? 0) + 1;
      used.set(id, count);
      if (
        (!onlyBook || onlyBook === id) &&
        grants[id] &&
        count > grantLimit(p, id)
      ) {
        removed.push({ id, index, slot });
        return false;
      }
      variants.push(actor.variants[slot]);
      return true;
    });
    return { ...actor, skills, variants };
  });
  return { party: { ...p, roster }, removed };
}
