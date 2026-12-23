import { fileURLToPath } from "node:url";

// The worker parses saves, shared builds and backups using the same validators
// as the UI. Keep the original IDs and order (including boss assignments).
export function importCatalog(c) {
  return {
    version: c.version,
    format: c.format,
    build: c.build,
    items: Object.fromEntries(
      Object.entries(c.items).map(([id, item]) => {
        const { name, kind, allowed, unique, rarity, set, skill, options } =
          item;
        return [
          id,
          { name, kind, allowed, unique, rarity, set, skill, options },
        ];
      }),
    ),
    resources: Object.fromEntries(
      Object.entries(c.resources).map(([id, { name }]) => [id, { name }]),
    ),
    enchants: c.enchants,
    raids: c.raids.map(({ id, groups }) => ({ id, groups })),
    kits: c.kits.map(({ id }) => ({ id })),
    mercBooks: c.mercBooks.map(({ id, owner, family }) => ({
      id,
      owner,
      family,
    })),
    mercNames: c.mercNames,
    automation: c.automation.map(({ id, title }) => ({ id, title })),
    guild: c.guild.map(({ key, levels }) => ({ key, levels })),
    buildings: c.buildings.map(({ name }) => ({ name })),
    structures: c.structures.map(({ name }) => ({ name })),
    recipes: c.recipes.map(({ id }) => ({ id })),
    chain: c.chain.map(({ raid, unlocks }) => ({ raid, unlocks })),
    quests: c.quests.map(({ id, gold, pick, claimItems }) => ({
      id,
      gold,
      pick,
      claimItems,
    })),
    traders: c.traders.map(({ id }) => ({ id })),
  };
}

const catalog = fileURLToPath(new URL("../src/catalog.json", import.meta.url));
export function importWorkerData() {
  return {
    name: "import-worker-data",
    enforce: "pre",
    transform(source, id) {
      if (id !== catalog) return;
      return {
        code: JSON.stringify(importCatalog(JSON.parse(source))),
        map: null,
      };
    },
  };
}
