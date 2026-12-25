import test from "node:test";
import assert from "node:assert/strict";
import {
  backup,
  decode,
  encode,
  fragment,
  fromSave,
  parseSave,
  restore,
} from "../../src/io.ts";
import { data, stats } from "../../src/rules.ts";
import { exported, save } from "./save.ts";

test("An exported save keeps the party, its gear and the inventory", () => {
  const { party, stock, skipped } = parseSave(exported(save()));
  assert.deepEqual(skipped, []);
  assert.deepEqual(
    party.roster.slice(0, 2).map((a) => [a.role, a.gear.slice(0, 2), a.skills]),
    [
      ["Warrior", ["MossBlade", "MillersCharm"], ["SkillbookThornGuard"]],
      ["Priest", ["LanternStaff", ""], ["SkillbookSootheRain"]],
    ],
  );
  assert.equal(party.level, 12);
  assert.deepEqual(party.mercs, ["Tinker"]);
  assert.equal(stock.gold, 1234);
  assert.equal(stock.wisdom, 7);
  assert.equal(stock.pendingArtifacts, 90);
  assert.equal(stock.counts.ReedBow, 2);
  assert.equal(stock.counts.ReedBundle, 40);
  assert.equal(stock.counts.MossBlade, 1);
});
test("Things this version doesn't know are left out and named", () => {
  const s = save();
  s.s_subsystems.equipment[0][0] = "GoneSword";
  s.s_subsystems.learnedSkills[1].push({ book: "SkillbookGone" });
  s.s_subsystems.inventory.push({ name: "GoneTrinket", count: 1 });
  const { party, stock, skipped } = fromSave(s);
  assert.equal(party.roster[0].gear[0], "");
  assert.deepEqual(party.roster[1].skills, ["SkillbookSootheRain"]);
  assert(!("GoneTrinket" in stock.counts));
  assert.deepEqual(skipped, [
    "Equipment: Gone Sword",
    "Item: Gone Trinket",
    "Skillbook: Gone",
  ]);
});
test("A raid loadout becomes the party for that raid", () => {
  const s = save();
  s.s_subsystems.meta.equipmentSets = [
    {
      name: "Marsh",
      snapshots: [
        { equipmentItems: ["", "MillersCharm"], skillItems: [] },
        {
          equipmentItems: ["LanternStaff", ""],
          skillItems: ["SkillbookSootheRain"],
        },
      ],
    },
  ];
  s.s_subsystems.meta.loadouts = { raid: { BogThrone: "Marsh" } };
  const { loadouts } = fromSave(s);
  assert.deepEqual(Object.keys(loadouts), ["BogThrone"]);
  assert.deepEqual(loadouts.BogThrone.roster[0].gear.slice(0, 2), [
    "",
    "MillersCharm",
  ]);
  assert.deepEqual(loadouts.BogThrone.roster[0].skills, []);
});
test("Other game modes, versions and damaged files are refused", () => {
  assert.throws(
    () => fromSave({ ...save(), s_ruleset: "classic" }),
    /Only New Adventures/,
  );
  assert.throws(
    () => fromSave({ ...save(), s_version: data.format + 1 }),
    /newer game version/,
  );
  assert.throws(
    () => fromSave({ ...save(), s_version: data.format - 1 }),
    /too old/,
  );
  const text = exported(save());
  for (const broken of [
    "",
    "not a save!",
    text.slice(0, 40),
    text.slice(0, -40),
  ])
    assert.throws(() => parseSave(broken));
  const s = save();
  s.s_subsystems.inventory[0].count = -1;
  assert.throws(() => fromSave(s), /Invalid quantity/);
});
test("A shared link and a backup return the same party", () => {
  const { party, stock, loadouts } = fromSave(save());
  const plan = { party, loadouts };
  for (const text of [encode(plan), fragment(plan)])
    assert.equal(encode(decode(text)), encode(plan));
  const copy = restore(
    backup({
      ...plan,
      stock,
      id: "a",
      name: "a",
      snapshot: true,
      version: data.version,
    }),
  );
  assert.equal(encode(copy), encode(plan));
  assert.deepEqual(copy.stock!.counts, stock.counts);
  assert.equal(copy.stock!.gold, 1234);
});
test("Gear can't push damage below 1", () => {
  const s = save();
  s.s_subsystems.equipment[0][0] = "LeadApron";
  const { party } = fromSave(s);
  assert.equal(stats(party, party.roster[0]).DAMAGE, 1);
});
