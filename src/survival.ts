// HP left after one hit. The recorded hits are before damage reduction.
export function survives(stats: Record<string, number>, hit: number) {
  return stats.MAX_HP - hit * stats.ALL_DEFENSE_MODIFIER;
}
