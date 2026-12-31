import { test } from "node:test";
import assert from "node:assert/strict";
import { fixture } from "./save-fixture.ts";
import { keepKnownParty } from "../src/keepKnown.ts";
import { encode, decode, fromSave, restore, backup } from "../src/io.ts";
import {
  data,
  items,
  sets,
  stats,
  pieces,
  setProgress,
  setChanges,
  worn,
  actor,
  conflicts,
  newConflicts,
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
  // An edit survives a backup, and the save doesn't put the piece back.
  const text = (towerPieces?: string[]) =>
    backup({
      ...plan,
      party: { ...party, towerPieces },
      id: "test",
      name: "test",
      snapshot: true,
      version: data.version,
    });
  assert.equal(damage(restore(text([b])).party), damage(party));
  assert.equal(damage(restore(text()).party), damage(base.party));
  const invalid = JSON.parse(encode(plan));
  invalid[3][5] = [0, 0, 0, 0, 0];
  assert.throws(() => decode(JSON.stringify(invalid)));
});
const piece = "SetOfTheSealerArcherBowString";
const withPiece = () => {
  const f = fixture();
  f.s_subsystems.clickerEquipment = [piece];
  return f;
};
const archer = () => ({ ...actor("Archer"), gear: [piece, "", "", ""] });
test("A set piece is on a raider or on God’s Finger, but not on both", () => {
  const { party, stock } = fromSave(withPiece());
  const both = { ...party, roster: [archer()] };
  assert.deepEqual(newConflicts(party, both), [
    "God’s Finger · " + items[piece].name + " is unique and already equipped.",
  ]);
  assert.deepEqual(conflicts({ ...both, towerPieces: [] }, stock), []);
});
test("Owned mode only puts set pieces from the save on God’s Finger", () => {
  const { party, stock } = fromSave(withPiece());
  const other = "SetOfTheSealerWarrior2hAxe";
  assert.deepEqual(conflicts(party, stock), []);
  assert.match(
    conflicts({ ...party, towerPieces: [piece, other] }, stock)[0],
    /God’s Finger · Missing copy/,
  );
});
test("An older build with a piece in both places still opens", () => {
  const { party } = fromSave(withPiece());
  const removed = new Set<string>();
  const kept = keepKnownParty({ ...party, roster: [archer()] }, removed);
  assert.deepEqual(kept.towerPieces, []);
  assert.equal(pieces(kept, sets.SetOfTheSealer), 1);
  assert.equal(removed.size, 0);
});
test("A save opens when a loadout uses a piece that is on God’s Finger", () => {
  const f: any = withPiece();
  f.s_subsystems.party = ["Archer"];
  f.s_subsystems.equipment = [[]];
  Object.assign(f.s_subsystems.meta, {
    loadouts: { raids: "Bow" },
    equipmentSets: [
      {
        name: "Bow",
        snapshots: [{ equipmentItems: [piece], skillItems: [] }],
      },
    ],
  });
  const plan = fromSave(f);
  assert.deepEqual(plan.party.towerPieces, [piece]);
  assert.equal(plan.loadouts.Generic.roster[0].gear[0], piece);
  assert.equal(plan.loadouts.Generic.towerPieces, undefined);
});
