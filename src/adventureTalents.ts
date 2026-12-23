export const specialties: Record<string, string> = {
  Bandit: "Heist",
  ExperiencedBandit: "Heist",
  Ninja: "Infiltration",
  HolyWarrior: "Pilgrimage",
  Monk: "Herb walk",
  Druid: "Old groves",
  BlackKnight: "Bounty hunt",
  Necromancer: "Grave robbing",
  Ranger: "Scouting",
};

export function eventGold(rank: number) {
  return 30 + 5 * (rank - 1);
}
