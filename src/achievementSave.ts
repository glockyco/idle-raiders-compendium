// The import worker loads this file, so it must not import the catalog.
export type Saved = { unlocked: string[]; values: Record<string, number> };
const count = (n: unknown) =>
  typeof n === "number" && Number.isFinite(n) && n > 0 ? Math.floor(n) : 0;
const names = (ids: unknown[]) => [
  ...new Set(
    ids
      .filter((id) => typeof id === "string")
      .map((id) => id.replace(/^ACH_/, ""))
      .filter((id) => /^[A-Z0-9_]{1,60}$/.test(id)),
  ),
];

// The save lists what the player has. The counters are the ones the game
// compares with each goal.
export function readAchievements(
  d: any,
  level?: number,
  stats?: any,
): Saved | undefined {
  const own = d.meta.achievements;
  if (!Array.isArray(own?.unlocked)) return;
  const experts = Object.values<any>(d.meta.mercExpertise ?? {});
  return {
    unlocked: names(own.unlocked),
    values: {
      RAIDER_LEVEL: count(level),
      FARM_LEVEL: count(d.maxFarmLevelReached),
      RESETS: count(stats?.totalSoftResets),
      MONSTERS_DEFEATED: count(stats?.totalFarmMonsterKills),
      GOLD_OWNED: count(stats?.maxGold),
      RESET_ARTIFACTS: count(own.bestResetArtifacts),
      ADVENTURES_COMPLETE: count(d.meta.mercAdventures?.runs?.completed),
      EXPERTISE_LEVEL: Math.max(1, ...experts.map((m) => count(m?.level))),
      RESEARCH_LEVEL: count(d.meta.crafting.unlockedEquipmentStatImprovements),
      ITEMS_EXTRACTED: count(stats?._totalDismemberedItems),
      TAX_GOLD: count(own.taxGold),
      RAID_CLEARS_CRYPT: count(stats?.totalFinishedRaids?.Crypt),
    },
  };
}
export function restoreAchievements(saved: unknown): Saved | undefined {
  const { unlocked, values } = (saved ?? {}) as Partial<Saved>;
  if (!Array.isArray(unlocked) || !values || typeof values !== "object") return;
  return {
    unlocked: names(unlocked),
    values: Object.fromEntries(
      Object.entries(values)
        .filter(([key]) => /^[A-Z_]{1,40}$/.test(key))
        .map(([key, n]) => [key, count(n)]),
    ),
  };
}
