import { sample } from "../reader/saved-journey.mjs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
// Test the actual production transform against the full catalog parser.
import fs from "node:fs";
import assert from "node:assert/strict";
import lz from "lz-string";
import { data } from "../src/rules.ts";
import {
  backup,
  encode,
  fragment,
  parseSave,
  restore,
  decode,
  targets,
} from "../src/io.ts";
import { fixture } from "./save-fixture.ts";

const scripts = fs
  .readdirSync("dist/_astro")
  .filter((f) => /^import\.worker-.*\.js$/.test(f));
assert.equal(scripts.length, 1);
const url = pathToFileURL(resolve("dist/_astro", scripts[0]));
// A descriptive equipment tooltip is never part of save validation.
const example = Object.entries(data.cards)
  .flatMap(([, rows]) => rows)
  .find((row) => row.part === "desc" && /^[a-zA-Z ,]{50}/.test(row.text));
assert(example);
assert(
  !fs.readFileSync(url, "utf8").includes(example.text.slice(0, 50)),
  "Import worker contains presentation data",
);
let response;
globalThis.self = {
  postMessage(message) {
    response = message;
  },
};
await import(url);
function read(data) {
  response = undefined;
  self.onmessage({ data });
  assert(response);
  return response;
}
for (const stage of ["mid", "reset"]) {
  const encoded = Buffer.from(
    lz.compressToUint8Array(JSON.stringify(sample(stage))),
  ).toString("base64");
  const imported = read(encoded).result;
  const restored = read(
    backup({ ...imported, version: data.version, snapshot: true }),
  ).result;
  for (const { party, stock } of [imported, restored]) {
    if (stage === "reset") {
      assert(stock.progress.everCleared.includes("DawnFortress"));
      assert.equal(party.wair, 0);
      continue;
    }
    assert.deepEqual(party.roster[0].variants[0].enchants, [
      "EnchantmentBlessing",
    ]);
    assert.equal(stock.counts.AncientSword, 2);
    assert.deepEqual(party.mercs, ["Bandit"]);
    assert.deepEqual(party.towerPieces, ["SetOfTheSealerArcherBowString"]);
  }
}
const save = fixture();
save.s_subsystems.clickerEquipment = [
  "SetOfTheSealerArcherBowString",
  "LeatherArmor",
];
const file = Buffer.from(
  lz.compressToUint8Array(JSON.stringify(save)),
).toString("base64");
const plan = parseSave(file);
assert.deepEqual(plan.party.towerPieces, ["SetOfTheSealerArcherBowString"]);
assert.deepEqual(read(file), { result: { ...plan, source: "Game save" } });
plan.loadouts = Object.fromEntries(targets.map((id) => [id, plan.party]));
for (const value of [encode(plan), fragment(plan)]) {
  assert.deepEqual(read(value), {
    result: { ...decode(value), source: "Shared build" },
  });
}
const copy = backup({ ...plan, version: data.version, snapshot: true });
assert.deepEqual(read(copy), {
  result: { ...restore(copy), source: "Private backup" },
});
for (const invalid of ["{", "[]", "invalid!"]) assert.ok(read(invalid).error);
delete globalThis.self;
