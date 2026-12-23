import { test } from "node:test";
import assert from "node:assert/strict";
import { fixture } from "./save-fixture.ts";
import {
  encode,
  decode,
  fromSave,
  syncTower,
  restore,
  backup,
} from "../src/io.ts";
import {
  data,
  sets,
  stats,
  pieces,
  setProgress,
  setChanges,
  worn,
} from "../src/rules.ts";
test("God’s Finger supplies distinct pieces without lending its gear to raiders", () => {
  const f = fixture(),
    set = sets.SetOfTheSealer;
  const a = "SetOfTheSealerWarrior2hAxe",
    b = "SetOfTheSealerArcherBowString";
  f.s_subsystems.equipment = [[a]];
  const base = fromSave(f);
  f.s_subsystems.clickerEquipment = [b];
  const plan = fromSave(f),
    { party, stock } = plan;
  const damage = (p: typeof party) => stats(p, p.roster[0]).DAMAGE;
  assert.equal(damage(party), damage(base.party) + 3);
  assert.deepEqual(setProgress(party, set, stock), {
    equipped: 2,
    owned: 2,
    next: 4,
    needed: 2,
  });
  assert.equal(pieces({ ...party, towerPieces: [a] }, set), 1);
  assert.equal(setChanges(base.party, party)[0].to, 2);
  assert.ok(!worn(party).includes(b));
  assert.equal(stock.counts[b] ?? 0, 0);
  assert.equal(damage(decode(encode(plan)).party), damage(party));
  assert.equal(damage(syncTower(plan, base.stock).party), damage(base.party));
  const previous = backup({
    ...base,
    stock,
    id: "test",
    name: "test",
    snapshot: true,
    version: data.version,
  });
  assert.equal(damage(restore(previous).party), damage(party));
  const invalid = JSON.parse(encode(plan));
  invalid[3][5] = [0, 0, 0, 0, 0];
  assert.throws(() => decode(JSON.stringify(invalid)));
});
