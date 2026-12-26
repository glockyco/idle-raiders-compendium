import test from "node:test";
import assert from "node:assert/strict";
import { achievements, almostThere } from "../src/achievementProgress.ts";
import type { Saved } from "../src/achievementSave.ts";
import { shares } from "../src/achievementShare.ts";
import { parseSave } from "../src/io.ts";
import { items, sets, type Stock } from "../src/rules.ts";
import { fixture } from "./save-fixture.ts";
import lz from "lz-string";

const all = achievements.map((a) => a.id);
const stock = (
  values: Record<string, number>,
  missing: string[],
  rest: { counts?: Record<string, number>; unlocked?: string[] } = {},
) =>
  ({
    counts: rest.counts ?? {},
    reserved: [],
    progress: {
      unlocked: rest.unlocked ?? [],
      achievements: {
        unlocked: all.filter((id) => !missing.includes(id)),
        values,
      } satisfies Saved,
    },
  }) as unknown as Stock;
const ids = (s: Stock) => almostThere(s).map((n) => n.id);

test("Steam has a percentage for every achievement", () => {
  assert.deepEqual(Object.keys(shares).sort(), [...all].sort());
});
test("Only the next goal of a counter is listed, the fullest first", () => {
  assert.deepEqual(
    ids(
      stock({ GOLD_OWNED: 600000, RAIDER_LEVEL: 90 }, [
        "GOLD_OWNED_1000000",
        "GOLD_OWNED_500000000",
        "RAIDER_LEVEL_100",
        "RAIDER_LEVEL_1000",
      ]),
    ),
    ["RAIDER_LEVEL_100", "GOLD_OWNED_1000000"],
  );
});
test("A reached goal counts even if the save doesn't list it yet", () => {
  const near = stock({ RESEARCH_LEVEL: 3 }, [
    "RESEARCH_LEVEL_1",
    "RESEARCH_LEVEL_10",
  ]);
  assert.deepEqual(ids(near), ["RESEARCH_LEVEL_10"]);
});
test("An Artifact or a whole set in the bags is pointed out", () => {
  const artifact = Object.keys(items).find(
    (id) => items[id].rarity === "ARTIFACT",
  )!;
  const missing = ["ARTIFACT_ITEM_EQUIPPED_1", "ITEM_SET_COMPLETE"];
  const [near] = almostThere(stock({}, missing, { counts: { [artifact]: 1 } }));
  assert.equal(near.id, "ARTIFACT_ITEM_EQUIPPED_1");
  assert(near.note!.includes(items[artifact].name));
  assert.deepEqual(ids(stock({}, missing)), []);
  const [set] = Object.values(sets);
  const counts = Object.fromEntries(set.ids.map((id) => [id, 1]));
  assert(ids(stock({}, missing, { counts })).includes("ITEM_SET_COMPLETE"));
  delete counts[set.ids[0]];
  assert(!ids(stock({}, missing, { counts })).includes("ITEM_SET_COMPLETE"));
});
test("The next raid is one that's open and was never cleared", () => {
  const missing = achievements.filter((a) => a.raid).map((a) => a.id);
  const near = ids(stock({}, missing, { unlocked: ["BurningCave", "Crypt"] }));
  assert.deepEqual(near, ["RAID_CLEAR_CRYPT"]);
});
test("There are never more than four, and none when all are done", () => {
  assert.deepEqual(ids(stock({}, [])), []);
  const values = Object.fromEntries(
    achievements.flatMap((a) => (a.stat ? [[a.stat, 7]] : [])),
  );
  assert.equal(ids(stock(values, all, { unlocked: ["Crypt"] })).length, 4);
});
test("Hidden achievements are never given away", () => {
  const hidden = achievements.filter((a) => a.hidden).map((a) => a.id);
  assert(hidden.length > 0);
  assert.deepEqual(ids(stock({}, hidden)), []);
});
test("Older saves without achievements still open", () => {
  // The fixture has none.
  const save = fixture();
  const text = Buffer.from(
    lz.compressToUint8Array(JSON.stringify(save)),
  ).toString("base64");
  const { stock } = parseSave(text);
  assert.equal(stock.progress?.achievements, undefined);
  assert.deepEqual(almostThere(stock), []);
});
