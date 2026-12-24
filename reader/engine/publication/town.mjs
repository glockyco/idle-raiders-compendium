import { inspect, snapshot } from "../runtime.js";
import fs from "node:fs";
const records = await inspect((p) =>
  p.evaluate(() => {
    const s = lab.scene,
      b = s.baseBuilding,
      values = (x) => (x instanceof Map ? [...x.values()] : Object.values(x));
    const buildings = [];
    for (const [id, t] of lab.items) {
      if (!id.startsWith("BuildingPlan")) continue;
      const key = t.title.replace("Building Plan: ", "");
      const v =
        b.buildingByName(key) ??
        b.buildingByName(key.replace("Smith", "Forge")) ??
        b.buildingByName(key.replace("Runesmith's shop", "Crafter's Shop")) ??
        b.buildingByName("Decoration: " + key);
      if (v)
        buildings.push({
          id,
          name: v.name,
          display: v.displayedName,
          cost: v.cost,
          formula: v.costFormula,
          max: v.maxCount,
          description: v.description,
        });
    }
    const ai = values(s.aiUpgradeSystem.upgrades).map((v) => ({
      id: v.name,
      title: v.title,
      description: v.description,
      cost: v._cost,
      texture: v.texture,
      needs: v._requiredUpgrades?.map((u) =>
        typeof u === "string" ? u : u.name,
      ),
    }));
    const mercs = values(s.mercenarySystem.mercs).map((v) => ({
      id: v.identification,
      description: v.description,
      name: v.def?.name,
      title: v.def?.title,
    }));
    const enchants = [];
    for (const [id, t] of lab.items)
      if (id.startsWith("Enchantment")) {
        const allowed = [...lab.items]
          .filter(
            ([key, v]) =>
              s.raiderSkillSystem.isSkillbook(key) &&
              s.craftingSystem.isEnchantmentCompatible(
                lab.makeItem(t),
                lab.makeItem(v),
              ),
          )
          .map(([k]) => k);
        enchants.push({ id, allowed, mods: t.modifiers });
      }
    const art = Object.fromEntries(
      [
        ...new Set([
          ...buildings.map((t) => t.name),
          "Armory",
          "Red Church",
          "Red Church Cathedral",
          "War Tent",
          "Armor Forge",
          "Weapon Forge",
        ]),
      ].map((k) => [k, b.buildingIconFrame(k, true)]),
    );
    const smiths = ["Weapon Forge", "Armor Forge"].map((id) => {
      const t = b.buildingByName(id);
      return {
        id,
        name: t.displayedName,
        description: t.description,
        cost: t.cost,
        max: t.maxCount,
      };
    });
    const cards = {},
      bookFrames = {};
    for (const id of lab.items.keys()) {
      try {
        cards[id] = lab.itemCard(id);
        if (cards[id].some((t) => t.card)) {
          const icon = lab
            .renderCard(cards[id])
            .querySelector(
              '[data-name="tooltip:icon"] [style*="background-image"]',
            );
          if (icon) {
            const b = icon.style;
            bookFrames[id] = {
              sheet: b.backgroundImage.split('"')[1],
              x: -parseFloat(b.backgroundPositionX),
              y: -parseFloat(b.backgroundPositionY),
              w: parseFloat(b.width),
              h: parseFloat(b.height),
              width: parseFloat(b.backgroundSize),
            };
          }
        }
      } catch (err) {
        throw Error(id + " " + err);
      }
    }
    return { bookFrames, cards, buildings, ai, mercs, enchants, art, smiths };
  }),
);
fs.writeFileSync(
  "private/publication-town.json",
  JSON.stringify({ snapshot, ...records }),
);
console.log(records.enchants.map((e) => [e.id, e.allowed.length, e.mods[0]]));
