import { inspect, snapshot } from "../runtime.js";
import { restore } from "../archive.js";
import { parseExpressionAt } from "acorn";
import assert from "node:assert/strict";
import fs from "node:fs";
import { roster } from "../progression/mercenaries.js";
function definitions(js) {
  const start = js.indexOf("{MercBookBoneFrenzy:{item:");
  assert(start > 0);
  const table = parseExpressionAt(js, start, { ecmaVersion: "latest" })
    .expressions[0];
  const knobs = new Set(
    [...js.matchAll(/(MercBook\w+):\{knobs:/g)].map((v) => v[1]),
  );
  assert(js.slice(table.end, table.end + 100).includes("[0,3,1]"));
  assert(
    js
      .slice(table.end, table.end + 100)
      .includes("[`Common`,`Uncommon`,`Rare`]"),
  );
  const out = [];
  for (const p of table.properties) {
    const key = p.key.name;
    const obj = Object.fromEntries(
      p.value.properties.map((x) => [x.key.name, x.value]),
    );
    const str = (x) => x?.quasis?.[0].value.cooked;
    assert.equal(str(obj.item), key);
    const shared =
      obj.shared?.operator === "!" && obj.shared.argument.value === 0;
    const merc = str(obj.merc) ?? null;
    const initial = obj.rarity?.value;
    const family = str(obj.family) ?? key;
    for (const [i, suffix] of ["Common", "Uncommon", "Rare"].entries()) {
      const rarity = [0, 3, 1][i];
      if (!knobs.has(key) && initial !== rarity) continue;
      out.push({
        id: key + (rarity === initial ? "" : suffix),
        family,
        merc,
        shared,
        rarity,
      });
    }
  }
  return out;
}
for (const src of [snapshot]) {
  const { entries, meta } = restore(src);
  const js = [...entries]
    .find(([k]) => /^web\/assets\/index-[^/]+\.js$/.test(k))[1]
    .toString();
  const spec = definitions(js);
  console.log(spec.length, new Set(spec.map((v) => v.family)).size);
  const result = await inspect(
    (page) =>
      page.evaluate(
        ({ roster, spec }) => {
          const s = lab.scene,
            x = s.mercExpertise(),
            inv = s.inventorySystem;
          const keys = [...lab.items.keys()]
            .filter((k) => k.startsWith("MercBook"))
            .sort();
          const actual = [],
            pairs = [],
            transactions = [];
          for (const id of roster) {
            const valid = keys.filter((k) => s.mercBookCanAccept(id, k, 0));
            for (const key of valid) {
              x.setBook(id, 0, key);
              const [book] = x.readBooks(id);
              let first = null;
              for (let level = 1; level <= 101; level++) {
                x.setLevel(id, level);
                if (x.workingBooks(id).length) {
                  first = level;
                  break;
                }
              }
              x.setLevel(id, 1);
              const {
                item,
                merc,
                shared,
                rarity,
                family,
                title,
                needs,
                tunes,
                adds,
              } = book;
              actual.push({
                owner: id,
                first,
                id: item,
                merc: merc ?? null,
                shared: !!shared,
                rarity,
                family: family ?? item,
                title,
                needs,
                tunes,
                adds,
              });
              const block = valid.filter((k) => !s.mercBookCanAccept(id, k, 1));
              const replace = valid.filter(
                (k) => !s.mercBookCanAccept(id, k, 0),
              );
              const selections = [];
              for (const second of valid) {
                if (block.includes(second)) continue;
                x.setBook(id, 1, second);
                const phases = [1, 9, 10, 24, 25, 49, 50, 100].map((level) => {
                  x.setLevel(id, level);
                  const enabled = x.workingBooks(id).map((v) => v.item);
                  return (
                    Number(enabled.includes(key)) +
                    2 * Number(enabled.includes(second))
                  );
                });
                selections.push([second, phases.join("")]);
              }
              x.setBook(id, 1, null);
              x.setLevel(id, 1);
              pairs.push({ id, key, block, replace, selections });
              x.setBook(id, 0, null);
            }
            for (const key of valid) {
              const one = s.loadout.createItemByName(key);
              const start = inv.count(key);
              inv.add(one);
              const put = s.mercBookPut(id, one, 0);
              const active = x.books(id).slice();
              const occupied = inv.count(key);
              const swap = s.mercBookSwap(id, 0, 1);
              const moved = x.books(id).slice();
              const take = s.mercBookTakeOut(id, 1);
              const end = inv.count(key);
              transactions.push({
                id,
                key,
                put,
                active,
                occupied,
                swap,
                moved,
                take,
                start,
                end,
              });
              inv.removeOneOf(one);
            }
          }
          return { keys, actual, pairs, transactions };
        },
        { roster, spec },
      ),
    src,
  );
  fs.writeFileSync(
    (process.env.IR_COVERAGE ?? process.env.IR_OBSERVATIONS) +
      "/" +
      meta.asar +
      "/merc-books.json",
    JSON.stringify({ spec, ...result }),
  );
  assert.deepEqual(result.keys, spec.map((v) => v.id).sort());
  assert.equal(new Set(spec.map((v) => v.family)).size, 76);
  const levels = {
    HolyWarriorRage: 50,
    MightyBlow: 10,
    SpawnMonsterWave: 25,
    "SpawnMonsterWave:skeletonMage": 50,
    DisarmActive: 10,
    HitStreakPassive: 1,
    AOEHealPassive: 50,
    EarthShatterAOE: 10,
    AOEDamagePassive: 1,
    ExplosionArrow: 25,
    MultipleProjectilesPassive: 10,
    FocusedShot: 1,
    MarkEnemy: 25,
    Teleport: 10,
    HattoriPoison: 25,
  };
  const allowed = (id) => spec.filter((v) => v.shared || v.merc === id);
  const actual = new Map(result.actual.map((v) => [v.owner + "/" + v.id, v]));
  for (const id of roster)
    for (const v of allowed(id)) {
      const row = actual.get(id + "/" + v.id);
      assert(row);
      for (const k of Object.keys(v)) assert.equal(row[k], v[k], v.id);
      const req = row.needs;
      assert.equal(
        row.first,
        req?.book ? null : req ? levels[req.skill] : 1,
        v.id,
      );
    }
  assert.equal(result.actual.length, 324);
  assert.equal(result.pairs.length, 324);
  assert.equal(result.transactions.length, 324);
  let total = 0;
  for (const { id, key, block, replace, selections } of result.pairs) {
    const first = actual.get(id + "/" + key);
    const denied = allowed(id)
      .filter((v) => v.family === first.family)
      .map((v) => v.id)
      .sort();
    assert.deepEqual(block, denied);
    assert.deepEqual(replace, []);
    assert.deepEqual(
      selections.map((v) => v[0]),
      allowed(id)
        .map((v) => v.id)
        .filter((k) => !denied.includes(k))
        .sort(),
    );
    for (const [next, phases] of selections) {
      const second = actual.get(id + "/" + next);
      const active = (v, other, level) =>
        v.first !== null
          ? level >= v.first
          : v.needs.book === other.family &&
            other.first !== null &&
            level >= other.first;
      const expected = [1, 9, 10, 24, 25, 49, 50, 100]
        .map(
          (level) =>
            Number(active(first, second, level)) +
            2 * Number(active(second, first, level)),
        )
        .join("");
      assert.equal(phases, expected, key + "/" + next);
      total++;
    }
  }
  for (const t of result.transactions) {
    assert(t.put && t.swap && t.take);
    assert.deepEqual(t.active, [t.key, null]);
    assert.deepEqual(t.moved, [null, t.key]);
    assert.equal(t.occupied, t.start);
    assert.equal(t.end, t.start + 1);
  }
  console.log(
    meta.asar.slice(0, 8),
    total,
    "ordered pairs",
    total * 8,
    "level states",
  );
}
