// Independent reference calculations for the reviewed New Adventures builds.
export function xpCost(level) {
  if (!Number.isSafeInteger(level) || level < 1)
    throw RangeError("Invalid level");
  if (level <= 7) return [10, 20, 24, 28, 34, 40, 45][level - 1];
  if (level <= 15) return level * 12;
  if (level < 50) return 5 * (21 + Math.floor(level ** 1.35));
  return 50000 + 10 * Math.floor((level - 50) ** 1.35 * 125 ** 1.35);
}
export const earlyBudget = Array.from({ length: 50 }, (_, i) =>
  xpCost(i + 1),
).reduce((a, b) => a + b, 0);

// Passive award before taxes. Cooldowns use the actual absence.
export function offline({
  timeSeconds,
  raiderLevel,
  goldBonusFactor = 1,
  xpBonusFactor = 1,
}) {
  if (
    ![timeSeconds, goldBonusFactor, xpBonusFactor].every(Number.isFinite) ||
    !Number.isSafeInteger(raiderLevel) ||
    raiderLevel < 1
  )
    throw RangeError("Invalid offline input");
  const effectiveSeconds =
    timeSeconds < 30 ? 0 : Math.min(timeSeconds, 7 * 86400);
  const early = raiderLevel < 50 ? Math.min(effectiveSeconds, 72000) : 0;
  const base =
    early === 72000 ? earlyBudget : (early * earlyBudget * 0.05) / 3600;
  return {
    effectiveSeconds,
    gold: Math.floor(effectiveSeconds * (1000 / 3600) * goldBonusFactor),
    xp: Math.floor(
      (base + (effectiveSeconds - early) * (5000 / 3600)) * xpBonusFactor,
    ),
  };
}

// A single creature-table draw. No extra boss, global or quest sources.
export function intervals(rows, eligible = () => true, factor = 1) {
  let end = 0;
  const result = [];
  for (const row of rows.filter(eligible)) {
    const start = end;
    end = Math.min(1, end + row.probability * factor);
    result.push({ item: row.item, start, end });
  }
  if (end < 1) result.push({ item: null, start: end, end: 1 });
  return result;
}

// Ordinary landed skill hit without links, triggered effects or immunity.
export function hit({
  raw,
  attack = 1,
  resistance = 1,
  global = 1,
  defense = 1,
  all = 1,
  family = 1,
  chance = 0,
  skillChance = 0,
  bonus = 0,
  roll,
  shield = 0,
  hp,
}) {
  const chanceTotal = chance + skillChance;
  const count = Math.max(
    0,
    Math.floor(chanceTotal) +
      Number(roll < chanceTotal - Math.floor(chanceTotal)),
  );
  const base = raw * resistance * attack * global * defense;
  const total = base * family * all + base * bonus * count * family * all;
  const absorbed = Math.min(shield, total);
  return {
    base,
    total,
    absorbed,
    hp: Math.max(0, hp - total + absorbed),
    shield: shield - absorbed,
  };
}

export function farmEnemy(level) {
  if (!Number.isSafeInteger(level) || level < 1)
    throw RangeError("Invalid farm level");
  if (level <= 2) return { maxHp: 10, damage: 1, xpBounty: 1, goldBounty: 2 };
  const standard = (n) => Math.floor((21 * n) ** 1.3);
  let maxHp = standard(level),
    damage = Math.floor((2 * level) ** 1.5);
  if (level <= 11) {
    maxHp = Math.floor(maxHp / ((12 - level) * 1.2));
    damage = Math.floor(damage / ((12 - level) * 0.7));
  } else if (level > 200) maxHp = Math.floor((2 * level) ** 2.25 - 200000);
  else if (level > 100) {
    const extra = Math.floor((3.5 * level) ** 2);
    maxHp = Math.floor(
      standard(100) + extra - extra * (1 - Math.min(20, level - 100) / 20),
    );
  }
  return { maxHp, damage, xpBounty: level, goldBounty: 2 };
}

// A frontier clear. The item and first-clear currency follow different ledgers.
export function farmReward(
  level,
  farms,
  { highestReached = 1, itemsPaidThrough = 0 } = {},
) {
  const item = farms[level - 1]?.rewardItem;
  const first = level >= highestReached;
  const immediate = level >= 46 && level % 2 === 0;
  return {
    gold: first && !item && !immediate ? 150 + 50 * level : 0,
    immediateArtifacts: first && !item && immediate ? (level - 1) * 10 : 0,
    lockedArtifacts: (level + 1) % 10 === 0 ? (level + 1) * 10 : 0,
    item: first && level > itemsPaidThrough ? item : undefined,
  };
}

// Timer reset for ordinary, nonrandom skills. The cast can reset this twice.
export function cooldownReset({
  cooldown,
  duration = 0,
  speed = 1,
  modifier = 1,
  fixed = false,
  minimum = 0,
}) {
  const adjusted = fixed
    ? cooldown
    : (Math.max(cooldown, duration) * modifier) / speed;
  const ticks = Math.max(
    1 + Math.floor(adjusted * 30),
    Math.ceil(minimum * 30 - 1e-9),
  );
  return ticks / 30 - 1 / 120;
}

export function researchCost(level) {
  if (!Number.isSafeInteger(level) || level < 0)
    throw RangeError("Invalid WAIR level");
  const growth = level ** 1.5;
  return {
    gold: 10000 + Math.floor((10000 * growth) / 100) * 100,
    artifacts: 9000 + Math.floor((2000 * growth) / 100) * 100,
    items: [
      { item: "VariousMetals", count: 20 * (1 + Math.floor(growth)) },
      { item: "Obsidian", count: 5 * (1 + Math.floor(growth)) },
    ],
  };
}

export function researchValue(mod, level, data) {
  const { attrs } = data.scaling;
  const attribute = Array.isArray(mod) ? attrs[mod[0]] : mod.attribute;
  const base = Array.isArray(mod) ? mod[1] : mod.value;
  const prevent = Array.isArray(mod) ? mod[3] : mod.preventScaling;
  if (prevent || data.wair.exclude.some((k) => attrs[k] === attribute))
    return base;
  const delta = attribute === attrs.ALL_DEFENSE_MODIFIER ? base - 1 : base;
  return base + delta * level * data.wair.step;
}
