const optional = new Set([
  "DawnFortress",
  "ForgottenSanctuary",
  "HalloweenSpecial",
]);
export function raidTiers(raids, cleared) {
  const clearedIds = new Set(cleared);
  const regular = raids.filter(
    (r) => Number.isSafeInteger(r.tier) && r.tier > 0 && !optional.has(r.id),
  );
  const max = Math.max(...regular.map((v) => v.tier));
  if (!Number.isFinite(max)) throw Error("Missing raid tier definitions");
  const missing = regular.filter((r) => !clearedIds.has(r.id));
  const incomplete = Math.min(max + 1, ...missing.map((r) => r.tier));
  return {
    tier: Math.min(incomplete, max),
    beaten: incomplete - 1,
    highest: Math.max(
      0,
      ...raids.filter((r) => clearedIds.has(r.id)).map((r) => r.tier ?? 0),
    ),
    needed: missing.filter((r) => r.tier === incomplete).map((r) => r.id),
  };
}
