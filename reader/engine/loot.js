import assert from "node:assert/strict";
import { intervals } from "./mechanics.js";
export function creatureTable(type, { loot, lootRules: rules }) {
  const path = [];
  let base = type;
  while (rules.copies[base]) {
    assert(!path.includes(base), "Cyclic loot inheritance");
    path.push(base);
    base = rules.copies[base].from;
  }
  const override = Object.assign(
    {},
    ...[base, ...path.reverse()].map((k) => rules.overrides[k]),
  );
  if (!rules.enabled.includes(base) && !override.enableLoot) return null;
  const options = { ...rules.metadata[base], ...override };
  const rows = override.table ?? rules.shared[options.tableRefs] ?? loot[base];
  if (!rows?.length) return null;
  const total = rows.reduce((t, v) => t + v.probability, 0);
  const divisor = options.preventNormalize || !total ? 1 : total;
  return {
    droppedItems: options.droppedItems ?? 1,
    table: rows.map((v) => ({
      item: v.item,
      probability: v.probability / divisor,
    })),
  };
}

export function mainTables(data) {
  const r = data.lootRules;
  const types = new Set([
    ...Object.keys(data.loot),
    ...r.enabled,
    ...Object.keys(r.metadata),
    ...Object.keys(r.copies),
    ...Object.keys(r.overrides),
    ...data.farms.flatMap((f) => f.monsterTypes),
    ...data.raidList.flatMap((v) => v.groups.flat()),
  ]);
  return Object.fromEntries(
    [...types].sort().map((k) => [k, creatureTable(k, data)]),
  );
}

export function mainSources(tables, data) {
  const sources = {};
  function add(table, context) {
    for (const { item, start, end } of intervals(table)) {
      if (item)
        (sources[item] ??= []).push({
          ...context,
          perDrawAllEligible: end - start,
        });
    }
  }
  for (const [creature, entry] of Object.entries(tables)) {
    if (entry) add(entry.table, { creature, draws: entry.droppedItems });
  }
  for (const [i, f] of data.farms.entries()) {
    if (!f.specificDrop) continue;
    const { name, probability } = f.specificDrop;
    for (const creature of f.monsterTypes) {
      const entry = tables[creature];
      const rows = [...(entry?.table ?? []), { item: name, probability }];
      const last = intervals(rows)[rows.length - 1];
      (sources[name] ??= []).push({
        creature,
        farm: i + 1,
        draws: entry?.droppedItems ?? 1,
        perDrawAllEligible: last.end - last.start,
      });
    }
  }
  return sources;
}
