import { test } from "node:test";
import assert from "node:assert/strict";
import { checklist } from "../src/checklist.ts";
import { data, fresh, sets, mercs, type Stock } from "../src/rules.ts";
function example(): Stock {
  return {
    counts: {},
    gold: 0,
    wisdom: 0,
    reserved: [],
    mercs: [],
    ai: [],
    slots: 4,
    armory: 0,
    aiSlots: 3,
    mercSlots: 1,
    enchanted: {},
    progress: {
      frontier: 1,
      highest: 1,
      unlocked: [],
      cleared: [],
      buildings: [],
      recipes: [],
    },
  };
}
test("Checklist excludes cleared and seasonal raids, claimed rewards and blocked hires", () => {
  const s = example(),
    p = fresh();
  assert.equal(checklist(p, s).size, 0);
  const g = s.progress!;
  g.unlocked = ["Crypt", "LairOfTheSeer", "HalloweenSpecial"];
  g.cleared = ["LairOfTheSeer"];
  g.quests = {
    [data.quests[0].id]: "Ready to claim",
    [data.quests[1].id]: "Claimed",
  };
  g.hiring = {
    guild: true,
    active: [],
    hired: [],
    away: [],
    waiting: [],
    discount: 0,
  };
  s.mercs = [mercs[0]];
  const groups = checklist(p, s);
  assert.equal(groups.get("Open raids")?.length, 1);
  assert.equal(groups.get("Rewards to claim")?.length, 1);
  assert.equal(groups.size, 2);
  s.gold = 1000;
  assert.equal(checklist(p, s).get("Available mercenaries")?.length, 1);
});
test("Checklist requires discovery, known recipes and sufficient balances", () => {
  const s = example(),
    p = fresh(),
    r = data.recipes[0];
  s.gold = r.gold;
  s.wisdom = Math.max(5000, r.artifacts);
  s.counts = Object.fromEntries(r.items.map((i) => [i.item, i.count]));
  const d = { rank: 0, active: false, discovered: false };
  s.discoveries = { PermanentUpgradeItem14: d };
  assert.equal(checklist(p, s).size, 0);
  s.progress!.recipes = [r.id];
  d.discovered = true;
  assert.equal(checklist(p, s).size, 2);
  d.rank = 5;
  assert.equal(checklist(p, s).size, 1);
  s.wisdom = 0;
  s.counts = {};
  s.gold = 0;
  assert.equal(checklist(p, s).size, 0);
});
test("Checklist distinguishes spare set pieces from duplicate copies", () => {
  const s = example(),
    p = fresh(),
    set = Object.values(sets).find((x) => x.thresholds[0] === 2)!;
  const [a, b] = set.ids;
  p.roster[0].gear[0] = a;
  s.counts[a] = 2;
  const near = () => checklist(p, s).get("One piece from a bonus")?.[0]?.note;
  assert.match(near()!, /find one/);
  s.counts[b] = 1;
  assert.match(near()!, /another piece owned/);
  p.roster[1].gear[0] = b;
  assert.equal(near(), undefined);
});
test("Building goals use the saved level, unlocks and current raid route, independent of the draft", () => {
  const s = example(),
    p = fresh(),
    g = s.progress!;
  const goals = () => checklist(p, s).get("Building unlocks") ?? [];
  assert.deepEqual(goals(), []);
  p.level = 100;
  g.raiderLevel = 9;
  assert.equal(goals().length, 2);
  assert.match(goals()[0].note, /1 level to go/);
  g.raiderLevel = 10;
  assert.equal(goals().length, 1);
  g.raiderLevel = 20;
  assert.equal(goals().length, 0);
  g.unlocked = ["GardensOfEternity"];
  assert.equal(goals().length, 2);
  g.buildings = ["Mercenary Guild", "Temple of the Ancients"];
  assert.equal(goals().length, 0);
  g.hiring = {
    guild: false,
    discount: 0,
    waiting: [],
    hired: [],
    active: [],
    away: [],
  };
  assert.match(goals()[0].note, /build it/);
  g.hiring.guild = true;
  assert.equal(goals().length, 0);
});
test("Show held raid items only with confirmed progress and a locked raid", () => {
  const s = example(),
    p = fresh();
  s.counts = { OldCane: 1, KeyToCrypt: 1, MapToDawnFortress: 1 };
  const rows = () =>
    checklist(p, s)
      .get("Raid items to use")
      ?.map((r) => r.page.id);
  s.progress!.unlocked = ["Crypt"];
  s.progress!.cleared = ["DawnFortress"];
  assert.deepEqual(rows(), ["OldCane"]);
  s.progress!.everCleared = ["ForgottenSanctuary"];
  assert.deepEqual(rows(), ["OldCane"]);
  delete s.progress;
  assert.equal(rows(), undefined);
});
