import { peltMaps } from "./pelt-maps.mjs";
import { inspect, snapshot, candidate } from "../runtime.js";
import { restore } from "../archive.js";
import assert from "node:assert/strict";
import fs from "node:fs";
const read = (path) => JSON.parse(fs.readFileSync("private/" + path + ".json"));
const hash = restore(snapshot).meta.asar;
const decoded = "decoded/" + hash + "/";
const { raidList } = read(decoded + "data");
const { raids } = read(decoded + "atlas");
const mercs = read("merc-levels").find((row) => row.hash === hash).data;
const mercBooks = Object.values(mercs).flatMap((m) => m.eligible);
const records = read("publication-items");
assert.equal(records.snapshot, snapshot);
const types = [
  ...new Set(
    raidList.flatMap(({ id }) =>
      raids[id].spawns.flatMap((s) => s.forms.map((f) => f.type)),
    ),
  ),
];
const owners = Object.keys(mercs);
const live = await inspect((p) =>
  p.evaluate(
    ({ types, owners }) => {
      const extra = types.flatMap((type) =>
        lab.extra(type).map(({ item, chance, amount }) => ({
          type,
          id: item.name,
          chance,
          amount,
        })),
      );
      const wood = lab.creatureLoot("centuryv08");
      const summon = wood?.table.map(({ item, probability }) => ({
        id: item.name,
        weight: probability,
      }));
      const all = lab.books();
      const pools = Object.fromEntries(
        owners.map((k) => [
          k,
          lab.unlockedBooks(lab.ownBooks(k), (id) => id === k),
        ]),
      );
      return {
        pelts: lab.pelts.map(({ item, pelts, leather }) => ({
          item,
          pelts,
          leather,
          events: Object.values(lab.events)
            .filter((e) =>
              e.side?.finds?.some((f) => f.item === item && f.chance > 0),
            )
            .map((e) => e.title),
        })),
        starting: lab.item("SkillbookFireballActive")?.name,
        buildings: lab.structures().map(({ name }) => ({
          id: lab.planId(name),
          name,
          via: lab.buildingUnlock(name),
          kind: lab.planKind(name),
        })),
        merchant: lab.vendor(),
        plans: types.flatMap((type) =>
          lab.buildingDrops(type).map((b) => ({
            type,
            id: lab.planId(b.building),
            chance: b.chance,
          })),
        ),
        extra,
        summon,
        pools,
        all,
        config: lab.bookConfig(),
        prices: Object.fromEntries(all.map((id) => [id, lab.bookPrice(id)])),
        cooldown: lab.tune("gainWisdomCooldownSec"),
        priest: lab.tune("priestTentStacks"),
      };
    },
    { types, owners },
  ),
);
console.log(
  live.extra.length,
  live.summon,
  live.config,
  live.all.length,
  live.priest,
  live.cooldown,
);
if (snapshot === candidate) {
  const routes = await inspect((p) => p.evaluate(peltMaps), candidate);
  for (const old of live.pelts) {
    const next = routes.find((r) => r.item === old.item);
    assert(next.events.length);
    for (const title of old.events)
      assert(next.events.some((e) => e.title === title));
  }
  live.pelts = routes;
}
assert.deepEqual(new Set(live.all), new Set(mercBooks.map((b) => b.id)));
for (const k of owners)
  assert.deepEqual(
    new Set(live.pools[k]),
    new Set(mercBooks.filter((b) => b.owner === k).map((b) => b.id)),
    k,
  );
for (const [id, n] of Object.entries(live.prices))
  assert.equal(records.records[id].price, n, id);
assert.equal(live.summon.length, 5);
assert(live.extra.length > 20);
for (const { id } of live.extra) assert(records.records[id], id);
fs.writeFileSync(
  "private/publication-acquisition.json",
  JSON.stringify({ hash, ...live }),
);
