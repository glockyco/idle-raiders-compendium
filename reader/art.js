import sharp from "sharp";
import assert from "node:assert/strict";

const icons = {
  blizzard: "new_ui/event_blizzardActive.png",
  sword: "items/default_1h_warrior.png",
  raid: "new_ui/raidButton.png",
  farm: "greenSlime_idle",
  maps: "WoodsRaid.png",
  skills: "Mage_skill_fire_wave.png",
  inn: "inn.png",
  wair: "armorsmith.png",
  party: "warriortent.png",
  research: "itemscale_item.png",
  wisdom: "res_ancientarte.png",
  gear: "new_ui/dark_wood_chest_full.png",
  tent: "priesttent.png",
  coin: "res_gold.png",
  smith: "Blacksmith_idle",
  book: "skillbook_explosion_arrow.png",
  shield: "items/shield_desert_shield.png",
  mine: "cave.png",
  merc: "mercenaryGuild.png",
  xp: "res_exp.png",
  ring: "items/1076.png",
};

export function textures(entries) {
  const keys = [...entries.keys()];
  function one(prefix, suffix) {
    const hits = keys.filter((k) => k.startsWith(prefix) && suffix.test(k));
    assert.equal(hits.length, 1, prefix);
    return hits[0];
  }
  const frames = new Map();
  for (const key of keys.filter(
    (k) => k.startsWith("web/assets/atlases/") && k.endsWith(".json"),
  )) {
    const atlas = JSON.parse(entries.get(key));
    const sheet = one(key.replace(/-[^/]+\.json$/, "-"), /\.(webp|png)$/);
    for (const [name, frame] of Object.entries(atlas.frames)) {
      if (!frames.has(name) || sheet.includes("/items-"))
        frames.set(name, { sheet, ...frame });
    }
  }
  const anim = JSON.parse(
    entries.get(one("web/assets/animations/atlas-index-", /\.json$/)),
  );
  const cache = new Map();
  async function render(name) {
    let sprite = frames.get(name);
    if (!sprite) {
      const animation = anim["animations/" + name];
      assert(animation, "Unknown sprite " + name);
      const sheet = keys.filter(
        (k) =>
          k.includes("/" + animation.meta.image.split(".")[0] + "-") &&
          /\.(webp|png)$/.test(k),
      );
      assert.equal(sheet.length, 1, name);
      sprite = { sheet: sheet[0], ...animation.frames[name + "_000"] };
    }
    const {
      sheet,
      frame: { x: left, y: top, w: width, h: height },
      rotated,
    } = sprite;
    if (!cache.has(sheet))
      cache.set(
        sheet,
        await sharp(entries.get(sheet))
          .ensureAlpha()
          .raw()
          .toBuffer({ resolveWithObject: true }),
      );
    const { data, info } = cache.get(sheet);
    return sharp(data, { raw: info })
      .extract({ left, top, width, height })
      .rotate(rotated ? 270 : 0)
      .png()
      .toBuffer();
  }
  return { render, has: (name) => frames.has(name) };
}

export async function uiIcons(atlas, write) {
  for (const [id, key] of Object.entries(icons))
    await write("ui-" + id + ".png", await atlas.render(key));
}
