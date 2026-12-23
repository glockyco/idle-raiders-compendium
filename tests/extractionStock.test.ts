import test from "node:test";
import assert from "node:assert/strict";
import { fixture } from "./save-fixture.ts";
import { backup, restore, fromSave } from "../src/io.ts";
import { data } from "../src/rules.ts";
import { product } from "../src/index.ts";
import {
  extractionBudget,
  readExtractionStock,
} from "../src/extractionStock.ts";

const id = "AncientSword";
const goals = { active: [], done: [] };
function record() {
  const save = fixture();
  const one = { equipmentItems: [id], skillItems: [] };
  Object.assign(save.s_subsystems.meta, {
    snapshots: [one],
    equipmentSets: [{ snapshots: [one, one] }, { snapshots: [one, one, one] }],
  });
  save.s_subsystems.inventory = [{ name: id, count: 6 }];
  return {
    ...fromSave(save),
    version: data.version,
    id: "x",
    name: "x",
    snapshot: true,
  };
}
test("Protect the largest unassigned set, offset worn copies and preserve through backup", () => {
  const entry = record();
  const stock = restore(backup(entry)).stock;
  assert.deepEqual(stock.extractionStock, entry.stock.extractionStock);
  assert.deepEqual(extractionBudget(stock, entry, goals, [])!(id), {
    bag: 6,
    spare: 4,
    reason: "Saved loadout needs 2",
  });
  assert.equal(
    extractionBudget(stock, entry, goals, [])!("LeatherArmor").spare,
    0,
  );
  entry.stock.extractionStock![id].plain = 7;
  assert.throws(() => restore(backup(entry)), /Invalid stack/);
  delete entry.stock.extractionStock;
  assert.equal(
    extractionBudget(restore(backup(entry)).stock, entry, goals, []),
    undefined,
  );
});
test("Use only a single plain stack, allow for planner changes and reserve recipe costs", () => {
  const entry = record();
  const stock = entry.stock;
  stock.extractionStock = readExtractionStock(
    [
      { name: id, count: 4 },
      { name: id, count: 1, ench: [{}] },
      { name: id, count: 1 },
    ],
    entry.party,
    { equipmentSets: [], snapshots: [] },
  );
  assert.equal(extractionBudget(stock, entry, goals, [])!(id).spare, 4);
  const other = structuredClone(entry.party);
  other.roster.push(structuredClone(other.roster[0]));
  entry.loadouts.extra = other;
  assert.equal(extractionBudget(stock, entry, goals, [])!(id).spare, 3);
  const page = product(id);
  const targets = { active: [page], done: [], quantities: { [page.path]: 3 } };
  assert.equal(
    extractionBudget(stock, entry, targets, [
      { item: id, total: 1, uses: [] },
    ])!(id).spare,
    1,
  );
  assert.equal(
    extractionBudget(stock, entry, targets, [
      { item: id, total: 10, uses: [] },
    ])!(id).spare,
    0,
  );
});

test("Keep one applies to the plain stack and does not add to a reservation", () => {
  const entry = record();
  const row = entry.stock.extractionStock![id];
  const budget = () =>
    extractionBudget(entry.stock, entry, goals, [], true)!(id);
  assert.equal(budget().spare, 4);
  row.loadout = 0;
  row.plain = 4;
  assert.equal(budget().spare, 3);
  row.plain = 1;
  assert.equal(budget().spare, 0);
  row.plain = 0;
  assert.equal(budget().spare, 0);
});

test("Switching an enchanted draft slot to plain keeps a plain copy in reserve", () => {
  const entry = record();
  const book = "SkillbookMightyBlowLevel1";
  const actor = entry.party.roster[0];
  actor.skills = [book];
  actor.variants = [{ options: {}, enchants: ["EnchantmentImpact"] }];
  entry.stock.extractionStock = readExtractionStock(
    [
      { name: book, count: 4 },
      { name: book, count: 2, ench: [{}] },
    ],
    entry.party,
    { equipmentSets: [], snapshots: [] },
  );
  const budget = () => extractionBudget(entry.stock, entry, goals, [])!(book);
  assert.equal(budget().spare, 3);
  actor.variants[0].enchants = [];
  assert.equal(budget().spare, 3);
  assert.equal(budget().bag, 6);
});
