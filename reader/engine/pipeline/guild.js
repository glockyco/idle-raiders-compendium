import { tables } from "./table.js";
export function guildDefinitions(entries) {
  return Object.entries(tables(entries)("{cartographer:{desc:"))
    .sort((a, b) => a[1].order - b[1].order)
    .map(([key, v]) => ({
      key,
      ...v,
      shop: v.effect !== "cartographerPct",
      prices: Array.from({ length: v.levels }, (_, i) => [
        {
          kind: "gold",
          amount:
            Math.round(
              Math.floor(
                v.gold.base + v.gold.growth * i ** Number(v.gold.power ?? 1.35),
              ) / 100,
            ) * 100,
        },
        ...v.parts
          .filter((p) => p.fromLevel <= i + 1)
          .map((p) => ({
            kind: "item",
            item: p.item,
            amount: Math.round(
              p.base + p.growth * (i + 1 - p.fromLevel) ** 1.35,
            ),
          })),
      ]),
    }));
}
