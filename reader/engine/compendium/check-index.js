import { inspect, snapshot } from "../runtime.js";
import { extract } from "../extract.js";
import { mainSources, mainTables } from "../loot.js";
import assert from "node:assert/strict";
import fs from "node:fs";
for (const source of [snapshot]) {
  const {
    result: { build, data },
  } = extract(source);
  const out = await inspect(
    (page) =>
      page.evaluate(() => {
        const c = lab.scene.compendiumSystem;
        const tiers = Object.fromEntries(
          [...c.tierItemMap.keys()].map((k) => [k, c.getTierBuckets(k)]),
        );
        const records = [...lab.items].map(([id, t]) => ({
          id,
          title: t.title,
          rarity: t.rarity ?? 0,
          declared: t.tier ?? null,
          tier: c.getTierForItem(id) ?? null,
          lore: c.raidLoreFor(id),
          first: c.lootToCreature.get(id) ?? null,
        }));
        const raids = Object.fromEntries(
          [...c.creatureToRaid.keys()].map((id) => [
            id,
            c.getRaidsForCreature(id),
          ]),
        );
        for (const { id } of records) {
          c.markItemFound(id);
          c.markItemFound(id);
        }
        const saved = c.serialize();
        c.deserialize([]);
        const cleared = c.getFoundItemNames();
        c.deserialize(saved);
        return { tiers, records, raids, cleared, found: c.getFoundItemNames() };
      }),
    source,
  );
  assert.deepEqual(out.cleared, []);
  const tiers = new Map(),
    raidsByName = new Map(data.raidList.map((v) => [v.name, v]));
  for (const [tier, buckets] of Object.entries(out.tiers))
    for (const [rarity, keys] of Object.entries(buckets))
      for (const id of keys) {
        assert(!tiers.has(id), id);
        tiers.set(id, { tier: Number(tier), rarity });
      }
  assert.deepEqual([...tiers.keys()].sort(), out.found.sort());
  const sources = mainSources(mainTables(data), data);
  const catalog = [],
    byRaid = {},
    unresolved = [];
  for (const v of out.records) {
    assert.equal(v.tier, v.declared > 0 ? v.declared : null, v.id);
    if (v.tier)
      assert.deepEqual(
        tiers.get(v.id),
        {
          tier: v.tier,
          rarity: ["common", "rare", "artifact", "uncommon"][v.rarity],
        },
        v.id,
      );
    assert.equal(v.lore, v.first ? (out.raids[v.first]?.[0] ?? "") : null);
    const drops = (sources[v.id] ?? []).map((d) => {
      const names = d.farm ? [] : (out.raids[d.creature] ?? []);
      const raids = names.flatMap((name) => {
        const matches = data.raidList.filter((r) => r.name === name);
        if (matches.length !== 1) {
          unresolved.push({ item: v.id, creature: d.creature, name });
          return [];
        }
        return [matches[0].id];
      });
      const farms = d.farm
        ? [d.farm]
        : data.farms.flatMap((f, i) =>
            f.monsterTypes.includes(d.creature) ? [i + 1] : [],
          );
      for (const raid of raids)
        (byRaid[raid] ??= []).push({ id: v.id, creature: d.creature });
      return { ...d, raids, farms };
    });
    catalog.push({ ...v, drops });
  }
  for (const [raid, items] of Object.entries(byRaid))
    for (const { id, creature } of items)
      assert(
        catalog
          .find((v) => v.id === id)
          .drops.some((d) => d.creature === creature && d.raids.includes(raid)),
      );
  const more = catalog.filter(
    (t) => new Set(t.drops.flatMap((d) => d.raids)).size > 1,
  );
  const facts = {
    asar: build.asar,
    registered: catalog.length,
    tiered: tiers.size,
    withSources: catalog.filter((v) => v.drops.length).length,
    moreThanOneRaid: more.length,
    creatures: Object.keys(out.raids).length,
    unresolved,
  };
  console.log(
    build.displayVersion,
    facts,
    more.slice(0, 4).map((v) => v.id),
  );
  fs.writeFileSync(
    "private/reports/" + build.asar + "/compendium-links.json",
    JSON.stringify({ facts, catalog, byRaid, tiers: out.tiers }, null, 2),
  );
}
