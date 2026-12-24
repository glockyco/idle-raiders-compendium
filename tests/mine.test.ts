import test from "node:test";
import assert from "node:assert/strict";
import { mineOutput, newMine } from "../src/mine.ts";
import { fromSave, backup, restore } from "../src/io.ts";
import { data } from "../src/rules.ts";
import { fixture } from "./save-fixture.ts";

test("Mine output matches amounts measured in the game", () => {
  const near = (a: number, b: number) => assert(Math.abs(a - b) < 1e-4);
  near(mineOutput(100, newMine).obsidian, 5.213542);
  near(mineOutput(500, { ...newMine, veins: 10 }).obsidian, 116.46875);
  const upgraded = mineOutput(0, {
    ...newMine,
    workers: 1,
    veins: 1,
    union: 5,
  });
  near(upgraded.obsidian, 0.001146);
  assert.equal(upgraded.wages, 8250);
  for (const rank of [0, 100, 5000])
    near(mineOutput(rank, newMine).hours, 40 * 24);
});
test("The mine calculator starts from the saved workers and upgrades", () => {
  const f = fixture();
  Object.assign(f.s_subsystems, { maxFarmUnlocked: 4 });
  Object.assign(f.s_subsystems.meta, {
    mining: {
      miners: Array.from({ length: 7 }, () => ({ sw: 0, isActive: true })),
      upgrades: { veins: 3, shafts: 2, union: 99, future: 4 },
    },
  });
  const plan = fromSave(f);
  const mine = plan.stock.progress!.mine;
  assert.deepEqual(mine, {
    workers: 7,
    veins: 3,
    shafts: 2,
    prospect: 0,
    lucky: 0,
    union: 5,
  });
  const copy = backup({
    ...plan,
    id: "x",
    name: "x",
    snapshot: true,
    version: data.version,
  });
  assert.deepEqual(restore(copy).stock!.progress!.mine, mine);
});
