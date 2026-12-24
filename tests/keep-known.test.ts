import test from "node:test";
import assert from "node:assert/strict";
import { backup, decode, encode, fromSave, restore } from "../src/io.ts";
import { keepKnownParty, keepKnownStock } from "../src/keepKnown.ts";
import { data, project } from "../src/rules.ts";
import { fixture } from "./save-fixture.ts";

const entry = () => {
  const { party, loadouts, stock } = fromSave(fixture());
  return structuredClone({
    party,
    loadouts,
    stock,
    id: "a",
    name: "a",
    snapshot: true,
    version: data.version,
  });
};
test("A party keeps everything except the things this version lacks", () => {
  const { party } = entry(),
    changed = structuredClone(party),
    removed = new Set<string>();
  changed.roster[0].gear[3] = "GoneSword";
  changed.roster[0].skills.push("SkillbookGone");
  changed.roster[0].variants.push({ options: {}, enchants: [] });
  changed.mercs.push("GoneMerc");
  changed.ai.push("GoneUpgrade");
  changed.kits.GoneMerc = { level: 3, books: [] };
  const kept = keepKnownParty(changed, removed);
  party.roster[0].gear[3] = "";
  assert.deepEqual(project(kept), project(party));
  assert.deepEqual([...removed].sort(), ["Gone", "Gone Merc", "Gone Sword"]);
});
test("An enchantment that no longer fits leaves the book", () => {
  const { party } = entry(),
    removed = new Set<string>();
  const actor = party.roster.find((a) => a.role === "Warrior")!;
  actor.skills = ["SkillbookMightyBlowLevel1"];
  actor.variants = [{ options: {}, enchants: ["EnchantmentGone"] }];
  const kept = keepKnownParty(party, removed);
  const same = kept.roster[party.roster.indexOf(actor)];
  assert.deepEqual(same.skills, actor.skills);
  assert.deepEqual(same.variants[0].enchants, []);
  assert.equal(removed.size, 1);
});
test("An inventory with removed items still restores", () => {
  const e = entry();
  e.stock.counts.GoneSword = 2;
  e.stock.counts.SkillbookGone = 1;
  e.stock.enchanted.SkillbookGone = 1;
  const copy = restore(backup(e));
  assert(copy.skipped!.includes("Gone Sword"));
  assert(!("GoneSword" in copy.stock!.counts));
  assert.equal(copy.stock!.gold, e.stock.gold);
  const clean = new Set<string>();
  keepKnownStock(entry().stock, clean);
  assert.equal(clean.size, 0);
});
test("A shared build drops loadouts for raids that no longer exist", () => {
  const { party } = entry();
  const tuple = JSON.parse(encode({ party, loadouts: { Generic: party } }));
  tuple[4].push(["GoneRaid", tuple[3]]);
  const plan = decode(JSON.stringify(tuple));
  assert.deepEqual(Object.keys(plan.loadouts), ["Generic"]);
  assert.deepEqual(plan.skipped, ["Loadout for Gone Raid"]);
});
