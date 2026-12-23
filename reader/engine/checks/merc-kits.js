import { inspect, snapshot } from "../runtime.js";
import { restore } from "../archive.js";
import assert from "node:assert/strict";
import fs from "node:fs";
import { roster } from "../progression/mercenaries.js";
for (const src of [snapshot]) {
  const { meta } = restore(src);
  const result = await inspect(
    (page) =>
      page.evaluate((roster) => {
        const s = lab.scene,
          x = s.mercExpertise(),
          m = s.mercenarySystem;
        const keys = [...lab.items.keys()]
          .filter((k) => k.startsWith("MercBook"))
          .sort();
        const rows = [];
        for (const id of roster) {
          const body = s.spawnMercenary(m.getMercenary(id).def, 2, 2).creature;
          const record = () => ({
            active: body.activeAbilities.map((v) => v.name),
            passive: body.passivesList.map((v) => v.name),
            auto: body.autohitAbilities.map((v) => v.name),
            maxHp: body.maxHp,
            damage: body.damage,
            maxEnergy: body.maxEnergyPoints,
            energy: body.energyRegenerationModifier,
            attackSpeed: body.attackSpeed,
            critChance: body.critChance,
            defense: body.defenseModifier,
          });
          const set = (level) => {
            x.setLevel(id, level);
            s.rebuildMercFromRows(body, { expertiseLevel: level });
          };
          const levels = [],
            books = [];
          for (let level = 1; level <= 100; level++) {
            set(level);
            levels.push(record());
          }
          for (const key of keys.filter((k) => s.mercBookCanAccept(id, k, 0))) {
            const item = s.loadout.createItemByName(key);
            s.inventorySystem.add(item);
            if (!s.mercBookPut(id, item, 0)) throw Error(key);
            const active = record();
            if (!s.mercBookTakeOut(id, 0)) throw Error("remove " + key);
            const after = record();
            s.inventorySystem.removeOneOf(item);
            books.push({ key, active, after });
          }
          rows.push({ id, levels, books });
        }
        return rows;
      }, roster),
    src,
  );
  fs.writeFileSync(
    (process.env.IR_COVERAGE ?? process.env.IR_OBSERVATIONS) +
      "/" +
      meta.asar +
      "/merc-kits.json",
    JSON.stringify(result),
  );
  assert.deepEqual(
    result.map((v) => v.id),
    roster,
  );
  const key = (v) => JSON.stringify([v.active, v.passive, v.auto]);
  for (const { id, levels, books } of result) {
    assert.equal(levels.length, 100);
    assert.deepEqual(
      levels.flatMap((v, i) =>
        !i || key(v) !== key(levels[i - 1]) ? [i + 1] : [],
      ),
      [1, 10, 25, 50],
      id,
    );
    for (const v of levels) {
      assert(v.maxHp > 0 && v.damage >= 0);
      assert(
        [v.attackSpeed, v.critChance, v.maxEnergy, v.energy, v.defense].every(
          Number.isFinite,
        ),
        id,
      );
    }
    for (const { after } of books) assert.deepEqual(after, levels.at(-1), id);
  }
  const all = result.flatMap((v) => v.books);
  assert.equal(all.length, 324);
  assert.equal(all.filter((v) => key(v.active) !== key(v.after)).length, 93);
  assert.equal(
    result
      .find((v) => v.id === "ExperiencedBandit")
      .levels.findIndex((v) => v.active.includes("ExplosionArrow")) + 1,
    25,
  );
  console.log(meta.asar.slice(0, 8), result.length);
}
