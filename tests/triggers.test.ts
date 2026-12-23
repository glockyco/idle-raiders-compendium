import test from "node:test";
import assert from "node:assert/strict";
import { items } from "../src/rules.ts";
import { equipmentUrl, selectedStats, statTerms } from "../src/equipment.ts";
import {
  triggerDescription,
  hasTrigger,
  selectedTrigger,
  categories,
} from "../src/triggers.ts";
test("Triggered effects are searchable without inflating permanent stats", () => {
  const gear = Object.values(items).filter((i) => hasTrigger(i, "any"));
  assert.equal(gear.length, 13);
  for (const i of gear)
    for (const e of i.procs!) {
      assert.ok(Object.hasOwn(categories, e.kind));
      assert.doesNotMatch(triggerDescription(e, 2), /undefined|NaN|Unknown/);
      assert.ok(statTerms(i).includes(categories[e.kind].toLowerCase()));
    }
  assert.match(statTerms(items.LordSword), /bosses are immune/);
  assert.match(
    triggerDescription(
      items.Tier13ArtifactWarriorHelmetEyepatchKenpachi.procs![0],
      2,
    ),
    /2,640/,
  );
  const query = new URL(
    equipmentUrl(["DAMAGE"], "killVictim"),
    "https://example.invalid",
  ).search;
  assert.deepEqual(selectedStats(query), ["DAMAGE"]);
  assert.equal(selectedTrigger(query), "killVictim");
  assert.equal(selectedTrigger("?trigger=constructor"), "");
});
