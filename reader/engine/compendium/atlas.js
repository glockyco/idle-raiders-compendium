import assert from "node:assert/strict";
import { mainSources, mainTables } from "../loot.js";
export function placements(r, m) {
  const bosses = {},
    trash = [];
  for (const { x, y, properties } of m.markers)
    for (const { name, value } of properties) {
      if (name === "enemy") trash.push({ ...JSON.parse(value), x, y });
      else if (
        ![
          "entrance",
          "tankspot",
          "cameraStart",
          "camera",
          "spawn",
          "group",
          "crystals",
        ].includes(name)
      )
        (bosses[name] ??= []).push({ x, y });
    }
  Object.assign(bosses, r.placement?.bosses);
  const guards = (r.placement?.trash ?? trash).map(
    ({ x, y, type, group }, index) => ({
      x,
      y,
      type,
      index,
      guardGroup: group,
      kind: "guard",
    }),
  );
  const unused = Object.entries(bosses)
    .flatMap(([type, list]) => list.map((point) => ({ ...point, type })))
    .sort((a, b) => a.x - b.x || a.y - b.y);
  const encounters = r.groups.flatMap((list, group) =>
    list
      .filter((type) => r.bossTypes.includes(type))
      .map((type) => {
        const i = unused.findIndex((p) => p.type === type);
        assert(i >= 0, "No distinct spawn " + type);
        return { ...unused.splice(i, 1)[0], group, kind: "boss" };
      }),
  );
  return { spawns: [...guards, ...encounters], unused };
}
export function matchSpawns(spawns, monsters, tile) {
  assert.equal(spawns.length, monsters.length);
  const live = [...monsters];
  return spawns.map((p) => {
    const hits = live.filter(
      (v) =>
        v.type === p.type &&
        Math.hypot(v.x - (p.x + 0.5) * tile, v.y - (p.y + 0.5) * tile) <
          tile / 2,
    );
    assert.equal(hits.length, 1, JSON.stringify(p));
    return live.splice(live.indexOf(hits[0]), 1)[0];
  });
}
export function verifyTable(entry, live, aliases, ids) {
  const rows = (entry?.table ?? []).map(({ item, probability }) => {
    const id = Object.hasOwn(aliases, item) ? aliases[item] : item;
    assert(ids.has(id), item);
    return { id, p: probability, sourceId: item };
  });
  assert.deepEqual(
    live.loot,
    rows.map(({ id, p }) => ({ id, p })),
    live.type,
  );
  if (entry) assert.equal(live.draws, entry.droppedItems, live.type);
  return rows;
}
export function assemble({ build, data, maps }, read) {
  const { facts, catalog, tiers } = read("compendium-links"),
    { usedAliases: aliases } = read("loot-check");
  assert.equal(facts.asar, build.asar);
  assert.deepEqual(facts.unresolved, []);
  const items = Object.fromEntries(
    catalog.map(({ drops, ...item }) => [item.id, { ...item, sources: [] }]),
  );
  const ids = new Set(Object.keys(items)),
    tables = mainTables(data),
    raids = {},
    creatures = {},
    routes = [],
    extra = [],
    unplaced = [];
  const phase = read("wood-log-phase");
  assert.equal(phase.asar, build.asar);
  for (const r of data.raidList) {
    const map = maps[r.mapAsset ?? r.map],
      live = read("populations/" + r.id);
    assert.equal(live.asar, build.asar);
    assert.equal(live.id, r.id);
    assert.deepEqual(live.missing, []);
    const { spawns, unused } = placements(
      { ...r, bossTypes: live.bossTypes },
      map,
    );
    assert.deepEqual(
      spawns
        .filter((p) => p.kind === "boss")
        .map((p) => p.type)
        .sort(),
      live.bossTypes.filter((k) => !live.doNotSpawn.includes(k)).sort(),
      r.id,
    );
    const matched = matchSpawns(spawns, live.monsters, map.tile);
    const raid = (raids[r.id] = {
      groups: r.groups,
      deferred: live.doNotSpawn,
      name: r.name,
      map: r.map,
      asset: r.mapAsset ?? r.map,
      width: map.width,
      height: map.height,
      tile: map.tile,
      unused,
      spawns,
      items: [],
    });
    for (const [i, p] of spawns.entries()) {
      const v = matched[i];
      assert.equal(
        v.family,
        p.kind === "boss" ? "boss" : "raidmonster",
        p.type,
      );
      p.forms = [
        v,
        ...(r.id === "TheManlyRaid2" && p.type === "raid_woodLog"
          ? [phase.detail]
          : []),
      ].map((form, j) => {
        const definition = j ? phase.definition : p.type;
        const loot = verifyTable(tables[definition], form, aliases, ids);
        const key = r.id + "/" + i + "/" + j;
        (creatures[definition] ??= []).push(key);
        for (const { id } of loot)
          if (!raid.items.includes(id)) raid.items.push(id);
        const { x, y, ...rest } = form;
        return { ...rest, key, definition, loot };
      });
    }
  }
  for (const [sourceId, entries] of Object.entries(mainSources(tables, data))) {
    const id = aliases[sourceId] ?? sourceId;
    assert(ids.has(id), sourceId);
    for (const d of entries) {
      const refs = d.farm ? [] : (creatures[d.creature] ?? []);
      const raidIds = [...new Set(refs.map((k) => k.split("/")[0]))];
      const farms = d.farm
        ? [d.farm]
        : data.farms.flatMap((f, i) =>
            f.monsterTypes.includes(d.creature) ? [i + 1] : [],
          );
      if (!refs.length && !farms.length) {
        unplaced.push({ id, creature: d.creature });
        continue;
      }
      const route = { ...d, sourceId, refs, raids: raidIds, farms };
      items[id].sources.push(route);
      const native =
        catalog
          .find((c) => c.id === id)
          .drops.find((t) => t.creature === d.creature)?.raids ?? [];
      for (const raid of raidIds) {
        const row = { id, raid, creature: d.creature };
        routes.push(row);
        if (!native.includes(raid)) extra.push(row);
      }
    }
  }
  for (const v of catalog)
    for (const d of v.drops)
      for (const raid of d.raids)
        assert(
          routes.some(
            (t) =>
              t.id === v.id && t.creature === d.creature && t.raid === raid,
          ),
          JSON.stringify([v.id, raid, d.creature]),
        );
  for (const [raid, r] of Object.entries(raids))
    for (const id of r.items)
      assert(
        items[id].sources.some((s) => s.raids.includes(raid)),
        id,
      );
  const all = Object.values(raids);
  const counts = {
    raids: all.length,
    spawns: all.flatMap((r) => r.spawns).length,
    forms: Object.values(creatures).flat().length,
    unused: all.flatMap((r) => r.unused).length,
    routes: routes.length,
    extra: extra.length,
    distinctItems: new Set(routes.map((v) => v.id)).size,
    multiRaid: Object.values(items).filter(
      (v) => new Set(v.sources.flatMap((d) => d.raids)).size > 1,
    ).length,
  };
  assert.deepEqual(unplaced.map((v) => v.creature + "/" + v.id).sort(), [
    "botanist_copy1/Tier12ArtifactMageItem3",
    "botanist_copy1/Tier12ArtifactWarriorItem2",
    "botanist_copy1/Tier12ItemSetPriest",
  ]);
  return {
    build,
    counts,
    unplaced,
    aliases,
    extra,
    items,
    tiers,
    raids,
    creatures,
  };
}
