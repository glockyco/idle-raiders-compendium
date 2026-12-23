import { cardTier } from "../src/gearTier.ts";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

// The directory, picker and set rules need text even without a preview.
// Quest choices render complete rows inline.
export function splitCards(catalog) {
  const inline = new Set(catalog.quests.flatMap((q) => q.pick ?? []));
  const pool = [],
    layouts = {},
    indices = new Map(),
    cards = { ...catalog.cards };
  for (const [id, item] of Object.entries(catalog.items)) {
    if (item.kind !== "Equipment" || inline.has(id)) continue;
    // Keep the tier available before the optional preview module loads.
    const shared = [];
    layouts[id] = cards[id].map((row) => {
      if (
        cardTier(row) !== undefined ||
        ["stat", "desc", "bonus"].includes(row.part)
      )
        return -shared.push(row);
      const template =
        row.part === "title" && row.text === item.name
          ? { ...row, text: null }
          : row;
      const key = JSON.stringify(template);
      if (!indices.has(key)) indices.set(key, pool.push(template) - 1);
      return indices.get(key);
    });
    cards[id] = shared;
  }
  return { cards, previews: { pool, layouts } };
}

const catalogPath = fileURLToPath(
  new URL("../src/catalog.json", import.meta.url),
);
export function equipmentPreviews() {
  return {
    name: "equipment-preview-data",
    enforce: "pre",
    resolveId(id) {
      if (id === "virtual:equipment-previews") return "\0equipment-previews.js";
    },
    load(id) {
      if (id !== "\0equipment-previews.js") return;
      this.addWatchFile(catalogPath);
      const { previews } = splitCards(
        JSON.parse(readFileSync(catalogPath, "utf8")),
      );
      return (
        "export default JSON.parse(" +
        JSON.stringify(JSON.stringify(previews)) +
        ");"
      );
    },
    transform(source, id, options) {
      if (
        id !== catalogPath ||
        options?.ssr ||
        this.environment.name !== "client"
      )
        return;
      const catalog = JSON.parse(source);
      catalog.cards = splitCards(catalog).cards;
      return { code: JSON.stringify(catalog), map: null };
    },
  };
}
