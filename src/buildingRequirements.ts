import { data, type Stock } from "./rules.ts";
export const templeId = "TempleoftheAncients";
export const buildingRaids: Readonly<Record<string, string>> = {
  [templeId]: "GardensOfEternity",
  MercenaryGuild: "GardensOfEternity",
  Armory: "DawnFortress",
  WarTent: "BurningCave",
};
export const buildingLevels: Readonly<Record<string, number>> = {
  Market: 10,
  ScholarsTower: 20,
};
export function construction(id: string, stock?: Pick<Stock, "progress">) {
  const structure = data.structures.find((s) => s.id === "BuildingPlan" + id);
  const p = stock?.progress;
  const name =
    structure?.name ??
    data.buildings.find((b) => b.name.replaceAll(" ", "") === id)?.name;
  const built = name ? p?.placed?.includes(name) : undefined;
  const raid = buildingRaids[id];
  const lifetime = id === "Armory" || id === "WarTent";
  const unlocked =
    built ||
    (lifetime
      ? p?.everCleared?.includes(raid)
      : name
        ? p?.buildings.includes(name)
        : undefined);
  return { built, unlocked, structure, raid };
}

export function templeBudget(stock?: Pick<Stock, "progress">) {
  const { structure, built, unlocked } = construction(templeId, stock);
  const price = structure!.cost!;
  const buildCost = built === false ? price : 0;
  return { price, built, unlocked, buildCost };
}
