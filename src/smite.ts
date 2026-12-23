// Percentage of Brian's damage before defenses. Judgement adds to the
// coefficient before Judgement Day takes its share of the first strike.
const base = [
  [10, 175],
  [20, 225],
  [35, 275],
  [55, 300],
  [65, 350],
  [85, 400],
];
const bonus: Record<string, number> = {
  MercBookJudgementCommon: 200,
  MercBookJudgement: 400,
  MercBookJudgementRare: 600,
};
const share: Record<string, number> = {
  MercBookJudgementDayCommon: 15,
  MercBookJudgementDayUncommon: 30,
  MercBookJudgementDay: 50,
};

export function smite(level: number, books: string[]) {
  const power = base.findLast(([start]) => level >= start)?.[1];
  if (!power) return;
  const extra = books.map((id) => bonus[id]).find(Boolean) ?? 0;
  const repeat = extra && books.map((id) => share[id]).find(Boolean);
  const first = power + extra;
  return {
    first,
    second: repeat ? (first * repeat) / 100 : 0,
    cut: level >= 85 ? 3 : level >= 65 ? 2 : 0,
    stacks: level >= 90 ? 1 : 0,
  };
}

export function smiteBookNote(id: string) {
  if (share[id])
    return "Judgement increases both hits. The second hit still lands if the enemy moves away or Brian is stunned. It’s lost if either dies. Only the first hit can grant a Holy Rage stack or shorten Holy Warrior Rage’s cooldown.";
  if (bonus[id])
    return (
      "At Expertise 10, this raises Smite from 175% to " +
      smite(10, [id])!.first +
      "% of Brian’s damage. Judgement Day also benefits from this increase."
    );
}
