import test from "node:test";
import assert from "node:assert/strict";
import { items, skillSummary } from "../src/rules.ts";
import { milestones } from "../src/progression.ts";
import { upgradeEffects } from "../src/raiderUpgrades.ts";

test("Control skills distinguish raid bosses and mercenary targets", () => {
  assert.match(
    skillSummary(items.SkillbookStunCry),
    /80 pixels.*5 seconds.*bosses/,
  );
  assert.match(
    skillSummary(items.SkillbookCharmingShot),
    /15 seconds.*Bosses and training dummies are immune/,
  );
  assert.match(
    skillSummary(items.SkillbookSavingThrow),
    /Priest, Mage, Archer or mercenary.*draws its attacks.*5 seconds/,
  );
  assert.match(upgradeEffects.SavingThrowUpgrade, /mercenary/);
});

test("Earth Shatter VI checks for stun on each hit", () => {
  const shatter = milestones.BlackKnight.filter(
    (m) => m.title.startsWith("Earth Shatter") && m.text.includes("stunned"),
  );
  assert.deepEqual(
    shatter.map((m) => m.level),
    [85],
  );
  assert.match(shatter[0].text, /Each hit doubles again/);
});

test("Dispel summaries distinguish ally debuffs from enemy buffs", () => {
  assert.match(
    skillSummary(items.SkillbookCleanse),
    /removable debuffs from one ally/,
  );
  assert.match(
    skillSummary(items.SkillbookCalmingShot),
    /removable buffs from one enemy.*3×/,
  );
});
