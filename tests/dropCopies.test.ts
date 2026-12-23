import test from "node:test";
import assert from "node:assert/strict";
import { fixture } from "./save-fixture.ts";
import { backup, restore, fromSave } from "../src/io.ts";
import { data } from "../src/rules.ts";
import { rewardBlock, dropRequirement } from "../src/rewardOdds.ts";
import { ownedCopies } from "../src/inventory.ts";
import { sourceStep } from "../src/productSources.ts";
test("Appearances count once per wearer for drops and never as usable stock", () => {
  const id = "SetOfTheSealerArcherBow",
    save = fixture();
  save.s_subsystems.inventory = [{ name: id, count: 18 }];
  Object.assign(save.s_subsystems, { transmogs: [[id, id], [id]] });
  const entry = {
    ...fromSave(save),
    version: data.version,
    id: "x",
    name: "x",
    snapshot: true,
  };
  const stock = restore(backup(entry)).stock;
  assert.equal(ownedCopies(stock, id), 18);
  assert.match(
    rewardBlock(id, stock)!,
    /18 copies in your bag or equipped by raiders \+ 2 characters/,
  );
  assert.equal(sourceStep(id, stock), undefined);
  entry.stock.dropCopies![id].physical = 19;
  assert.throws(() => restore(backup(entry)), /Invalid drop counts/);
  delete entry.stock.dropCopies;
  const legacy = restore(backup(entry)).stock;
  assert.equal(rewardBlock(id, legacy), undefined);
  assert.match(dropRequirement(id, legacy)!, /20 copies/);
});

test("Ancient Shield counts bag and equipped copies even without appearances", () => {
  const id = "SetOfTheAncientsWarriorShield";
  const save = fixture();
  save.s_subsystems.inventory = [{ name: id, count: 19 }];
  save.s_subsystems.equipment = [[id]];
  const { stock } = fromSave(save);
  assert.deepEqual(stock.dropCopies![id], { physical: 20, looks: 0 });
  assert.match(
    dropRequirement(id)!,
    /bag and equipped by raiders.*raider or mercenary/,
  );
  assert.match(
    rewardBlock(id, stock)!,
    /20 copies in your bag or equipped by raiders/,
  );
});
