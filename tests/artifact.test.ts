import { test } from "node:test";
import assert from "node:assert/strict";
import { items, data } from "../src/rules.ts";
import { acquisition } from "../src/acquisition.ts";
import { gearTiers, gearRarity } from "../src/equipment.ts";

test("Artifact gear has a route even outside the tier pools", () => {
  const ids = Object.keys(items).filter(
    (id) => items[id].kind === "Equipment" && gearRarity(id) === "artifact",
  );
  const from = (source: string) =>
    ids.filter((id) => acquisition.get(id)?.has(source));
  const pools = from("Raid tier pools");
  const enemies = from("Raid enemies");
  assert.equal(ids.length, 107);
  assert.equal(pools.length, 83);
  assert.equal(enemies.length, 35);
  assert.equal(enemies.filter((id) => pools.includes(id)).length, 12);
  assert.deepEqual(
    ids.filter((id) => !pools.includes(id) && !enemies.includes(id)),
    ["BurningSeal"],
  );
  assert.deepEqual(from("Quest rewards"), ["BurningSeal"]);
  const rows = data.buckets.filter((row) => row.rarity === "artifact");
  assert.deepEqual(new Set(rows.map((row) => row.id)), new Set(pools));
  for (const row of rows)
    assert.equal(gearTiers.get(row.id), row.level, row.id);
});
