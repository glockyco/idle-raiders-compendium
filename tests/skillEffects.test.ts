import test from "node:test";
import assert from "node:assert/strict";
import { skillEffects, matchesSkillEffect } from "../src/skillEffects.ts";
import { bookFamilies, items, skillSummary, modifies } from "../src/rules.ts";
import { product, searchPages } from "../src/index.ts";

test("Effect filters cover every raider book and only real abilities", () => {
  assert.deepEqual(
    new Set(Object.values(skillEffects).flat()),
    new Set(bookFamilies.keys()),
  );
  for (const [ability, ids] of bookFamilies)
    for (const id of ids) {
      const item = items[id];
      const summary = skillSummary(item);
      assert.doesNotMatch(summary, /undefined|NaN|^\d+% chance$|^\d+× healing/);
      if (modifies[ability]) {
        const base = bookFamilies.get(modifies[ability])![0];
        assert.ok(product(id).terms.includes(items[base].name.toLowerCase()));
        assert.ok(
          product(base).terms.includes(items[ids[0]].name.toLowerCase()),
        );
      }
    }
});
test("Slow, cooldown and pairing queries distinguish effect from duration", () => {
  const chill = bookFamilies.get("Chill")![0];
  assert.ok(matchesSkillEffect(items[chill], "Slow"));
  assert.ok(!matchesSkillEffect(items[chill], "Damage over time"));
  assert.doesNotMatch(skillSummary(items[chill]), /over time/i);
  const time = bookFamilies.get("TimePressure")![0];
  assert.ok(searchPages("cooldown reduction").includes(product(time)));
  assert.match(skillSummary(items[time]), /20%.*cooldowns.*1 second/);
  assert.ok(
    searchPages("magic missiles frenzy").includes(
      product(bookFamilies.get("ArcaneFrenzy")![0]),
    ),
  );
});
