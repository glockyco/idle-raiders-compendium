import { textures, uiIcons } from "../../art.js";
import fs from "node:fs";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { restore } from "../archive.js";
import { decode, extract } from "../pipeline/extract.js";
const sharp = createRequire(import.meta.resolve("../../package.json"))("sharp");
import { snapshot as file } from "../runtime.js";
assert(
  fs.existsSync("../.isolated-review"),
  "Export requires isolated workspace",
);
const {
  entries,
  meta: { asar: pin },
} = restore(file);
const read = (k) =>
  JSON.parse(fs.readFileSync("private/decoded/" + pin + "/" + k + ".json"));
const { result: r } = extract(file);
assert.equal(r.build.asar, pin);
import { assemble } from "../compendium/atlas.js";
import { recipes } from "../pipeline/recipes.js";
import { guildDefinitions } from "../pipeline/guild.js";
import { townTiers } from "../pipeline/town-tiers.js";
r.atlas = assemble(r, (k) =>
  JSON.parse(fs.readFileSync("private/reports/" + pin + "/" + k + ".json")),
);
for (const raid of Object.values(r.atlas.raids)) {
  const points = (name) =>
    r.maps[raid.asset].markers
      .filter((v) => v.properties.some((t) => t.name === name))
      .map((v) => [v.x, v.y]);
  raid.tankspots = JSON.parse(
    fs.readFileSync("private/markers-" + pin + ".json"),
  ).positions.find((v) => v.map === raid.map).spots;
  raid.entrances = points("entrance");
  raid.cameraTiles = [...points("camera"), ...points("cameraStart")];
}
r.quests = read("quests");
assert.equal(r.quests.hash, pin);
r.guild = guildDefinitions(entries);
r.strategyBuildings = townTiers(entries);
r.recipes = recipes(entries);
for (const key of [
  "data",
  "maps",
  "equipmentRules",
  "atlas",
  "guild",
  "strategyBuildings",
  "frames",
  "recipes",
])
  assert.equal(JSON.stringify(r[key]) === JSON.stringify(read(key)), true, key);
const out = "../compendium/public/art/",
  d = r.data;
const sheets = new Map(),
  assets = new Set();
function asset(file) {
  assert(/^[a-zA-Z0-9_-]+\.(webp|png)$/.test(file));
  assets.add(file);
  return out + file;
}
async function sheet(key) {
  if (!sheets.has(key))
    sheets.set(
      key,
      await sharp(entries.get(key))
        .ensureAlpha()
        .raw()
        .toBuffer({ resolveWithObject: true }),
    );
  return sheets.get(key);
}
async function icon(key, id) {
  const options = r.frames[key];
  if (!options) return;
  const sprite = options.find((s) => s.sheet.includes("/items-")) ?? options[0];
  const { data, info } = await sheet(sprite.sheet),
    { x: left, y: top, w: width, h: height } = sprite.frame;

  assert(/^[a-zA-Z0-9_-]+$/.test(id), id);
  await sharp(data, { raw: info })
    .extract({ left, top, width, height })
    .rotate(sprite.rotated ? 270 : 0)
    .png()
    .toFile(asset(id + ".png"));
  return id;
}
const items = {};
for (let [id, g] of Object.entries({ ...d.gear, ...d.books })) {
  const rule = r.equipmentRules[id];
  items[id] = {
    name: g.title || id,
    procs: g.procs?.map(({ probability, side, effect: e }) => ({
      probability,
      side,
      kind: e.kind,
      attribute: e.attribute,
      duration: e.duration,
      value: e.value,
      ratio: e.ratio,
      buff: e.buffTitle,
    })),
    icon: await icon(g.texture, id),
    kind: rule ? "Equipment" : "Skills",
    allowed: rule?.allowed ?? (g.class ? [g.class].flat() : []),
    unique: rule?.unique,
    rarity: g.rarity ?? g.kind,
    weapon: g.weaponAnimation,
    set: g.set,
    mods: g.modifiers ?? [],
    skill: g.skill,
    options: Object.fromEntries(
      Object.entries(g.options ?? {}).filter(([, x]) => typeof x === "number"),
    ),
  };
}
const world = await sheet(
  [...entries.keys()].find((k) => /\/world-.*webp$/.test(k)),
);
async function render(raid, id) {
  const m = JSON.parse(entries.get(r.maps[raid.asset].file)),
    t = m.tilesets[0],
    w = m.width * 24,
    h = m.height * 24;
  assert.equal(t.tilewidth, 24);
  const buf = Buffer.alloc(w * h * 4);
  for (const l of m.layers.filter(
    (l) =>
      l.data &&
      ![
        "collision",
        "special",
        "lightSources",
        "TopLayer",
        "navmesh",
        "navpoints",
      ].includes(l.name),
  )) {
    decode(l).forEach((value, i) => {
      if (!value) return;
      const tile = (value & 0x1fffffff) - t.firstgid,
        tx = (tile % t.columns) * 24,
        ty = Math.floor(tile / t.columns) * 24;
      for (let y = 0; y < 24; y++)
        for (let x = 0; x < 24; x++) {
          let u = value & 0x80000000 ? 23 - x : x,
            v = value & 0x40000000 ? 23 - y : y;
          if (value & 0x20000000) [u, v] = [v, u];
          const b = ((ty + v) * world.info.width + tx + u) * 4,
            a =
              ((Math.floor(i / m.width) * 24 + y) * w +
                (i % m.width) * 24 +
                x) *
              4;
          const alpha = world.data[b + 3] / 255;
          if (alpha > 0) {
            for (let ch = 0; ch < 3; ch++)
              buf[a + ch] = Math.round(
                world.data[b + ch] * alpha + buf[a + ch] * (1 - alpha),
              );
            buf[a + 3] = 255;
          }
        }
    });
  }
  assert(
    buf.some((n, i) => i % 4 !== 3 && n > 0),
    id,
  );
  await sharp(buf, { raw: { width: w, height: h, channels: 4 } })
    .webp({ lossless: true })
    .toFile(asset(id + ".webp"));
}
const raids = [];
for (const { id, name, tier } of d.raidList) {
  const raid = r.atlas.raids[id];
  await render(raid, id);
  const { width, height } = raid;
  raids.push({
    id,
    name,
    tier,
    width,
    height,
    groups: raid.groups,
    spawns: raid.spawns.flatMap(({ x, y, kind, forms }) =>
      forms.map(({ type, maxHp, damage, draws, loot, active, passives }) => ({
        x,
        y,
        kind,
        type,
        maxHp,
        damage,
        draws,
        loot: loot.map(({ id, p }) => ({ id, p })),
        active,
        passives,
      })),
    ),
  });
}
for (const f of d.farms) await render({ asset: f.mapKey }, "farm-" + f.mapKey);
const defs = JSON.parse(
  fs.readFileSync("private/reports/" + pin + "/sets.json"),
).defs;
const sets = {};
for (const [id, item] of Object.entries(items)) {
  if (!item.set) continue;
  const def = defs[item.set];
  assert(def, "Missing set definition for " + id);
  const set = (sets[item.set] ??= {
    name: def.title,
    ids: [],
    thresholds: [...new Set(def.bonuses.map((b) => b.need))],
  });
  set.ids.push(id);
}
assert.deepEqual(Object.keys(sets).sort(), Object.keys(defs).sort());
for (const [id, set] of Object.entries(sets)) {
  assert(
    set.thresholds.every(
      (n) => Number.isSafeInteger(n) && n > 0 && n <= set.ids.length,
    ),
    id,
  );
  set.effects = defs[id].bonuses.map(({ kind, need, params, action }) => ({
    kind,
    need,
    action: typeof action === "string" ? action : undefined,
    who: params[0]?.replace(/^[\w$]+\./, ""),
    stat: params[1]?.replace(/^[A-Za-z_$][\w$]*\.|\x60/g, ""),
    op: params[2]?.match(/^[\w$]+\.(ADD|MUL|EXP)$/)?.[1],
    value: Number(params[3]) || undefined,
  }));
}
const mercs = JSON.parse(fs.readFileSync("private/merc-levels.json")).find(
  (x) => x.hash === pin,
).data;
const resources = Object.fromEntries(
  Object.entries(r.atlas.items)
    .filter(([id]) => !items[id] && !id.endsWith("Dummy"))
    .map(([id, t]) => [
      id,
      {
        name: t.title || id,
        tier: t.tier,
        sources: t.sources.map(({ creature, farms, raids }) => ({
          creature,
          farms,
          raids,
        })),
      },
    ]),
);
const live = JSON.parse(
  fs.readFileSync("private/publication-items.json", "utf8"),
);
assert.equal(live.snapshot, file);
assert.equal(Object.keys(live.records).length, 1047);
for (const [id, t] of Object.entries({ ...items, ...resources })) {
  const entry = live.records[id];
  assert.equal(t.name, entry.name || id, id);
  if (!t.icon) t.icon = await icon(entry.texture, id);
  assert(t.icon, id);
  if (entry.description) t.description = entry.description;
  if (Number.isFinite(entry.price)) t.price = entry.price;
}
const town = JSON.parse(fs.readFileSync("private/publication-town.json"));
assert.equal(town.snapshot, file);
const effects = read("questEffects");
assert.equal(effects.hash, pin);
const structures = town.buildings.map(
  ({ id, name, display, cost, max, description }) => ({
    id,
    name: display ?? name,
    cost,
    max: max < 100000 ? max : null,
    description,
  }),
);
const automation = town.ai.map(({ id, title, description, cost }) => ({
  id,
  title,
  description,
  cost,
}));
for (const key of ["up_max_energy", "up_raider_runspeed"]) {
  const match = Object.keys(r.frames).filter(
    (k) => k.split("/").at(-1) === key + ".png",
  );
  assert.equal(match.length, 1, key);
  assert(await icon(match[0], key));
}
for (const t of town.ai) await icon(t.texture, "ai-" + t.id);
const farmLoot = Object.values(r.atlas.items).flatMap((t) =>
  t.sources
    .filter((s) => s.farm)
    .map((s) => ({
      id: t.id,
      level: s.farm,
      creature: s.creature,
      weight: s.perDrawAllEligible,
    })),
);
const portraits = JSON.parse(
  fs.readFileSync("private/publication-portraits.json"),
);
assert.equal(portraits.hash, pin);
const farmPortraits = JSON.parse(
  fs.readFileSync("private/publication-farm-portraits.json"),
);
assert.equal(farmPortraits.hash, pin);
const locations = JSON.parse(
  fs.readFileSync("private/reports/" + pin + "/farm-locations.json"),
);
assert.equal(locations.asar, pin);
function farmDetails(key, index) {
  const row = locations.output[index],
    map = r.maps[key];
  assert.equal(row.level, index + 1);
  assert.equal(row.key, key);
  assert.equal(row.cap, row.slots);
  const points = (name) =>
    map.markers
      .filter((k) => k.properties.some((p) => p.name === name))
      .map((p) => [p.x, p.y]);
  assert.deepEqual([...row.spawns].sort(), points("spawn").sort());
  assert.deepEqual(
    row.enemies.map((t) => t.type),
    d.farms[index].monsterTypes,
  );
  const stats = ({ maxHp, damage, xpBounty, goldBounty, respawn }) => ({
    maxHp,
    damage,
    xpBounty,
    goldBounty,
    respawn,
  });
  for (const e of row.enemies) {
    assert(farmPortraits.frames[e.type]);
    assert.deepEqual(stats(e), stats(row.enemies[0]));
  }
  return {
    width: map.width,
    height: map.height,
    spawns: row.spawns,
    entrances: points("entrance"),
    cap: row.cap,
    ...stats(row.enemies[0]),
  };
}
const sprites = [];
const findAsset = (part) =>
  [...entries.keys()].find((k) => k.includes("/" + part + "-"));
const anim = JSON.parse(entries.get(findAsset("atlas-index")));
async function renderHead(id, { box, parts }) {
  const layers = [];
  for (const {
    frame: { rect: r, imageUrl },
    dx,
    dy,
  } of parts) {
    assert(entries.has("web/" + imageUrl));
    const input = await sharp(entries.get("web/" + imageUrl))
      .extract({ left: r.cutX, top: r.cutY, width: r.cutW, height: r.cutH })
      .rotate(r.rotated ? 270 : 0)
      .png()
      .toBuffer();
    layers.push({
      input,
      left: Math.round(dx - box.minX - r.srcW / 2 + r.offsetX),
      top: Math.round(dy - box.minY - r.srcH / 2 + r.offsetY),
    });
  }
  const portrait = await sharp({
    create: {
      width: Math.ceil(box.maxX - box.minX),
      height: Math.ceil(box.maxY - box.minY),
      channels: 4,
      background: "#00000000",
    },
  })
    .composite(layers)
    .png()
    .toBuffer();
  const output = sharp(portrait);
  if (id.startsWith("merc-"))
    output.trim({ background: "#00000000", threshold: 1, lineArt: true });
  await output.png().toFile(asset(id + ".png"));
}
for (const id of Object.keys(mercs))
  await renderHead("merc-" + id, portraits.mercs[id]);
for (const [id, v] of Object.entries({
  ...farmPortraits.frames,
  ...portraits.frames,
})) {
  if (v.portrait) {
    await renderHead("enemy-" + id, v.portrait);
    if (portraits.frames[id]) sprites.push(id);
    continue;
  }

  const legacy = v.texture === "creatures-legacy",
    atlas = anim["animations/" + v.texture] ?? anim["new_anims/" + v.texture];
  assert(legacy || atlas, v.texture);
  if (!legacy)
    assert.deepEqual(atlas.frames[v.frame].frame, {
      x: v.x,
      y: v.y,
      w: v.w,
      h: v.h,
    });
  const sheetFile = findAsset(
    legacy ? "creatures-legacy" : atlas.meta.image.split(".")[0],
  );
  assert(sheetFile);
  await sharp(entries.get(sheetFile))
    .extract({ left: v.x, top: v.y, width: v.w, height: v.h })
    .toBuffer()
    .then((buf) =>
      sharp(buf)
        .trim({ threshold: 1 })
        .png()
        .toFile(asset("enemy-" + id + ".png")),
    );
  if (portraits.frames[id]) sprites.push(id);
}
const mapSprites = {};
for (const [id, v] of Object.entries(portraits.frames)) {
  const icon = (v.portrait ? "body-" : "enemy-") + id;
  if (v.portrait) {
    assert(v.body?.startsWith("data:image/png;base64,"));
    await sharp(Buffer.from(v.body.split(",")[1], "base64"))
      .trim({ threshold: 1 })
      .png()
      .toFile(asset(icon + ".png"));
  }
  const { width, height } = await sharp(out + icon + ".png").metadata();
  assert(width > 1 && height > 1 && v.scale > 0 && v.sy > 0, id);
  mapSprites[id] = {
    icon,
    w: Math.round(width * v.scale * 100) / 100,
    h: Math.round(height * v.sy * 100) / 100,
  };
}
const pools = JSON.parse(fs.readFileSync("private/publication-pools.json"));
assert.equal(pools.hash, pin);
assert.equal(pools.checks, 689);
const lootTiers = JSON.parse(fs.readFileSync("private/loot-" + pin + ".json"));
assert.equal(lootTiers.asar, pin);
// The slots of the Scout Tower, in the order its window shows them.
const { tiers: scoutTower } = JSON.parse(
  fs.readFileSync("private/reports/" + pin + "/compendium-links.json"),
);
const buckets = [];
for (const [level, entries] of [
  ...Object.entries(pools.tiers),
  ["0", pools.globals],
]) {
  for (const [rarity, ids] of Object.entries(entries)) {
    for (const id of new Set(ids)) {
      assert(r.atlas.items[id]);
      buckets.push({
        level: Number(level),
        rarity,
        id,
        weight: ids.filter((x) => x === id).length,
        total: ids.length,
      });
    }
  }
}
const traderData = JSON.parse(
  fs.readFileSync("private/publication-traders.json"),
);
assert.equal(traderData.hash, pin);
const acquisition = JSON.parse(
  fs.readFileSync("private/publication-acquisition.json"),
);
assert.equal(acquisition.hash, pin);
for (const id of traderData.rows.Merchant)
  assert(acquisition.merchant.includes(id));
traderData.rows.Merchant = acquisition.merchant;
const traders = Object.entries(traderData.rows).map(([id, ids]) => {
  for (const item of ids) assert(r.atlas.items[item]);
  return { id, ids };
});
const mercBooks = Object.values(mercs).flatMap((m) =>
  m.eligible.map(({ id, owner, first, family, needs, tunes, adds }) => ({
    id,
    owner,
    first,
    family,
    skill: needs?.skill,
    requires: needs?.book,
    effects: [
      ...Object.entries(adds ?? {}),
      ...(tunes ?? []).flatMap((t) => Object.entries(t.options ?? {})),
    ]
      .filter(([, v]) => Number.isFinite(v))
      .map(([key, value]) => ({ key, value })),
  })),
);
assert.equal(new Set(mercBooks.map((b) => b.id)).size, 228);
const kits = Object.entries(mercs).map(([id, m]) => ({
  id,
  levels: m.kit.levels.map(
    ({ active, passive, auto, maxHp, damage, maxEnergy }) => ({
      active,
      passive,
      auto,
      maxHp,
      damage,
      maxEnergy,
    }),
  ),
}));
const labels = JSON.parse(fs.readFileSync("private/publication-names.json"));
assert.equal(labels.hash, pin);
const enemyNames = Object.fromEntries(
  [
    ...new Set([
      ...raids.flatMap((r) => r.spawns.map((s) => s.type)),
      ...d.farms.flatMap((f) => f.monsterTypes ?? []),
      ...Object.keys(d.loot),
    ]),
  ].map((id) => {
    const label = labels.names[id];
    assert(
      typeof label === "string" && label.length > 0 && !/copy\d/i.test(label),
      id,
    );
    return [id, label];
  }),
);
const abilities = Object.fromEntries(
  [...new Set(raids.flatMap((r) => r.spawns.map((s) => s.type)))].map((id) => {
    const titles = labels.abilities[id];
    assert(
      titles?.length && titles.every((t) => typeof t === "string" && t.length),
      id,
    );
    return [id, titles];
  }),
);
assert.equal(sprites.length, 110);
for (const raid of raids) {
  const { key, tier } = labels.raidIcons[raid.id];
  assert.equal(tier, lootTiers.rows.find((t) => t.id === raid.id).lootTier);
  assert(await icon(key, "raid-" + raid.id));
  raid.tier = tier;
}
const smiths = town.smiths.map(({ id, name, description, cost, max }) => ({
  id: id.replaceAll(" ", ""),
  name,
  description,
  cost,
  max,
}));
for (const [name, { rect: v, imageUrl }] of Object.entries(town.art)) {
  // The Cathedral's building plan is called BuildingPlanRedChurch.
  const id =
    name === "Red Church"
      ? "SmallRedChurch"
      : (town.buildings.find((b) => b.name === name)?.id.slice(12) ??
        name.replaceAll(" ", ""));
  const sheet = entries.get("web/" + imageUrl);
  assert(sheet, name);
  await sharp(sheet)
    .extract({ left: v.cutX, top: v.cutY, width: v.cutW, height: v.cutH })
    .rotate(v.rotated ? 270 : 0)
    .png()
    .toFile(asset("town-" + id + ".png"));
}
// Use the runtime atlas choice for each rank, including the 2x mercenary book sheet.
for (const [id, frame] of Object.entries(town.bookFrames)) {
  if (!id.startsWith("MercBook")) continue;
  const { data, info } = await sheet("web/" + frame.sheet);
  const scale = info.width / frame.width;
  assert(Number.isInteger(scale) && scale > 0);
  await sharp(data, { raw: info })
    .extract({
      left: frame.x * scale,
      top: frame.y * scale,
      width: frame.w * scale,
      height: frame.h * scale,
    })
    .png()
    .toFile(asset(id + ".png"));
}
for (const [pattern, name] of [[/\/brownLine-.*\.png$/, "brownLine.png"]]) {
  const matches = [...entries.keys()].filter((k) => pattern.test(k));
  assert.equal(matches.length, 1);
  fs.writeFileSync(asset(name), entries.get(matches[0]));
}
const mercNames = Object.fromEntries(
  [...entries]
    .filter(([k]) => /\/index-.*\.js$/.test(k))
    .flatMap(([, buf]) =>
      [
        ...buf
          .toString()
          .matchAll(
            /displayName:`([^`]+)`,family:`mercenary`,identification:`([^`]+)`/g,
          ),
      ]
        .filter((m) => mercs[m[2]])
        .map((m) => [m[2], m[1]]),
    ),
);
assert.deepEqual(Object.keys(mercNames).sort(), Object.keys(mercs).sort());
// Equipment has its rarity in the rules. Books and other items also have one,
// and the game colors their slots by it.
const rarities = Object.fromEntries(
  Object.entries(r.atlas.items)
    .filter(
      ([id, t]) =>
        t.rarity &&
        !d.variants[id] &&
        (resources[id] || (items[id] && items[id].kind !== "Equipment")),
    )
    .map(([id, t]) => [
      id,
      ["normal", "rare", "artifact", "uncommon"][t.rarity],
    ]),
);
const catalog = {
  mapSprites,
  mercNames,
  smiths,
  abilities,
  enemyNames,
  mercBooks,
  kits,
  traders,
  buckets,
  scoutTower,
  tierRoutes: lootTiers.rows.map(({ id, chainTier, lootTier, eligible }) => ({
    id,
    chainTier,
    lootTier,
    eligible,
  })),
  sprites,
  enchants: town.enchants.map(({ id, allowed, mods }) => ({
    id,
    allowed,
    mods: mods.map(({ attribute, value, operation }) => ({
      attribute,
      value,
      operation,
    })),
  })),
  resources,
  rarities,
  structures,
  automation,
  farmLoot,
  workers: read("workers").map(({ key, level, x, y }) => ({
    key,
    level,
    x,
    y,
  })),
  chain: effects.raids.map(({ raid, firstClearSlot, artifacts, unlocks }) => ({
    raid,
    firstClearSlot,
    // For each fight you win for the first time after a soft reset.
    artifacts,
    unlocks,
    quests: r.quests.links.raid[raid] ?? [],
  })),
  version: r.build.displayVersion,
  format: 4,
  build: r.build.build,
  items,
  raids,
  sets,
  farms: d.farms.map(
    ({ name, mapKey, monsterTypes, rewardItem, specificDrop }, index) => ({
      ...farmDetails(mapKey, index),
      name,
      mapKey,
      monsterTypes,
      rewardItem,
      drop: specificDrop?.name,
      chance: specificDrop?.probability,
    }),
  ),
  quests: r.quests.quests.map(
    ({
      id,
      title,
      description,
      previous,
      next,
      reward,
      scroll,
      claim,
      raid,
    }) => ({
      id,
      title,
      description,
      previous,
      next,
      items: reward.items,
      scroll,
      raid,
      pick: claim?.pick,
      gold: claim?.gold,
      claimItems: claim?.items,
      raider: claim?.raider,
    }),
  ),
  recipes: r.recipes.map(({ id, cost, once }) => ({
    id,
    once,
    gold: cost.gold,
    artifacts: cost.artifacts,
    items: cost.items.map(({ item, count }) => ({ item, count })),
  })),
  buildings: r.strategyBuildings.map(({ name, tiers, gates }) => ({
    name,
    unlocks: Object.entries(gates).map(([feature, tier]) => ({
      feature,
      tier,
    })),
    tiers: tiers.map(({ tier, gold, items }) => ({
      tier,
      gold,
      items: items.map(({ item, count }) => ({ item, count })),
    })),
  })),
  guild: r.guild.map(({ key, name, desc, levels, prices }) => ({
    key,
    name,
    desc,
    levels,
    prices: prices.map((row) =>
      row.map(({ kind, amount, item }) => ({ kind, amount, item })),
    ),
  })),
};
assert.deepEqual(
  [
    raids.length,
    catalog.farms.length,
    Object.keys(d.gear).length,
    Object.keys(d.books).length,
    Object.keys(sets).length,
  ],
  [28, 67, 557, 78, 15],
);
await uiIcons(textures(entries), (name, bytes) =>
  fs.writeFileSync(asset(name), bytes),
);
const logos = [...entries.keys()].filter(
  (k) => k.includes("/logo/idle-raiders-logo-wide@2x-") && k.endsWith(".png"),
);
assert.equal(logos.length, 1);
fs.writeFileSync(asset("idle-raiders-logo.png"), entries.get(logos[0]));
fs.copyFileSync("private/raid-view.png", asset("Crypt.png"));
for (const [i, name] of ["Warrior", "priest", "archer", "mage"].entries())
  await sharp("private/crypt-portraits.png")
    .extract({ top: 48 * i + 9, left: 5, width: 34, height: 34 })
    .png()
    .toFile(asset("ui-" + name + ".png"));
for (const [id, v] of Object.entries(d.variants)) {
  assert.equal(v.kind, "gear");
  const mods = v.modifiers.map(({ attribute, value, operation }) => {
    const key = Object.keys(d.scaling.attrs).find(
      (k) => d.scaling.attrs[k] === attribute,
    );
    assert(key && operation === 1);
    return [key, value, "ADD"];
  });
  const rarity = Object.values(d.gear).find(
    (g) => g.rarity && r.atlas.items[g.id]?.rarity === v.rarity,
  )?.rarity;
  assert(rarity);
  items[id] = {
    name: v.title,
    icon: id,
    kind: "Equipment",
    allowed: r.equipmentRules[id].allowed,
    rarity,
    mods,
    price: v.price,
    unique: r.equipmentRules[id].unique,
    options: {},
    variantOf: v.from,
  };
  delete resources[id];
}
assert(await icon("new_ui/brownRect.png", "brownRect"));
catalog.cards = Object.fromEntries(
  Object.keys({ ...items, ...resources })
    .filter((id) => id !== "QuestionMark")
    .map((id) => {
      const rows = town.cards[id];
      assert(rows?.length, id);
      return [
        id,
        rows
          .filter(
            (r) =>
              !r.reveal &&
              !/^(Hold Alt for more info|\(double click to use\))$/i.test(
                r.text.trim(),
              ),
          )
          .map(({ text, size, color, itemCard, card, emphasis }, n) => {
            const info = itemCard ?? card;
            return {
              text: text.trim(),
              size,
              plate: card?.icon?.plate?.match(/rarity-(\w+)/)?.[1],
              color: "#" + color.toString(16).padStart(6, "0"),
              part: info?.part ?? (n === 0 ? "title" : (emphasis ?? "line")),
              label: info?.label,
              value: info?.label
                ? Array.isArray(info.value)
                  ? info.value.map((t) => t.text).join("")
                  : info.value
                : undefined,
            };
          }),
      ];
    }),
);
const boosts = [...entries]
  .filter(([k]) => /\/index-.*\.js$/.test(k))
  .flatMap(([, buf]) => [
    ...buf
      .toString()
      .matchAll(
        /name:`((?:Gold|XP)Boost\w+)`,title:`[^`]+`,rarity:[^,]+,kind:`(gold|xp)`,bonus:([.0-9]+),duration:(\d+)/g,
      ),
  ]);
assert.equal(boosts.length, 6);
for (const [, id, kind, bonus, duration] of boosts) {
  const hours = Number(duration) / 3600;
  const text =
    "+" +
    Number(bonus) * 100 +
    "% " +
    (kind === "xp" ? "XP" : "gold") +
    " for " +
    hours +
    (hours === 1 ? " hour" : " hours") +
    " of online play.";
  resources[id].description =
    text + " The timer pauses offline. Multiple boosts add together.";
  catalog.cards[id].splice(3, 0, {
    text,
    size: 22,
    color: "#05c807",
    part: "line",
  });
}
const json = JSON.stringify(catalog);
assert(
  !/s_subsystems|s_gameVersion|\/Users\/|\.asar|\.cjs|<script|__proto__/i.test(
    json,
  ),
);
fs.writeFileSync("../compendium/src/catalog.json", json);
import { createHash } from "node:crypto";
const hash = (bytes) => createHash("sha256").update(bytes).digest("hex");
// The enemy guide emits the remaining textures and verifies the complete directory.
for (const name of assets) assert.ok(fs.existsSync(out + name), name);
await import("./verified.mjs");
assert.equal(JSON.parse(fs.readFileSync("private/defaults.json")).hash, pin);
fs.copyFileSync("private/wisdom.json", "../compendium/src/wisdom.json");
const release = {
  version: catalog.version,
  format: catalog.format,
  build: catalog.build,
  catalog: hash(json),
  verified: hash(fs.readFileSync("../compendium/src/verified.json")),
  wisdom: hash(fs.readFileSync("../compendium/src/wisdom.json")),
  art: Object.fromEntries(
    [...assets].sort().map((f) => [f, hash(fs.readFileSync(out + f))]),
  ),
};
fs.writeFileSync(
  "../compendium/release.json",
  JSON.stringify(release, null, 2) + "\n",
);
console.log(
  Object.entries(catalog).map(([k, v]) => [k, Object.keys(v).length]),
  world.info,
);
