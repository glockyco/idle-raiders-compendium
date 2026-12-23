import fs from "node:fs";
import assert from "node:assert/strict";
import { restore, sha } from "./archive.js";
import { definitions } from "./definitions.js";

import { fileURLToPath } from "node:url";

export function mapInfo(m) {
  const special = m.layers.find((l) => l.name === "special"),
    markers = [];
  for (const [index, raw] of (special?.data ?? []).entries()) {
    const gid = raw & 0x0fffffff;
    if (!gid) continue;
    const set = m.tilesets.findLast((t) => t.firstgid <= gid);
    const properties = set?.tiles?.find(
      (t) => t.id === gid - set.firstgid,
    )?.properties;
    if (properties)
      markers.push({
        x: index % m.width,
        y: Math.floor(index / m.width),
        properties,
      });
  }
  return {
    width: m.width,
    height: m.height,
    tile: m.tilewidth,
    layers: m.layers.map((l) => l.name),
    markers,
  };
}
export function equipmentBonus(base, level, step) {
  assert(Number.isSafeInteger(level) && level >= 0);
  return base + base * level * step;
}
export function extract(snapshot) {
  const { entries, meta } = restore(snapshot);
  const bundle = [...entries.keys()].filter((k) =>
    /^web\/assets\/index-[^/]+\.js$/.test(k),
  );
  assert.equal(bundle.length, 1);
  const settings = [...entries.keys()].filter((k) =>
    /^web\/assets\/workshop-roster-[^/]+\.js$/.test(k),
  );
  assert.equal(settings.length, 1);
  const raw = entries.get(bundle[0]),
    { data, rules } = definitions(
      raw.toString(),
      entries.get(settings[0]).toString(),
    );
  const rigs = [...entries.keys()].filter(
    (k) => k.includes("/rigs/basic_humanoid.rig-") && k.endsWith(".json"),
  );
  assert.equal(rigs.length, 1);
  const rig = JSON.parse(entries.get(rigs[0]));
  data.animationHits = Object.fromEntries(
    rig.animations.flatMap((a) => {
      const times = a.events?.find((e) => e.name === "hitpoint")?.times;
      return times?.length ? [[a.name, times.at(-1) / 1000]] : [];
    }),
  );
  const version = JSON.parse(entries.get("web/version.json"));
  const maps = {},
    frames = {},
    inventory = {};
  for (const [key, bytes] of entries) {
    inventory[key] = { bytes: bytes.length, sha256: sha(bytes) };
    if (key.startsWith("web/assets/maps/") && key.endsWith(".json")) {
      const id = key
        .slice("web/assets/maps/".length)
        .replace(/-[\w-]{8}\.json$/, "");
      assert(!maps[id], id);
      maps[id] = { file: key, ...mapInfo(JSON.parse(bytes)) };
    }
    if (key.includes("/atlases/") && key.endsWith(".json")) {
      const atlas = JSON.parse(bytes);
      const image = key.replace(/-[^/]+\.json$/, "");
      const sheet = [...entries.keys()].find(
        (k) => k.startsWith(image + "-") && /\.(webp|png)$/.test(k),
      );
      assert(sheet, key);
      for (const [id, f] of Object.entries(atlas.frames)) {
        const { x, y, w, h } = f.frame;
        assert(
          x >= 0 &&
            y >= 0 &&
            x + w <= atlas.meta.size.w &&
            y + h <= atlas.meta.size.h,
          id,
        );
        (frames[id] ??= []).push({ sheet, ...f });
      }
    }
  }
  const sources = {};
  for (const [creature, rows] of Object.entries(data.loot))
    for (const { item, probability } of rows)
      (sources[item] ??= []).push({ creature, weight: probability });
  const equipment = { ...data.gear, ...data.variants };
  const missingArt = Object.keys(equipment).filter(
    (k) => !frames[equipment[k].texture],
  );
  const tomb = data.raidList.find((r) => r.id === "TombOfThePharao");
  const map = maps[tomb.map],
    cleaver = data.gear.Tier7UncommonWarriorSword;
  const pharao = map.markers.find((m) =>
    m.properties.some((p) => p.name === "pharao"),
  );
  const laser = (o) =>
    o.activeSkills.find((s) => s.name === "PharaoLaser").options;
  const wair = [0, 5, 10].map((level) => ({
    level,
    damage: equipmentBonus(
      cleaver.modifiers.find(([k]) => k === "DAMAGE")[1],
      level,
      data.wair.step,
    ),
  }));
  const example = {
    tomb,
    pharao,
    baseLaser: laser(data.bosses.pharao),
    encounterLaser: laser(data.overrides.pharao.fields),
    cleaver,
    art: frames[cleaver.texture],
    baseSources: sources[cleaver.id],
    wair,
    contract: data.contract,
  };
  assert(pharao && example.art && example.baseSources?.length);
  const audit = {
    equipment: Object.keys(equipment).length,
    missingArt,
    maps: Object.keys(maps).length,
    raids: data.raidList.length,
    groups: data.raidList.flatMap((r) => r.groups ?? []).length,
    farms: data.farms.length,
    lootRows: Object.values(data.loot).flat().length,
    missingGroups: data.raidList.filter((r) => !r.groups).map((r) => r.id),
    unresolvedExpressions:
      JSON.stringify(data).match(/"unresolved":/g)?.length ?? 0,
  };
  return {
    result: {
      build: { ...meta, ...version, bundle: bundle[0], bundleHash: sha(raw) },
      audit,
      example,
      data,
      sources,
      maps,
      frames,
      inventory,
    },
    rules,
  };
}
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const archive = process.env.STEAM_ARCHIVE;
  const { result } = extract(archive);
  const dir = "private/reports/" + result.build.asar;
  fs.mkdirSync(dir, { recursive: true });
  for (const [k, v] of Object.entries(result))
    fs.writeFileSync(
      dir + "/" + k + ".json",
      JSON.stringify(v, null, 2) + "\n",
    );
  console.log(archive, dir, result.audit);
}
